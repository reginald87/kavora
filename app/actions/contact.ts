"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auditedMutation } from "@/lib/audit";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { EmailConfigurationError, sendContactReplyEmail } from "@/lib/email";
import { contactFormSchema } from "@/lib/validators";

export type ContactFormState = { ok: boolean; message: string; errors?: Record<string, string[]> };

export async function submitContactForm(_prev: ContactFormState, formData: FormData): Promise<ContactFormState> {
  const raw = {
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
  };
  const parsed = contactFormSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please correct the highlighted fields.", errors: parsed.error.flatten().fieldErrors };
  }
  await db.publisherContactMessage.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email.toLowerCase(),
      subject: parsed.data.subject,
      category: String(formData.get("category") ?? "") || null,
      message: parsed.data.message,
    },
  });
  revalidatePath("/cms/messages");
  return { ok: true, message: "Thank you. Your message has been received." };
}

export type PublisherMessageActionState = { ok: boolean; message: string };

const publisherReplySchema = z.object({
  status: z.enum(["NEW", "READ", "RESOLVED"]),
  replyMessage: z.string().trim().max(8000),
  sendEmail: z.enum(["true", "false"]).optional(),
});

export async function updatePublisherContactMessageAction(
  messageId: string,
  _previousState: PublisherMessageActionState,
  formData: FormData,
): Promise<PublisherMessageActionState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");
  const parsed = publisherReplySchema.safeParse({
    status: String(formData.get("status") ?? ""),
    replyMessage: String(formData.get("replyMessage") ?? ""),
    sendEmail: String(formData.get("sendEmail") ?? "false"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid message update." };
  const message = await db.publisherContactMessage.findUnique({ where: { id: messageId }, select: { id: true, subject: true, email: true, name: true, message: true } });
  if (!message) return { ok: false, message: "This contact message no longer exists." };
  if (parsed.data.sendEmail === "true" && !parsed.data.replyMessage) {
    return { ok: false, message: "Write a reply before sending email." };
  }
  const wantsEmail = parsed.data.sendEmail === "true" && parsed.data.replyMessage.length > 0;
  if (wantsEmail) {
    try {
      await sendContactReplyEmail({
        recipientEmail: message.email,
        recipientName: message.name,
        subject: `Re: ${message.subject}`,
        originalSubject: message.subject,
        originalMessage: message.message,
        replyMessage: parsed.data.replyMessage,
        senderName: session.name,
        contextLabel: "Kavora Publisher",
      });
    } catch (error) {
      const msg = error instanceof EmailConfigurationError ? error.message : "Reply email could not be sent. Check SMTP settings.";
      return { ok: false, message: msg };
    }
  }
  await auditedMutation(
    (transaction) => transaction.publisherContactMessage.update({
      where: { id: message.id },
      data: {
        status: parsed.data.status,
        resolvedAt: parsed.data.status === "RESOLVED" ? new Date() : null,
        replyMessage: parsed.data.replyMessage || null,
        repliedAt: parsed.data.replyMessage ? new Date() : null,
        repliedByName: parsed.data.replyMessage ? session.name : null,
      },
    }),
    () => ({
      category: "Production",
      action: parsed.data.replyMessage ? "Publisher Contact Message Replied" : "Publisher Contact Message Updated",
      description: parsed.data.replyMessage
        ? `${wantsEmail ? "Emailed and saved reply" : "Saved reply"} for publisher message "${message.subject}" (${message.email}).`
        : `Marked publisher message "${message.subject}" as ${parsed.data.status.toLowerCase()}.`,
      targetType: "PublisherContactMessage",
      targetId: message.id,
      actorId: session.id,
      actorName: session.name,
    }),
  );
  revalidatePath("/cms/messages");
  return { ok: true, message: wantsEmail ? "Reply emailed and saved." : (parsed.data.replyMessage ? "Reply saved." : "Message updated.") };
}
