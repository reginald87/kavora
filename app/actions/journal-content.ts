"use server";

import { Prisma } from "@prisma/client";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auditedMutation } from "@/lib/audit";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export type JournalContentActionState = { ok: boolean; message: string };

const publicMessageSchema = z.object({
  journalId: z.string().min(1),
  name: z.string().trim().min(2, "Enter your name.").max(160),
  email: z.string().trim().email("Enter a valid email address.").max(254).transform((value) => value.toLowerCase()),
  role: z.string().trim().max(80),
  subject: z.string().trim().min(3, "Enter a subject.").max(160),
  message: z.string().trim().min(10, "Enter a message of at least 10 characters.").max(8000),
});

const specialIssueSchema = z.object({
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug."),
  title: z.string().trim().min(3, "Enter a special-issue title.").max(200),
  summary: z.string().trim().max(1000),
  description: z.string().trim().max(10000),
  submissionInstructions: z.string().trim().max(5000),
  status: z.enum(["DRAFT", "OPEN", "CLOSED", "PUBLISHED", "ARCHIVED"]),
  submissionDeadline: z.string().trim().refine((value) => {
    if (!value) return true;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Enter a valid submission deadline."),
  issueId: z.string().trim(),
  sortOrder: z.string().regex(/^\d+$/, "Order must be a non-negative number.").transform(Number).pipe(z.number().int().min(0).max(9999)),
  guestEditors: z.string().trim().max(4000),
});

const homepageArticleSchema = z.object({
  featured: z.enum(["true", "false"]),
  sortOrder: z.string().regex(/^\d+$/, "Order must be a non-negative number.").transform(Number).pipe(z.number().int().min(0).max(9999)),
});

async function requireJournalAdministrator() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");
  return session;
}

function revalidateJournalContent(journalId: string, slug: string) {
  updateTag("journals");
  updateTag("articles");
  updateTag("special-issues");
  revalidatePath(`/${slug}`);
  revalidatePath(`/${slug}/special-issues`);
  revalidatePath(`/cms/journals/${journalId}`);
}

export async function submitJournalContactMessageAction(
  _previousState: JournalContentActionState,
  formData: FormData,
): Promise<JournalContentActionState> {
  const parsed = publicMessageSchema.safeParse({
    journalId: String(formData.get("journalId") ?? ""),
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
    subject: String(formData.get("subject") ?? ""),
    message: String(formData.get("message") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the contact form." };
  }

  const journal = await db.journal.findUnique({
    where: { id: parsed.data.journalId },
    select: { id: true, slug: true },
  });
  if (!journal) return { ok: false, message: "This journal could not be found. Refresh the page and try again." };

  await db.journalContactMessage.create({
    data: {
      journalId: journal.id,
      name: parsed.data.name,
      email: parsed.data.email,
      role: parsed.data.role || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
    },
  });
  revalidatePath(`/cms/journals/${journal.id}`);
  return { ok: true, message: "Your message was received by the journal office and saved for the editorial team." };
}

function parseGuestEditors(
  value: string,
):
  | { error: string }
  | { editors: { name: string; institution: string | null; biography: string | null }[] } {
  const lines = value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const editors: { name: string; institution: string | null; biography: string | null }[] = [];
  for (const line of lines) {
    const [name, institution, ...biography] = line.split("|").map((part) => part.trim());
    const editor = { name, institution: institution || null, biography: biography.join("|") || null };
    if (!editor.name || editor.name.length > 160 || (editor.institution?.length ?? 0) > 200 || (editor.biography?.length ?? 0) > 2000) {
      return { error: "Each guest editor needs a name, optional institution, and optional biography separated by |." };
    }
    editors.push({ ...editor, name: editor.name });
  }
  return { editors };
}

export async function saveJournalSpecialIssueAction(
  journalId: string,
  specialIssueId: string | null,
  _previousState: JournalContentActionState,
  formData: FormData,
): Promise<JournalContentActionState> {
  const session = await requireJournalAdministrator();
  const parsed = specialIssueSchema.safeParse({
    slug: String(formData.get("slug") ?? ""),
    title: String(formData.get("title") ?? ""),
    summary: String(formData.get("summary") ?? ""),
    description: String(formData.get("description") ?? ""),
    submissionInstructions: String(formData.get("submissionInstructions") ?? ""),
    status: String(formData.get("status") ?? ""),
    submissionDeadline: String(formData.get("submissionDeadline") ?? ""),
    issueId: String(formData.get("issueId") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? ""),
    guestEditors: String(formData.get("guestEditors") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the special-issue details." };
  }
  const guestEditors = parseGuestEditors(parsed.data.guestEditors);
  if ("error" in guestEditors) return { ok: false, message: guestEditors.error };
  const journal = await db.journal.findUnique({ where: { id: journalId }, select: { id: true, slug: true, code: true } });
  if (!journal) return { ok: false, message: "This journal no longer exists." };
  const linkedIssue = parsed.data.issueId
    ? await db.issue.findFirst({
        where: { id: parsed.data.issueId, journalId },
        select: { id: true, status: true },
      })
    : null;
  if (parsed.data.issueId && !linkedIssue) {
    return { ok: false, message: "Choose an issue belonging to this journal." };
  }
  if (parsed.data.status === "PUBLISHED") {
    if (!linkedIssue || linkedIssue.status !== "PUBLISHED") {
      return { ok: false, message: "A published collection must be linked to a published issue." };
    }
    const publishedArticleCount = await db.article.count({
      where: { journalId, issueId: linkedIssue.id, status: "PUBLISHED" },
    });
    if (publishedArticleCount === 0) {
      return { ok: false, message: "The linked issue needs at least one published article before publishing this collection." };
    }
  }

  try {
    const savedIssue = await auditedMutation(
      async (transaction) => {
        const issueData = {
          slug: parsed.data.slug,
          title: parsed.data.title,
          summary: parsed.data.summary || null,
          description: parsed.data.description || null,
          submissionInstructions: parsed.data.submissionInstructions || null,
          status: parsed.data.status,
          issueId: parsed.data.issueId || null,
          sortOrder: parsed.data.sortOrder,
          submissionDeadline: parsed.data.submissionDeadline ? new Date(`${parsed.data.submissionDeadline}T00:00:00.000Z`) : null,
          publishedAt: parsed.data.status === "PUBLISHED" ? new Date() : null,
        };
        const issue = specialIssueId
          ? await transaction.journalSpecialIssue.update({
              where: { id: specialIssueId, journalId },
              data: issueData,
            })
          : await transaction.journalSpecialIssue.create({
              data: { ...issueData, journalId },
            });
        await transaction.specialIssueGuestEditor.deleteMany({ where: { specialIssueId: issue.id } });
        if (guestEditors.editors.length > 0) {
          await transaction.specialIssueGuestEditor.createMany({
            data: guestEditors.editors.map((editor, sortOrder) => ({
              specialIssueId: issue.id,
              name: editor.name,
              institution: editor.institution,
              biography: editor.biography,
              sortOrder,
            })),
          });
        }
        return issue;
      },
      (issue) => ({
        category: "Production",
        action: specialIssueId ? "Special Issue Updated" : "Special Issue Created",
        description: `${specialIssueId ? "Updated" : "Created"} special issue "${issue.title}" for ${journal.code}.`,
        targetType: "SpecialIssue",
        targetId: issue.id,
        actorId: session.id,
        actorName: session.name,
      }),
    );
    revalidateJournalContent(journalId, journal.slug);
    return { ok: true, message: `Special issue "${savedIssue.title}" saved.` };
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, message: "That special-issue URL slug is already in use for this journal." };
    }
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { ok: false, message: "This special issue no longer exists for the selected journal." };
    }
    throw error;
  }
}

export async function setHomepageArticleAction(
  journalId: string,
  articleId: string,
  _previousState: JournalContentActionState,
  formData: FormData,
): Promise<JournalContentActionState> {
  const session = await requireJournalAdministrator();
  const parsed = homepageArticleSchema.safeParse({
    featured: String(formData.get("featured") ?? ""),
    sortOrder: String(formData.get("sortOrder") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the article settings." };
  }

  const journal = await db.journal.findUnique({ where: { id: journalId }, select: { id: true, slug: true, code: true } });
  if (!journal) return { ok: false, message: "This journal no longer exists." };
  const article = await db.article.findFirst({
    where: { id: articleId, journalId, status: "PUBLISHED" },
    select: { id: true, title: true, doi: true },
  });
  if (!article) return { ok: false, message: "Only published articles from this journal can appear on its homepage." };

  await auditedMutation(
    (transaction) => transaction.article.update({
      where: { id: article.id },
      data: {
        isHomepageFeatured: parsed.data.featured === "true",
        homepageSortOrder: parsed.data.sortOrder,
      },
    }),
    (updatedArticle) => ({
      category: "Production",
      action: parsed.data.featured ? "Homepage Article Featured" : "Homepage Article Unfeatured",
      description: `${parsed.data.featured ? "Featured" : "Removed"} "${updatedArticle.title}" on ${journal.code}'s homepage.`,
      targetType: "Manuscript",
      targetId: updatedArticle.id,
      doi: article.doi,
      actorId: session.id,
      actorName: session.name,
    }),
  );
  revalidateJournalContent(journalId, journal.slug);
  return { ok: true, message: "Homepage article settings saved." };
}

export async function updateJournalContactMessageAction(
  journalId: string,
  messageId: string,
  _previousState: JournalContentActionState,
  formData: FormData,
): Promise<JournalContentActionState> {
  const session = await requireJournalAdministrator();
  const status = String(formData.get("status") ?? "");
  if (status !== "NEW" && status !== "READ" && status !== "RESOLVED") {
    return { ok: false, message: "Choose a valid inbox status." };
  }

  const message = await db.journalContactMessage.findFirst({
    where: { id: messageId, journalId },
    select: { id: true, subject: true },
  });
  if (!message) return { ok: false, message: "This contact message no longer exists." };

  await auditedMutation(
    (transaction) => transaction.journalContactMessage.update({
      where: { id: message.id },
      data: { status, resolvedAt: status === "RESOLVED" ? new Date() : null },
    }),
    () => ({
      category: "Production",
      action: "Journal Contact Message Updated",
      description: `Marked "${message.subject}" as ${status.toLowerCase()}.`,
      targetType: "JournalContactMessage",
      targetId: message.id,
      actorId: session.id,
      actorName: session.name,
    }),
  );
  revalidatePath(`/cms/journals/${journalId}`);
  return { ok: true, message: `Message marked ${status.toLowerCase()}.` };
}
