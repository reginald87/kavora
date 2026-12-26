"use server";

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
  // Placeholder: persist or send email in a later iteration.
  console.info("Contact form submission received", { subject: parsed.data.subject, email: parsed.data.email });
  return { ok: true, message: "Thank you. Your message has been received." };
}
