"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { auditedMutation } from "@/lib/audit";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { MAX_MANUSCRIPT_SIZE_BYTES, getManuscriptExtension, removeManuscriptFile, storeManuscriptFile } from "@/lib/manuscript-storage";
import { sendManuscriptStageEmail } from "@/lib/email";

export type SubmitManuscriptState = {
  ok: boolean;
  message: string;
  articleId?: string;
  step?: 1 | 2 | 3 | 4;
};

const manuscriptSchema = z.object({
  journalId: z.string().trim().min(1, "Choose a journal."),
  articleType: z.enum(["RESEARCH", "REVIEW", "METHODS", "SHORT_COMMUNICATION"]),
  title: z.string().trim().min(5, "Enter a manuscript title.").max(300, "The title is too long."),
  abstract: z.string().trim().min(20, "Enter an abstract of at least 20 characters.").max(20000),
  correspondingAffiliation: z.string().trim().max(200, "Affiliation must be 200 characters or fewer."),
  correspondingOrcid: z.string().trim().max(19).refine(
    (value) => !value || /^\d{4}-\d{4}-\d{4}-[\dX]{4}$/i.test(value),
    "Enter an ORCID in 0000-0000-0000-0000 format.",
  ),
  dataRepositoryUrl: z.string().trim().max(2048).refine((value) => {
    if (!value) return true;
    try {
      const url = new URL(value);
      return url.protocol === "https:" || url.protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter an HTTP or HTTPS repository URL."),
  ethicsDeclaration: z.literal("on", "Confirm the originality and ethics declaration."),
}).superRefine((value, context) => {
  const words = value.abstract.split(/\s+/).filter(Boolean).length;
  if (words > 300) {
    context.addIssue({
      code: "custom",
      path: ["abstract"],
      message: "The abstract must be 300 words or fewer.",
    });
  }
});

function readString(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function normalizeOrcid(value: string) {
  const trimmed = value.trim().toUpperCase();
  return trimmed || null;
}

function stepForField(field: unknown): 1 | 2 | 3 | 4 {
  if (field === "correspondingAffiliation" || field === "correspondingOrcid") return 2;
  if (field === "dataRepositoryUrl" || field === "manuscriptPdf") return 3;
  if (field === "ethicsDeclaration") return 4;
  return 1;
}

function invalidSubmission(message: string, step: 1 | 2 | 3 | 4): SubmitManuscriptState {
  return { ok: false, message, step };
}

export async function submitManuscriptAction(
  _previousState: SubmitManuscriptState,
  formData: FormData,
): Promise<SubmitManuscriptState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!["AUTHOR", "EDITOR", "ADMIN", "SUPER_ADMIN"].includes(session.role)) {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const parsed = manuscriptSchema.safeParse({
    journalId: readString(formData, "journalId"),
    articleType: readString(formData, "articleType"),
    title: readString(formData, "title"),
    abstract: readString(formData, "abstract"),
    correspondingAffiliation: readString(formData, "correspondingAffiliation"),
    correspondingOrcid: readString(formData, "correspondingOrcid"),
    dataRepositoryUrl: readString(formData, "dataRepositoryUrl"),
    ethicsDeclaration: readString(formData, "ethicsDeclaration"),
  });
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return invalidSubmission(
      issue?.message ?? "Check the submission details.",
      stepForField(issue?.path[0]),
    );
  }

  const coauthorNames = formData.getAll("coauthorName");
  const coauthorEmails = formData.getAll("coauthorEmail");
  const coauthorAffiliations = formData.getAll("coauthorAffiliation");
  const coauthorOrcids = formData.getAll("coauthorOrcid");
  if (
    coauthorNames.length > 10 ||
    coauthorEmails.length !== coauthorNames.length ||
    coauthorAffiliations.length !== coauthorNames.length ||
    coauthorOrcids.length !== coauthorNames.length
  ) {
    return invalidSubmission("Check the additional author details and try again.", 2);
  }

  const coauthors = [];
  for (let index = 0; index < coauthorNames.length; index += 1) {
    const name = String(coauthorNames[index] ?? "").trim();
    const email = String(coauthorEmails[index] ?? "").trim().toLowerCase();
    const affiliation = String(coauthorAffiliations[index] ?? "").trim();
    const orcid = String(coauthorOrcids[index] ?? "").trim();
    if (name.length < 2 || name.length > 160) {
      return invalidSubmission("Each additional author needs a name between 2 and 160 characters.", 2);
    }
    if (email && !z.email().safeParse(email).success) {
      return invalidSubmission(`Enter a valid email for ${name}.`, 2);
    }
    if (email.length > 190 || affiliation.length > 200) {
      return invalidSubmission(`Check the email or affiliation length for ${name}.`, 2);
    }
    if (orcid && !/^\d{4}-\d{4}-\d{4}-[\dX]{4}$/i.test(orcid)) {
      return invalidSubmission(`Enter ${name}'s ORCID in 0000-0000-0000-0000 format.`, 2);
    }
    coauthors.push({ name, email: email || null, affiliation: affiliation || null, orcid: normalizeOrcid(orcid) });
  }

  const file = formData.get("manuscriptPdf");
  if (!(file instanceof File) || file.size === 0) {
    return invalidSubmission("Choose a manuscript file to submit (PDF, DOC, or DOCX).", 3);
  }
  if (file.size > MAX_MANUSCRIPT_SIZE_BYTES) {
    return invalidSubmission("The manuscript file must be 20 MB or smaller.", 3);
  }
  const ext = getManuscriptExtension(file.name);
  if (!ext) {
    return invalidSubmission("Upload a PDF, DOC, or DOCX file.", 3);
  }

  const fileContents = new Uint8Array(await file.arrayBuffer());
  if (ext === ".pdf" && new TextDecoder().decode(fileContents.subarray(0, 5)) !== "%PDF-") {
    return invalidSubmission("The selected file does not have a valid PDF signature.", 3);
  }
  if (ext === ".docx" && !(fileContents[0] === 0x50 && fileContents[1] === 0x4b)) {
    return invalidSubmission("The selected file does not appear to be a valid DOCX document.", 3);
  }

  const journal = await db.journal.findUnique({
    where: { id: parsed.data.journalId },
    select: { id: true, code: true },
  });
  if (!journal) return invalidSubmission("The selected journal is no longer available.", 1);

  const articleId = randomUUID();
  const submittedAt = new Date();
  const articleAuthors = [
    {
      displayOrder: 0,
      name: session.name,
      email: session.email,
      affiliation: parsed.data.correspondingAffiliation || null,
      orcid: normalizeOrcid(parsed.data.correspondingOrcid),
      isCorresponding: true,
    },
    ...coauthors.map((author, index) => ({
      displayOrder: index + 1,
      ...author,
      isCorresponding: false,
    })),
  ];
  const safeFileName = file.name.replace(/[\\/\u0000-\u001f\u007f]/g, "_").slice(0, 180) || `manuscript${ext}`;

  try {
    await storeManuscriptFile(articleId, file.name, fileContents);
  } catch (error) {
    console.error("Could not store a submitted manuscript file.", error);
    return invalidSubmission("The manuscript file could not be stored. No submission was created; please retry.", 3);
  }

  try {
    await auditedMutation(
      (transaction) => transaction.article.create({
        data: {
          id: articleId,
          journalId: journal.id,
          title: parsed.data.title,
          abstract: parsed.data.abstract,
          articleType: parsed.data.articleType,
          authors: JSON.stringify(articleAuthors.map((author) => author.name)),
          pdfUrl: `/api/manuscripts/${articleId}/file`,
          pdfFileName: safeFileName,
          pdfSizeBytes: file.size,
          dataRepositoryUrl: parsed.data.dataRepositoryUrl || null,
          ethicsConfirmedAt: submittedAt,
          status: "SUBMITTED",
          submittedAt,
          correspondingAuthorId: session.id,
          authorDetails: { create: articleAuthors },
        },
      }),
      (article) => ({
        category: "Editorial",
        action: "Author Manuscript Submitted",
        description: `Manuscript submitted to ${journal.code}: ${article.title}`,
        targetType: "Manuscript",
        targetId: article.id,
        actorId: session.id,
        actorName: session.name,
      }),
    );
  } catch (error) {
    try {
      await removeManuscriptFile(articleId);
    } catch (cleanupError) {
      throw new AggregateError(
        [error, cleanupError],
        "Manuscript submission failed and private PDF cleanup also failed.",
      );
    }
    throw error;
  }

  revalidatePath("/author");
  revalidatePath("/cms/manuscripts");
  revalidatePath("/cms");
  try {
    await sendManuscriptStageEmail({
      recipientEmail: session.email,
      recipientName: session.name,
      subject: "Manuscript received - Kavora",
      heading: "Submission received",
      message: "We received your manuscript submission. You can track its status from your author dashboard.",
      manuscriptTitle: parsed.data.title,
      journalName: journal.code,
      actionUrlPath: "/author",
      actionLabel: "Open author dashboard",
    });
  } catch (error) {
    console.error("Submission confirmation email failed", error);
  }
  return { ok: true, message: "Your manuscript was submitted.", articleId };
}
