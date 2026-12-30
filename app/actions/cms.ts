"use server";

import { randomInt } from "node:crypto";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { auditedMutation, type AuditEventInput } from "@/lib/audit";
import { db } from "@/lib/db";
import { sendManuscriptStageEmail } from "@/lib/email";
import { saveJournalCoverUpload } from "@/lib/upload";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";
import { hashPassword } from "@/lib/password";

export type SubmissionActionState = {
  ok: boolean;
  message: string;
};

export type JournalActionState = {
  ok: boolean;
  message: string;
};

export type UserActionState = {
  ok: boolean;
  message: string;
};

export type IssueActionState = {
  ok: boolean;
  message: string;
};

export type InvoiceActionState = {
  ok: boolean;
  message: string;
};

export type ArticleProductionActionState = {
  ok: boolean;
  message: string;
};

export type AuditExportResult = {
  ok: boolean;
  message: string;
  csv?: string;
  signature?: string;
};

const optionalText = (maxLength: number) =>
  z.string().trim().max(maxLength).transform((value) => value || null);

const optionalApcAmountCents = z.string().trim()
  .refine((value) => value === "" || /^\d+(?:\.\d{1,2})?$/.test(value), "Enter an APC amount with up to two decimal places.")
  .transform((value) => value === "" ? null : Math.round(Number(value) * 100))
  .pipe(z.number().int().min(1, "APC amount must be greater than zero.").max(100_000_000, "APC amount cannot exceed $1,000,000.").nullable());

const optionalEmail = z.string().trim().email("Enter a valid email address.").or(z.literal(""))
  .transform((value) => value || null);

function isWebUrl(value: string) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

const optionalImageUrl = z.string().trim().max(1000)
  .refine((value) => !value || (/^\/(?!\/)/.test(value) && !value.includes("\\")) || isWebUrl(value), "Enter a valid image URL or a site-relative path.")
  .transform((value) => value || null);

const accountRoles = ["AUTHOR", "REVIEWER", "EDITOR", "ADMIN", "SUPER_ADMIN"] as const;

const createUserSchema = z.object({
  name: z.string().trim().min(2, "Enter the user's name.").max(160),
  email: z.string().trim().email("Enter a valid email address.").max(254).transform((value) => value.toLowerCase()),
  role: z.enum(accountRoles),
  password: z.string().min(12, "Use an initial password with at least 12 characters.").max(128),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "The passwords do not match.",
});

const updateCmsUserSchema = z.object({
  name: z.string().trim().min(2, "Enter the user's name.").max(160),
  email: z.string().trim().email("Enter a valid email address.").max(254).transform((value) => value.toLowerCase()),
  role: z.enum(accountRoles),
});

const resetUserPasswordSchema = z.object({
  password: z.string().min(12, "Use a password with at least 12 characters.").max(128),
  confirmPassword: z.string(),
}).refine((value) => value.password === value.confirmPassword, {
  path: ["confirmPassword"],
  message: "The passwords do not match.",
});

const issueCreateSchema = z.object({
  volume: z.string().regex(/^\d+$/, "Volume must be a positive number.").transform(Number).pipe(z.number().int().min(1).max(9999)),
  number: z.string().regex(/^\d+$/, "Issue number must be a positive number.").transform(Number).pipe(z.number().int().min(1).max(9999)),
  year: z.string().regex(/^\d{4}$/, "Enter a four-digit publication year.").transform(Number).pipe(z.number().int().min(1900).max(2100)),
  title: optionalText(200),
});

const journalCreateSchema = z.object({
  name: z.string().trim().min(3, "Enter a journal name.").max(200),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use a lowercase URL slug."),
  code: z.string().trim().toUpperCase().regex(/^[A-Z][A-Z0-9]{2,9}$/, "Use a 3–10 character journal code."),
  issn: optionalText(20),
  shortName: optionalText(200),
  discipline: optionalText(120),
  frequency: optionalText(80),
  accessModel: optionalText(80),
  apcAmountCents: optionalApcAmountCents,
  editorId: z.string().trim().transform((value) => value || null),
  accentHex: z.string().regex(/^#[0-9a-fA-F]{6}$/, "Choose a valid journal accent color."),
});

const journalUpdateSchema = z.object({
  name: z.string().trim().min(3, "Enter a journal name.").max(200),
  issn: optionalText(20),
  shortName: optionalText(200),
  tagline: optionalText(300),
  discipline: optionalText(120),
  frequency: optionalText(80),
  accessModel: optionalText(80),
  description: optionalText(4000),
  aboutAims: optionalText(4000),
  aboutScope: optionalText(4000),
  editorialPolicy: optionalText(4000),
  peerReviewPolicy: optionalText(4000),
  ethicsPolicy: optionalText(4000),
  copyrightPolicy: optionalText(4000),
  licensePolicy: optionalText(4000),
  waiverPolicy: optionalText(4000),
  dataAvailabilityPolicy: optionalText(4000),
  authorGuidelines: optionalText(10000),
  reviewerGuidelines: optionalText(10000),
  editorialEmail: optionalEmail,
  productionEmail: optionalEmail,
  contactPhone: optionalText(80),
  contactAddress: optionalText(1000),
  contactResponseTime: optionalText(120),
  contactIntroduction: optionalText(2000),
  editorialContactDescription: optionalText(1000),
  productionContactDescription: optionalText(1000),
  coverImageUrl: optionalImageUrl,
  homeFeaturedHeading: optionalText(120),
  homeFeaturedSubtitle: optionalText(500),
  homeSpecialIssuesHeading: optionalText(120),
  homeSpecialIssuesSubtitle: optionalText(500),
  homeContactSubtitle: optionalText(500),
  homeManagingEditorName: optionalText(160),
  homeSubmissionPrompt: optionalText(500),
  citeScore: optionalText(40),
  impactFactor: optionalText(40),
  indexingServicesText: z.string().trim().max(20000),
  researchAreasText: z.string().trim().max(20000),
  metricsText: z.string().trim().max(20000),
  apcAmountCents: optionalApcAmountCents,
  editorId: z.string().trim().transform((value) => value || null),
});

function parseJournalRows(
  value: string,
  columns: number,
  label: string,
): { error: string } | { rows: string[][] } {
  const lines = value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const rows = lines.map((line) => line.split("|").map((part) => part.trim()));
  if (rows.some((row) => row.length > columns || row[0]?.length === 0)) {
    return { error: `Check ${label}: use one record per line and separate fields with |.` as const };
  }
  return { rows };
}

const submissionSchema = z.object({
  journalId: z.string().min(1, "Choose a journal."),
  title: z.string().trim().min(5, "Enter a manuscript title."),
  abstract: z.string().trim().min(20, "Enter an abstract of at least 20 characters."),
  authors: z.string().trim().min(2, "Enter at least one author."),
});

const createInvoiceSchema = z.object({
  articleId: z.string().trim().min(1, "Choose an accepted or published manuscript."),
  payerName: z.string().trim().min(2, "Enter the payer's name.").max(160),
  payerEmail: z.string().trim().email("Enter a valid payer email.").or(z.literal("")).transform((value) => value || null),
  institutionName: optionalText(200),
  baseAmount: z.string()
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter an amount with up to two decimal places.")
    .transform((value) => Math.round(Number(value) * 100))
    .pipe(z.number().int().min(1, "Base APC must be greater than zero.").max(100_000_000, "Base APC cannot exceed $1,000,000.")),
  waiverPercent: z.string().regex(/^\d{1,3}$/, "Enter a waiver from 0 to 100.").transform(Number).pipe(z.number().int().min(0).max(100)),
  waiverReason: optionalText(1000),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a due date.").refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Enter a valid due date."),
  notes: optionalText(2000),
}).superRefine((value, context) => {
  if (value.waiverPercent > 0 && !value.waiverReason) {
    context.addIssue({
      code: "custom",
      path: ["waiverReason"],
      message: "Explain why the waiver was granted.",
    });
  }
});

const invoicePaymentSchema = z.object({
  paymentReference: optionalText(120),
});

export async function logSubmissionAction(
  _previousState: SubmissionActionState,
  formData: FormData,
): Promise<SubmissionActionState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const parsed = submissionSchema.safeParse({
    journalId: String(formData.get("journalId") ?? ""),
    title: String(formData.get("title") ?? ""),
    abstract: String(formData.get("abstract") ?? ""),
    authors: String(formData.get("authors") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the submission details." };
  }

  const journal = await db.journal.findUnique({
    where: { id: parsed.data.journalId },
    select: { id: true },
  });
  if (!journal) return { ok: false, message: "The selected journal could not be found." };

  const authors = parsed.data.authors
    .split(/[;\n]/)
    .map((author) => author.trim())
    .filter(Boolean);
  if (authors.length === 0) return { ok: false, message: "Enter at least one author." };

  await auditedMutation(
    (transaction) => transaction.article.create({
      data: {
        journalId: journal.id,
        title: parsed.data.title,
        abstract: parsed.data.abstract,
        authors: JSON.stringify(authors),
        status: "SUBMITTED",
        submittedAt: new Date(),
      },
    }),
    (article) => ({
      category: "Editorial",
      action: "Submission Logged",
      description: `Manuscript submitted: ${article.title}`,
      targetType: "Manuscript",
      targetId: article.id,
      doi: article.doi,
      actorId: session.id,
      actorName: session.name,
    }),
  );

  updateTag("articles");
  revalidatePath("/cms/manuscripts");
  revalidatePath("/cms");
  revalidatePath("/");
  return { ok: true, message: "Submission logged." };
}

async function requireJournalAdministrator() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");
  return session;
}

async function requireUserAdministrator() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");
  return session;
}

async function validateJournalEditor(editorId: string | null) {
  if (!editorId) return true;
  const user = await db.user.findUnique({ where: { id: editorId }, select: { role: true } });
  return user?.role === "EDITOR" || user?.role === "ADMIN" || user?.role === "SUPER_ADMIN";
}

function isUniqueConstraintConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function revalidateJournalCatalog(journalId?: string) {
  updateTag("journals");
  revalidatePath("/journals");
  revalidatePath("/cms/journals");
  revalidatePath("/cms");
  if (journalId) revalidatePath(`/cms/journals/${journalId}`);
}

export async function createCmsUserAction(
  _previousState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const session = await requireUserAdministrator();
  const parsed = createUserSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the account details." };
  }
  if (
    session.role !== "SUPER_ADMIN" &&
    parsed.data.role !== "AUTHOR" &&
    parsed.data.role !== "REVIEWER" &&
    parsed.data.role !== "EDITOR"
  ) {
    return { ok: false, message: "Only a super admin can create administrator accounts." };
  }

  try {
    const passwordHash = hashPassword(parsed.data.password);
    await auditedMutation(
      (transaction) => transaction.user.create({
        data: {
          name: parsed.data.name,
          email: parsed.data.email,
          role: parsed.data.role,
          passwordHash,
        },
      }),
      (createdUser) => ({
        category: "Security",
        action: "Account Created",
        description: `Created ${createdUser.role} account ${createdUser.email}.`,
        targetType: "User",
        targetId: createdUser.id,
        actorId: session.id,
        actorName: session.name,
      }),
    );
  } catch (error) {
    if (isUniqueConstraintConflict(error)) {
      return { ok: false, message: "An account already exists for that email address." };
    }
    throw error;
  }

  revalidatePath("/cms/users");
  revalidatePath("/cms");
  return { ok: true, message: "Account created. Share the initial password through an approved secure channel." };
}

export async function updateCmsUserAction(
  userId: string,
  _previousState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const session = await requireUserAdministrator();
  const parsed = updateCmsUserSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the account details." };
  }

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!target) return { ok: false, message: "This account no longer exists." };

  const isOwnAccount = target.id === session.id;
  const managedRoles = ["AUTHOR", "REVIEWER", "EDITOR"];
  if (
    session.role !== "SUPER_ADMIN" &&
    !isOwnAccount &&
    (!managedRoles.includes(target.role) || !managedRoles.includes(parsed.data.role))
  ) {
    return { ok: false, message: "Only a super admin can manage administrator accounts." };
  }
  if (isOwnAccount && parsed.data.role !== target.role) {
    return { ok: false, message: "You cannot change your own role." };
  }

  if (target.role === "REVIEWER" && parsed.data.role !== "REVIEWER") {
    const openAssignments = await db.reviewerAssignment.count({
      where: { reviewerUserId: target.id, status: { in: ["INVITED", "ACCEPTED"] } },
    });
    if (openAssignments > 0) {
      return { ok: false, message: "Reassign or close this reviewer's active assignments before changing their role." };
    }
  }

  if (target.role === "SUPER_ADMIN" && parsed.data.role !== "SUPER_ADMIN") {
    const remainingSuperAdmins = await db.user.count({
      where: { role: "SUPER_ADMIN", id: { not: target.id } },
    });
    if (remainingSuperAdmins === 0) {
      return { ok: false, message: "Promote another super admin before changing this role." };
    }
  }

  try {
    await auditedMutation(
      async (transaction) => {
        const previousUser = await transaction.user.findUniqueOrThrow({ where: { id: target.id } });
        const updatedUser = await transaction.user.update({
          where: { id: target.id },
          data: { name: parsed.data.name, email: parsed.data.email, role: parsed.data.role },
        });
        return { updatedUser, previousRole: previousUser.role };
      },
      ({ updatedUser, previousRole }) => ({
        category: "Security",
        action: previousRole === updatedUser.role ? "Account Updated" : "Role Changed",
        description: previousRole === updatedUser.role
          ? `Updated profile for ${updatedUser.email}.`
          : `Changed ${updatedUser.email} from ${previousRole} to ${updatedUser.role}.`,
        targetType: "User",
        targetId: updatedUser.id,
        actorId: session.id,
        actorName: session.name,
      }),
    );
  } catch (error) {
    if (isUniqueConstraintConflict(error)) {
      return { ok: false, message: "An account already exists for that email address." };
    }
    throw error;
  }
  updateTag("journals");
  revalidatePath("/journals");
  revalidatePath("/cms/users");
  revalidatePath("/cms");
  return { ok: true, message: "Account details saved." };
}

export async function resetCmsUserPasswordAction(
  userId: string,
  _previousState: UserActionState,
  formData: FormData,
): Promise<UserActionState> {
  const session = await requireUserAdministrator();
  const parsed = resetUserPasswordSchema.safeParse({
    password: String(formData.get("password") ?? ""),
    confirmPassword: String(formData.get("confirmPassword") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the password." };
  }

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!target) return { ok: false, message: "This account no longer exists." };

  const isOwnAccount = target.id === session.id;
  if (
    session.role !== "SUPER_ADMIN" &&
    !isOwnAccount &&
    target.role !== "AUTHOR" &&
    target.role !== "REVIEWER" &&
    target.role !== "EDITOR"
  ) {
    return { ok: false, message: "Only a super admin can reset administrator passwords." };
  }

  const passwordHash = hashPassword(parsed.data.password);
  await auditedMutation(
    (transaction) => transaction.user.update({
      where: { id: target.id },
      data: { passwordHash },
    }),
    () => ({
      category: "Security",
      action: "Password Reset",
      description: `Reset password for ${target.email}; active sessions were invalidated.`,
      targetType: "User",
      targetId: target.id,
      actorId: session.id,
      actorName: session.name,
    }),
  );
  revalidatePath("/cms/users");
  return { ok: true, message: "Password reset. Existing sessions for this account have been invalidated." };
}

export async function deleteCmsUserAction(
  userId: string,
  _previousState: UserActionState,
  _formData: FormData,
): Promise<UserActionState> {
  void _previousState;
  void _formData;
  const session = await requireUserAdministrator();
  if (userId === session.id) return { ok: false, message: "You cannot delete your own account." };

  const target = await db.user.findUnique({
    where: { id: userId },
    select: { id: true, name: true, email: true, role: true },
  });
  if (!target) return { ok: false, message: "This account no longer exists." };

  if (
    session.role !== "SUPER_ADMIN" &&
    target.role !== "AUTHOR" &&
    target.role !== "REVIEWER" &&
    target.role !== "EDITOR"
  ) {
    return { ok: false, message: "Only a super admin can delete administrator accounts." };
  }

  if (target.role === "REVIEWER") {
    const openAssignments = await db.reviewerAssignment.count({
      where: { reviewerUserId: target.id, status: { in: ["INVITED", "ACCEPTED"] } },
    });
    if (openAssignments > 0) {
      return { ok: false, message: "Reassign or close this reviewer's active assignments before deleting the account." };
    }
  }

  if (target.role === "SUPER_ADMIN") {
    const remainingSuperAdmins = await db.user.count({
      where: { role: "SUPER_ADMIN", id: { not: target.id } },
    });
    if (remainingSuperAdmins === 0) {
      return { ok: false, message: "You cannot delete the last super-admin account." };
    }
  }

  await auditedMutation(
    async (transaction) => {
      await transaction.article.updateMany({
        where: { correspondingAuthorId: target.id },
        data: { correspondingAuthorId: null },
      });
      await transaction.journal.updateMany({
        where: { editorId: target.id },
        data: { editorId: null },
      });
      return transaction.user.delete({ where: { id: target.id } });
    },
    (deletedUser) => ({
      category: "Security",
      action: "Account Deleted",
      description: `Deleted ${deletedUser.role} account ${deletedUser.email}.`,
      targetType: "User",
      targetId: deletedUser.id,
      actorId: session.id,
      actorName: session.name,
    }),
  );

  updateTag("journals");
  revalidatePath("/journals");
  revalidatePath("/cms/users");
  revalidatePath("/cms/journals");
  revalidatePath("/cms/manuscripts");
  revalidatePath("/cms");
  return { ok: true, message: "Account deleted." };
}

export async function createJournalAction(
  _previousState: JournalActionState,
  formData: FormData,
): Promise<JournalActionState> {
  const session = await requireJournalAdministrator();

  const parsed = journalCreateSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    slug: String(formData.get("slug") ?? ""),
    code: String(formData.get("code") ?? ""),
    issn: String(formData.get("issn") ?? ""),
    shortName: String(formData.get("shortName") ?? ""),
    discipline: String(formData.get("discipline") ?? ""),
    frequency: String(formData.get("frequency") ?? ""),
    accessModel: String(formData.get("accessModel") ?? ""),
    apcAmountCents: String(formData.get("apcAmountCents") ?? ""),
    editorId: String(formData.get("editorId") ?? ""),
    accentHex: String(formData.get("accentHex") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the journal details." };
  }
  if (!(await validateJournalEditor(parsed.data.editorId))) {
    return { ok: false, message: "Choose an editorial staff account as the editor." };
  }

  const { accentHex, slug, ...journalData } = parsed.data;
  const nextSortOrder = (await db.journal.aggregate({ _max: { sortOrder: true } }))._max.sortOrder ?? 0;
  try {
    await auditedMutation(
      (transaction) => transaction.journal.create({
        data: {
          ...journalData,
          slug,
          accentHex: JOURNAL_ACCENTS_BY_SLUG[slug as JournalSlug] ?? accentHex,
          sortOrder: nextSortOrder + 1,
        },
      }),
      (journal): AuditEventInput[] => [
        {
          category: "Production",
          action: "Journal Created",
          description: `Created journal ${journal.name} (${journal.code}).`,
          targetType: "Journal",
          targetId: journal.id,
          actorId: session.id,
          actorName: session.name,
        },
        ...(journal.apcAmountCents === null ? [] : [{
          category: "Billing" as const,
          action: "APC Rate Configured",
          description: `Configured ${journal.code} APC at $${(journal.apcAmountCents / 100).toFixed(2)} USD.`,
          targetType: "Journal",
          targetId: journal.id,
          actorId: session.id,
          actorName: session.name,
        }]),
      ],
    );
  } catch (error) {
    if (isUniqueConstraintConflict(error)) {
      return { ok: false, message: "That journal code or slug is already in use." };
    }
    throw error;
  }

  revalidateJournalCatalog();
  return { ok: true, message: "Journal added to the catalog." };
}

export async function updateJournalAction(
  journalId: string,
  _previousState: JournalActionState,
  formData: FormData,
): Promise<JournalActionState> {
  const session = await requireJournalAdministrator();

  const coverUpload = formData.get("coverImageFile");
  let uploadedCoverUrl: string | null = null;
  if (coverUpload instanceof File && coverUpload.size > 0) {
    const saved = await saveJournalCoverUpload(coverUpload);
    if (!saved) {
      // no file
    } else if ("error" in saved) {
      return { ok: false, message: saved.error };
    } else {
      uploadedCoverUrl = saved.url;
    }
  }
  const parsed = journalUpdateSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    issn: String(formData.get("issn") ?? ""),
    shortName: String(formData.get("shortName") ?? ""),
    tagline: String(formData.get("tagline") ?? ""),
    discipline: String(formData.get("discipline") ?? ""),
    frequency: String(formData.get("frequency") ?? ""),
    accessModel: String(formData.get("accessModel") ?? ""),
    description: String(formData.get("description") ?? ""),
    aboutAims: String(formData.get("aboutAims") ?? ""),
    aboutScope: String(formData.get("aboutScope") ?? ""),
    editorialPolicy: String(formData.get("editorialPolicy") ?? ""),
    peerReviewPolicy: String(formData.get("peerReviewPolicy") ?? ""),
    ethicsPolicy: String(formData.get("ethicsPolicy") ?? ""),
    copyrightPolicy: String(formData.get("copyrightPolicy") ?? ""),
    licensePolicy: String(formData.get("licensePolicy") ?? ""),
    waiverPolicy: String(formData.get("waiverPolicy") ?? ""),
    dataAvailabilityPolicy: String(formData.get("dataAvailabilityPolicy") ?? ""),
    authorGuidelines: String(formData.get("authorGuidelines") ?? ""),
    reviewerGuidelines: String(formData.get("reviewerGuidelines") ?? ""),
    editorialEmail: String(formData.get("editorialEmail") ?? ""),
    productionEmail: String(formData.get("productionEmail") ?? ""),
    contactPhone: String(formData.get("contactPhone") ?? ""),
    contactAddress: String(formData.get("contactAddress") ?? ""),
    contactResponseTime: String(formData.get("contactResponseTime") ?? ""),
    contactIntroduction: String(formData.get("contactIntroduction") ?? ""),
    editorialContactDescription: String(formData.get("editorialContactDescription") ?? ""),
    productionContactDescription: String(formData.get("productionContactDescription") ?? ""),
    coverImageUrl: uploadedCoverUrl ?? String(formData.get("coverImageUrl") ?? ""),
    homeFeaturedHeading: String(formData.get("homeFeaturedHeading") ?? ""),
    homeFeaturedSubtitle: String(formData.get("homeFeaturedSubtitle") ?? ""),
    homeSpecialIssuesHeading: String(formData.get("homeSpecialIssuesHeading") ?? ""),
    homeSpecialIssuesSubtitle: String(formData.get("homeSpecialIssuesSubtitle") ?? ""),
    homeContactSubtitle: String(formData.get("homeContactSubtitle") ?? ""),
    homeManagingEditorName: String(formData.get("homeManagingEditorName") ?? ""),
    homeSubmissionPrompt: String(formData.get("homeSubmissionPrompt") ?? ""),
    citeScore: String(formData.get("citeScore") ?? ""),
    impactFactor: String(formData.get("impactFactor") ?? ""),
    indexingServicesText: String(formData.get("indexingServicesText") ?? ""),
    researchAreasText: String(formData.get("researchAreasText") ?? ""),
    metricsText: String(formData.get("metricsText") ?? ""),
    apcAmountCents: String(formData.get("apcAmountCents") ?? ""),
    editorId: String(formData.get("editorId") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the journal details." };
  }
  if (!(await validateJournalEditor(parsed.data.editorId))) {
    return { ok: false, message: "Choose an editorial staff account as the editor." };
  }

  const indexingServices = parseJournalRows(parsed.data.indexingServicesText, 2, "indexing services");
  const researchAreas = parseJournalRows(parsed.data.researchAreasText, 2, "research areas");
  const metrics = parseJournalRows(parsed.data.metricsText, 4, "metrics");
  if ("error" in indexingServices) return { ok: false, message: indexingServices.error };
  if ("error" in researchAreas) return { ok: false, message: researchAreas.error };
  if ("error" in metrics) return { ok: false, message: metrics.error };
  if (indexingServices.rows.some((row) => row.length < 1 || row[0].length > 160 || (row[1] && !isWebUrl(row[1])))) {
    return { ok: false, message: "Each indexing service needs a name and an optional valid URL." };
  }
  if (researchAreas.rows.some((row) => row.length < 1 || row[0].length > 160 || (row[1]?.length ?? 0) > 1000)) {
    return { ok: false, message: "Each research area needs a title and an optional description under 1,000 characters." };
  }
  if (metrics.rows.some((row) => row.length < 2 || !row[1] || row[0].length > 120 || row[1].length > 120 || (row[2]?.length ?? 0) > 500 || (row[3]?.length ?? 0) > 80)) {
    return { ok: false, message: "Each metric needs a label and value; source and as-of date are optional." };
  }

  const {
    indexingServicesText: _indexingServicesText,
    researchAreasText: _researchAreasText,
    metricsText: _metricsText,
    ...journalData
  } = parsed.data;
  void _indexingServicesText;
  void _researchAreasText;
  void _metricsText;

  try {
    await auditedMutation(
      async (transaction) => {
        const previousJournal = await transaction.journal.findUniqueOrThrow({ where: { id: journalId } });
        const journal = await transaction.journal.update({ where: { id: journalId }, data: journalData });
        await Promise.all([
          transaction.journalIndexingService.deleteMany({ where: { journalId } }),
          transaction.journalResearchArea.deleteMany({ where: { journalId } }),
          transaction.journalMetric.deleteMany({ where: { journalId } }),
        ]);
        if (indexingServices.rows.length > 0) {
          await transaction.journalIndexingService.createMany({
            data: indexingServices.rows.map(([name, url], sortOrder) => ({
              journalId,
              name,
              url: url || null,
              sortOrder,
            })),
          });
        }
        if (researchAreas.rows.length > 0) {
          await transaction.journalResearchArea.createMany({
            data: researchAreas.rows.map(([title, description], sortOrder) => ({
              journalId,
              title,
              description: description || null,
              sortOrder,
            })),
          });
        }
        if (metrics.rows.length > 0) {
          await transaction.journalMetric.createMany({
            data: metrics.rows.map(([label, value, source, asOf], sortOrder) => ({
              journalId,
              label,
              value,
              source: source || null,
              asOf: asOf || null,
              sortOrder,
            })),
          });
        }
        return { journal, previousApcAmountCents: previousJournal.apcAmountCents };
      },
      ({ journal, previousApcAmountCents }): AuditEventInput[] => [
        {
          category: "Production",
          action: "Journal Configuration Updated",
          description: `Updated configuration for ${journal.name} (${journal.code}).`,
          targetType: "Journal",
          targetId: journal.id,
          actorId: session.id,
          actorName: session.name,
        },
        ...(previousApcAmountCents === journal.apcAmountCents ? [] : [{
          category: "Billing" as const,
          action: journal.apcAmountCents === null ? "APC Rate Removed" : "APC Rate Changed",
          description: `${journal.code} APC changed from ${previousApcAmountCents === null ? "not configured" : `$${(previousApcAmountCents / 100).toFixed(2)} USD`} to ${journal.apcAmountCents === null ? "not configured" : `$${(journal.apcAmountCents / 100).toFixed(2)} USD`}.`,
          targetType: "Journal",
          targetId: journal.id,
          actorId: session.id,
          actorName: session.name,
        }]),
      ],
    );
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { ok: false, message: "This journal no longer exists. Refresh the catalog and try again." };
    }
    throw error;
  }

  revalidateJournalCatalog(journalId);
  updateTag("journal-metrics");
  updateTag("journal-indexing");
  updateTag("journal-research-areas");
  updateTag("journals");
  updateTag("articles");
  const savedJournal = await db.journal.findUniqueOrThrow({ where: { id: journalId }, select: { slug: true } });
  revalidatePath(`/${savedJournal.slug}`);
  revalidatePath(`/${savedJournal.slug}/about`);
  revalidatePath(`/${savedJournal.slug}/for-authors`);
  revalidatePath(`/${savedJournal.slug}/for-reviewers`);
  revalidatePath(`/${savedJournal.slug}/editorial-board`);
  revalidatePath(`/${savedJournal.slug}/contact`);
  revalidatePath(`/${savedJournal.slug}/archives`);
  revalidatePath(`/${savedJournal.slug}/current-issue`);
  revalidatePath(`/${savedJournal.slug}/special-issues`);
  revalidatePath("/journals");
  revalidatePath("/");
  return { ok: true, message: "Journal configuration saved." };
}

function revalidateJournalIssues(journalId: string) {
  updateTag("issues");
  updateTag("articles");
  revalidatePath(`/cms/journals/${journalId}`);
  revalidatePath("/cms/journals");
  revalidatePath("/cms/manuscripts");
}

export async function createJournalIssueAction(
  journalId: string,
  _previousState: IssueActionState,
  formData: FormData,
): Promise<IssueActionState> {
  const session = await requireJournalAdministrator();

  const parsed = issueCreateSchema.safeParse({
    volume: String(formData.get("volume") ?? ""),
    number: String(formData.get("number") ?? ""),
    year: String(formData.get("year") ?? ""),
    title: String(formData.get("title") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the issue details." };
  }

  const journal = await db.journal.findUnique({ where: { id: journalId }, select: { id: true, code: true } });
  if (!journal) return { ok: false, message: "This journal no longer exists." };

  try {
    await auditedMutation(
      (transaction) => transaction.issue.create({
        data: {
          journalId: journal.id,
          volume: parsed.data.volume,
          number: parsed.data.number,
          year: parsed.data.year,
          title: parsed.data.title,
        },
      }),
      (issue) => ({
        category: "Production",
        action: "Issue Created",
        description: `Created draft issue ${journal.code} ${issue.volume}(${issue.number}), ${issue.year}.`,
        targetType: "Issue",
        targetId: issue.id,
        actorId: session.id,
        actorName: session.name,
      }),
    );
  } catch (error) {
    if (isUniqueConstraintConflict(error)) {
      return { ok: false, message: "That volume and issue number already exists for this journal." };
    }
    throw error;
  }

  revalidateJournalIssues(journalId);
  return { ok: true, message: "Draft issue created." };
}

export async function updateJournalIssueStatusAction(
  journalId: string,
  issueId: string,
  _previousState: IssueActionState,
  formData: FormData,
): Promise<IssueActionState> {
  const session = await requireJournalAdministrator();
  const status = String(formData.get("status") ?? "");
  if (status !== "DRAFT" && status !== "PUBLISHED") {
    return { ok: false, message: "Choose a valid issue status." };
  }

  const issue = await db.issue.findFirst({
    where: { id: issueId, journalId },
    select: { id: true, volume: true, number: true, year: true, status: true },
  });
  if (!issue) return { ok: false, message: "This issue no longer exists for the selected journal." };

  if (status === "PUBLISHED") {
    const publishedArticleCount = await db.article.count({
      where: { issueId, journalId, status: "PUBLISHED" },
    });
    if (publishedArticleCount === 0) {
      return { ok: false, message: "Publish at least one article in this issue before publishing the issue." };
    }
  }

  await auditedMutation(
    async (transaction) => {
      const previousIssue = await transaction.issue.findUniqueOrThrow({ where: { id: issue.id } });
      const updatedIssue = await transaction.issue.update({
        where: { id: issue.id },
        data: {
          status,
          publishedAt: status === "PUBLISHED" ? new Date() : null,
        },
      });
      return { updatedIssue, previousStatus: previousIssue.status };
    },
    ({ updatedIssue, previousStatus }) => ({
      category: "Production",
      action: status === "PUBLISHED" ? "Issue Published" : "Issue Returned to Draft",
      description: `Changed issue ${updatedIssue.volume}(${updatedIssue.number}), ${updatedIssue.year} from ${previousStatus} to ${status}.`,
      targetType: "Issue",
      targetId: updatedIssue.id,
      actorId: session.id,
      actorName: session.name,
    }),
  );

  const issueJournal = await db.journal.findUnique({ where: { id: journalId }, select: { slug: true } });
  revalidateJournalIssues(journalId);
  updateTag("articles");
  if (issueJournal) {
    revalidatePath(`/${issueJournal.slug}`);
    revalidatePath(`/${issueJournal.slug}/archives`);
    revalidatePath(`/${issueJournal.slug}/current-issue`);
  }
  return { ok: true, message: status === "PUBLISHED" ? "Issue published." : "Issue returned to draft." };
}

export async function assignArticleToJournalIssueAction(
  journalId: string,
  issueId: string,
  _previousState: IssueActionState,
  formData: FormData,
): Promise<IssueActionState> {
  const session = await requireJournalAdministrator();
  const articleId = String(formData.get("articleId") ?? "");
  if (!articleId) return { ok: false, message: "Choose an article to assign." };

  const [issue, article] = await Promise.all([
    db.issue.findFirst({ where: { id: issueId, journalId }, select: { id: true } }),
    db.article.findUnique({
      where: { id: articleId },
      select: { id: true, title: true, doi: true, journalId: true, issueId: true, status: true },
    }),
  ]);
  if (!issue) return { ok: false, message: "This issue no longer exists for the selected journal." };
  if (!article || article.journalId !== journalId) {
    return { ok: false, message: "Choose an article from this journal." };
  }
  if (article.status !== "ACCEPTED" && article.status !== "READY_FOR_PRODUCTION" && article.status !== "PUBLISHED") {
    return { ok: false, message: "Only accepted or production-approved articles can be assigned to an issue." };
  }
  if (article.issueId && article.issueId !== issueId) {
    return { ok: false, message: "This article is already assigned to another issue. Remove it there first." };
  }

  await auditedMutation(
    (transaction) => transaction.article.update({ where: { id: article.id }, data: { issueId } }),
    (updatedArticle) => ({
      category: "Production",
      action: "Article Assigned to Issue",
      description: `Assigned "${updatedArticle.title}" to issue ${issueId}.`,
      targetType: "Manuscript",
      targetId: updatedArticle.id,
      doi: article.doi,
      actorId: session.id,
      actorName: session.name,
    }),
  );
  const j = await db.journal.findUnique({ where: { id: journalId }, select: { slug: true } });
  revalidateJournalIssues(journalId);
  updateTag("articles");
  if (j) { revalidatePath(`/${j.slug}`); revalidatePath(`/${j.slug}/archives`); revalidatePath(`/${j.slug}/current-issue`); }
  revalidatePath(`/article/${article.id}`);
  return { ok: true, message: "Article assigned to issue." };
}

export async function removeArticleFromJournalIssueAction(
  journalId: string,
  issueId: string,
  _previousState: IssueActionState,
  formData: FormData,
): Promise<IssueActionState> {
  const session = await requireJournalAdministrator();
  const articleId = String(formData.get("articleId") ?? "");
  const issue = await db.issue.findFirst({
    where: { id: issueId, journalId },
    select: { id: true, status: true },
  });
  if (!issue) return { ok: false, message: "This issue no longer exists for the selected journal." };

  const article = await db.article.findFirst({
    where: { id: articleId, journalId, issueId },
    select: { id: true, title: true, doi: true, status: true },
  });
  if (!article) return { ok: false, message: "This article is no longer assigned to the selected issue." };

  if (issue.status === "PUBLISHED" && article.status === "PUBLISHED") {
    const publishedArticleCount = await db.article.count({
      where: { issueId, journalId, status: "PUBLISHED" },
    });
    if (publishedArticleCount <= 1) {
      return { ok: false, message: "A published issue must keep at least one published article." };
    }
  }

  await auditedMutation(
    (transaction) => transaction.article.update({ where: { id: article.id }, data: { issueId: null } }),
    (updatedArticle) => ({
      category: "Production",
      action: "Article Removed from Issue",
      description: `Removed "${article.title}" from issue ${issueId}.`,
      targetType: "Manuscript",
      targetId: updatedArticle.id,
      doi: article.doi,
      actorId: session.id,
      actorName: session.name,
    }),
  );
  const j = await db.journal.findUnique({ where: { id: journalId }, select: { slug: true } });
  revalidateJournalIssues(journalId);
  updateTag("articles");
  if (j) { revalidatePath(`/${j.slug}`); revalidatePath(`/${j.slug}/archives`); revalidatePath(`/${j.slug}/current-issue`); }
  revalidatePath(`/article/${article.id}`);
  return { ok: true, message: "Article removed from issue." };
}

export async function approveArticleForProductionAction(
  articleId: string,
  _previousState: ArticleProductionActionState,
  _formData: FormData,
): Promise<ArticleProductionActionState> {
  void _previousState;
  void _formData;
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const article = await db.article.findUnique({
    where: { id: articleId },
    select: { id: true, title: true, doi: true, journalId: true, status: true },
  });
  if (!article) return { ok: false, message: "This manuscript no longer exists." };
  if (article.status !== "ACCEPTED") {
    return { ok: false, message: "Only accepted manuscripts can be approved for production." };
  }

  const openReviews = await db.reviewerAssignment.count({
    where: { articleId, status: { in: ["INVITED", "ACCEPTED"] } },
  });
  if (openReviews > 0) {
    return { ok: false, message: "Close all outstanding reviewer assignments before production approval." };
  }

  const updated = await auditedMutation(
    async (transaction) => {
      const result = await transaction.article.updateMany({
        where: { id: articleId, status: "ACCEPTED" },
        data: { status: "READY_FOR_PRODUCTION" },
      });
      return result.count === 1;
    },
    (changed) => changed ? [{
      category: "Production",
      action: "Article Approved for Production",
      description: `Approved "${article.title}" for production.`,
      targetType: "Manuscript",
      targetId: article.id,
      doi: article.doi,
      actorId: session.id,
      actorName: session.name,
    }] : [],
  );
  if (!updated) return { ok: false, message: "The manuscript status changed. Refresh and try again." };

  updateTag("articles");
  const j = await db.journal.findUnique({ where: { id: article.journalId }, select: { slug: true } });
  revalidatePath(`/cms/manuscripts/${article.id}`);
  revalidatePath("/cms/manuscripts");
  revalidatePath("/cms");
  revalidatePath("/cms/apc-billing");
  revalidatePath(`/cms/journals/${article.journalId}`);
  revalidatePath(`/article/${article.id}`);
  if (j) { revalidatePath(`/${j.slug}`); revalidatePath(`/${j.slug}/archives`); revalidatePath(`/${j.slug}/current-issue`); }

  const author = await db.article.findUnique({ where: { id: article.id }, select: { title: true, journal: { select: { code: true } }, correspondingAuthor: { select: { email: true, name: true } } } });
  if (author?.correspondingAuthor?.email) {
    try {
      await sendManuscriptStageEmail({
        recipientEmail: author.correspondingAuthor.email,
        recipientName: author.correspondingAuthor.name,
        subject: "Manuscript approved for production - Kavora",
        heading: "Manuscript update",
        message: "Your manuscript has been approved for production.",
        manuscriptTitle: author.title,
        journalName: author.journal.code,
        actionUrlPath: "/author",
        actionLabel: "View in author dashboard",
      });
    } catch (error) { console.error("Production approval email failed", error); }
  }
  return { ok: true, message: "Manuscript approved for production." };
}

export async function createApcInvoiceAction(
  _previousState: InvoiceActionState,
  formData: FormData,
): Promise<InvoiceActionState> {
  const session = await requireUserAdministrator();
  const parsed = createInvoiceSchema.safeParse({
    articleId: String(formData.get("articleId") ?? ""),
    payerName: String(formData.get("payerName") ?? ""),
    payerEmail: String(formData.get("payerEmail") ?? ""),
    institutionName: String(formData.get("institutionName") ?? ""),
    baseAmount: String(formData.get("baseAmount") ?? ""),
    waiverPercent: String(formData.get("waiverPercent") ?? "0"),
    waiverReason: String(formData.get("waiverReason") ?? ""),
    dueDate: String(formData.get("dueDate") ?? ""),
    notes: String(formData.get("notes") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the invoice details." };
  }

  const article = await db.article.findFirst({
    where: { id: parsed.data.articleId, status: { in: ["ACCEPTED", "READY_FOR_PRODUCTION", "PUBLISHED"] } },
    select: {
      id: true,
      title: true,
      status: true,
      journal: { select: { code: true, apcAmountCents: true } },
    },
  });
  if (!article) {
    return { ok: false, message: "Only accepted or production-approved manuscripts can be invoiced." };
  }
  if (
    article.journal.apcAmountCents !== null &&
    article.journal.apcAmountCents !== parsed.data.baseAmount &&
    !parsed.data.notes
  ) {
    return { ok: false, message: "Add an internal note explaining why this invoice differs from the journal's configured APC." };
  }

  const waiverAmountCents = Math.round(parsed.data.baseAmount * parsed.data.waiverPercent / 100);
  const netAmountCents = parsed.data.baseAmount - waiverAmountCents;
  const invoiceNumber = `INV-${new Date().getFullYear()}-${randomInt(100_000, 1_000_000)}`;

  try {
    await auditedMutation(
      (transaction) => transaction.invoice.create({
        data: {
          invoiceNumber,
          articleId: article.id,
          articleTitle: article.title,
          journalCode: article.journal.code,
          payerName: parsed.data.payerName,
          payerEmail: parsed.data.payerEmail,
          institutionName: parsed.data.institutionName,
          baseAmountCents: parsed.data.baseAmount,
          waiverAmountCents,
          waiverPercent: parsed.data.waiverPercent,
          waiverReason: parsed.data.waiverReason,
          netAmountCents,
          status: netAmountCents === 0 ? "WAIVED" : "PENDING",
          dueAt: new Date(`${parsed.data.dueDate}T23:59:59.999Z`),
          notes: parsed.data.notes,
          createdById: session.id,
        },
      }),
      (invoice) => ({
        category: "Billing",
        action: netAmountCents === 0 ? "APC Waiver Recorded" : "APC Invoice Issued",
        description: `${invoice.invoiceNumber} for ${invoice.journalCode}: base APC $${(invoice.baseAmountCents / 100).toFixed(2)} USD; waiver $${(invoice.waiverAmountCents / 100).toFixed(2)} USD; net $${(invoice.netAmountCents / 100).toFixed(2)} USD.`,
        targetType: "Invoice",
        targetId: invoice.id,
        actorId: session.id,
        actorName: session.name,
      }),
    );
  } catch (error) {
    if (isUniqueConstraintConflict(error)) {
      return { ok: false, message: "Invoice number conflict. Please submit the invoice again." };
    }
    throw error;
  }

  revalidatePath("/cms/apc-billing");
  return {
    ok: true,
    message: netAmountCents === 0
      ? `Waiver recorded as ${invoiceNumber}.`
      : `Invoice ${invoiceNumber} issued.`,
  };
}


export type PaymentLinkActionState = { ok: boolean; message: string; url?: string };

export async function createApcPaymentLinkAction(
  _prev: PaymentLinkActionState,
  formData: FormData,
): Promise<PaymentLinkActionState> {
  const session = await requireUserAdministrator();
  const invoiceId = String(formData.get("invoiceId") ?? "");
  const provider = String(formData.get("provider") ?? "") as "paystack" | "flutterwave" | "interswitch";
  if (!invoiceId) return { ok: false, message: "Invoice is required." };
  if (!["paystack","flutterwave","interswitch"].includes(provider)) return { ok: false, message: "Choose a payment provider." };

  const invoice = await db.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) return { ok: false, message: "This invoice no longer exists." };
  if (invoice.status !== "PENDING") return { ok: false, message: "Only pending invoices can be paid online." };
  if (invoice.netAmountCents <= 0) return { ok: false, message: "This invoice has no payable amount." };
  if (!invoice.payerEmail) return { ok: false, message: "Add a payer email before generating a payment link." };

  const { initializePayment } = await import("@/lib/payments");
  const base = (process.env.APP_BASE_URL ?? "http://localhost:3000").replace(/\/$/, "");
  const callbackUrl = `${base}/api/payments/callback?invoiceId=${encodeURIComponent(invoice.id)}&provider=${encodeURIComponent(provider)}`;
  const result = await initializePayment({
    provider,
    invoiceId: invoice.id,
    invoiceNumber: invoice.invoiceNumber,
    amountCents: invoice.netAmountCents,
    currency: invoice.currency || "USD",
    email: invoice.payerEmail,
    payerName: invoice.payerName,
    callbackUrl,
  });
  if (!result.ok) return { ok: false, message: result.message };

  await db.invoice.update({
    where: { id: invoice.id },
    data: { paymentReference: `${result.provider}:${result.reference}` },
  });
  revalidatePath("/cms/apc-billing");
  if (invoice.articleId) revalidatePath(`/cms/manuscripts/${invoice.articleId}`);
  return { ok: true, message: "Payment link created.", url: result.authorizationUrl };
}
export async function markApcInvoicePaidAction(
  invoiceId: string,
  _previousState: InvoiceActionState,
  formData: FormData,
): Promise<InvoiceActionState> {
  const session = await requireUserAdministrator();
  const parsed = invoicePaymentSchema.safeParse({
    paymentReference: String(formData.get("paymentReference") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the payment details." };
  }

  const invoice = await db.invoice.findUnique({
    where: { id: invoiceId },
    select: { id: true, articleId: true, status: true },
  });
  if (!invoice) return { ok: false, message: "This invoice no longer exists." };
  if (invoice.status === "WAIVED") return { ok: false, message: "A fully waived invoice cannot be marked paid." };
  if (invoice.status === "PAID") return { ok: false, message: "This invoice is already marked paid." };

  const updatedInvoice = await auditedMutation(
    async (transaction) => {
      const result = await transaction.invoice.updateMany({
        where: { id: invoice.id, status: "PENDING" },
        data: {
          status: "PAID",
          paidAt: new Date(),
          paymentReference: parsed.data.paymentReference,
          paidById: session.id,
        },
      });
      return result.count === 0
        ? null
        : transaction.invoice.findUnique({ where: { id: invoice.id } });
    },
    (paidInvoice) => paidInvoice === null ? [] : [{
      category: "Billing",
      action: "APC Payment Recorded",
      description: `Recorded payment for ${paidInvoice.invoiceNumber} (${paidInvoice.journalCode}), net $${(paidInvoice.netAmountCents / 100).toFixed(2)} USD.`,
      targetType: "Invoice",
      targetId: paidInvoice.id,
      actorId: session.id,
      actorName: session.name,
    }],
  );
  if (updatedInvoice === null) {
    return { ok: false, message: "Invoice status changed. Refresh and try again." };
  }

  revalidatePath("/cms/apc-billing");
  if (invoice.articleId) revalidatePath(`/cms/manuscripts/${invoice.articleId}`);
  revalidatePath("/cms/manuscripts");
  return { ok: true, message: "Payment recorded." };
}

// ----- Site content (publisher pages) -----
export type SiteContentActionState = {
  ok: boolean;
  message: string;
};

const siteContentValueSchema = z.object({
  key: z.string().trim().min(1).max(120),
  value: z.string().trim().max(20000).transform((value) => value || null),
});

const siteContentKeys = [
  "headerTitle","headerDescription","headerPublishWithUs","headerHelpContact","headerForAuthors","headerForEditors","headerContact","headerSearchLabel","headerAccount","headerSubmit",
  "homeHeroSlide1Eyebrow","homeHeroSlide1Title","homeHeroSlide1Subtitle","homeHeroSlide1Body","homeHeroSlide1PrimaryLabel","homeHeroSlide1PrimaryHref","homeHeroSlide1SecondaryLabel","homeHeroSlide1SecondaryHref","homeHeroSlide1PanelTitle","homeHeroSlide1Panel1Label","homeHeroSlide1Panel1Value","homeHeroSlide1Panel2Label","homeHeroSlide1Panel2Value","homeHeroSlide1Panel3Label","homeHeroSlide1Panel3Value",
  "homeHeroSlide2Eyebrow","homeHeroSlide2Title","homeHeroSlide2Subtitle","homeHeroSlide2Body","homeHeroSlide2PrimaryLabel","homeHeroSlide2PrimaryHref","homeHeroSlide2SecondaryLabel","homeHeroSlide2SecondaryHref","homeHeroSlide2PanelTitle","homeHeroSlide2Panel1Label","homeHeroSlide2Panel1Value","homeHeroSlide2Panel2Label","homeHeroSlide2Panel2Value","homeHeroSlide2Panel3Label","homeHeroSlide2Panel3Value",
  "homeHeroSlide3Eyebrow","homeHeroSlide3Title","homeHeroSlide3Subtitle","homeHeroSlide3Body","homeHeroSlide3PrimaryLabel","homeHeroSlide3PrimaryHref","homeHeroSlide3SecondaryLabel","homeHeroSlide3SecondaryHref","homeHeroSlide3PanelTitle","homeHeroSlide3Panel1Label","homeHeroSlide3Panel1Value","homeHeroSlide3Panel2Label","homeHeroSlide3Panel2Value","homeHeroSlide3Panel3Label","homeHeroSlide3Panel3Value",
  "homeMetricJournalsLabel","homeMetricArticlesLabel","homeMetricDecisionValue","homeMetricDecisionLabel","homeMetricComplianceValue","homeMetricComplianceLabel",
  "homeJournalsTitle","homeJournalsSubtitle","homeJournalsDirectory","homeArticlesTitle","homeArticlesSubtitle","homeArticlesSearch","homeArticlesEmpty",
  "homeAuthorCardTitle","homeAuthorCardBody","homeAuthorCardCta","homeEditorCardTitle","homeEditorCardBody","homeEditorCardCta",
  "homeHeroSearchPlaceholder","homeHeroSearchButton",
  "forAuthorsTitle","forAuthorsIntro","forAuthorsCta","forAuthorsWorkflowTitle","forAuthorsResourcesTitle","forAuthorsFaqTitle","forAuthorsFAQ1","forAuthorsFAQ2","forAuthorsFAQ3",
  "forEditorsTitle","forEditorsIntro","forEditorsWorkflowTitle","forEditorsResourcesTitle","forEditorsFaqTitle","forEditorsFAQ1","forEditorsFAQ2","forEditorsFAQ3",
  "contactTitle","contactIntro","contactDirectoryTitle","contactDirectoryIntro","contactFormTitle","contactFormIntro","contactFaqTitle","contactFAQ1","contactFAQ2","contactFAQ3",
  "policiesTitle","policiesIntro","policiesPrivacy","policiesTerms","policiesCOPE","policiesTermsLabel","policiesReuseTitle","policiesReuseBody","policiesJumpTo","policiesSectionsTitle","policiesQuestionsTitle","policiesQuestionsSubtitle","policiesQuestionsBody","policiesContactCta","policiesContentPending","policiesAccessibilityBody1","policiesAccessibilityBody2Prefix","policiesAccessibilityBody2Middle",
  "searchTitle","searchIntro","searchPlaceholder","searchAllJournals","searchButton","searchEmpty",
  "journalsDirectoryTitle","journalsDirectoryIntro","journalsCallsTitle","journalsCallsSubtitle","journalsCallsEmpty","journalsFilterAllSubjects","journalsFilterAllModels","journalsFilterAllFrequencies","journalsShowingLabel","journalsFiltersLabel","journalsResetLabel","journalsApplyFiltersLabel","journalsSubmitPaperLabel","journalsVisitJournalLabel","journalsPreviousLabel","journalsNextLabel","journalsSubjectArea","journalsAccessModel","journalsFrequency",
  "submitEyebrow","submitTitle","submitIntro","submitGuidelinesLabel","submitNoJournals","submitPeerReviewPolicy",
  "loginTitle","loginDescription","registerTitle","registerDescription",
  "authSignInTitle","authSignInIntro","authEmailLabel","authPasswordLabel","authForgotPasswordLabel","authSignInButton","authSigningInButton","authRegisterTitle","authRegisterIntro","authFullNameLabel","authOrcidLabel","authPasswordCreateLabel","authPasswordCreatePlaceholder","authConfirmPasswordLabel","authConfirmPasswordPlaceholder","authConsentPrefix","authTermsLabel","authPrivacyLabel","authCreateAccountButton","authHaveAccountLabel","authNeedAccountLabel","authStaffLabel","authOpenCmsLabel","authOrWithEmail","authRoleReader","authRoleAuthor","authRoleReviewer","authRoleEditor","authContinueOrcid","authContinueGoogle","authBrandLabel","authBackHomeLabel",
  "contactFormNameLabel","contactFormEmailLabel","contactFormRoleLabel","contactFormJournalLabel","contactFormSubjectLabel","contactFormMessageLabel","contactFormAttachmentLabel","contactFormConsentLabel","contactFormConsentLinkLabel","contactFormSubmitLabel","contactFormDirectEmailLabel","contactFormSuccessTitle","contactFormSuccessBody","contactFormSendAnotherLabel","contactFormRequired","contactFormReferenceLabel","contactFormGeneralOption","contactFormRoleOther",
  "contactGeneralTitle","contactGeneralEmail","contactGeneralPhone","contactGeneralHours","contactAuthorTitle","contactAuthorEmail","contactAuthorBody","contactEditorialTitle","contactEditorialEmail","contactEditorialBody","contactResponseTitle","contactResponseBody","contactOfficeTitle","contactOfficeAddress","contactOfficeMeta","contactJournalHomepageLabel",
  "footerCompany","footerLocation","footerSlogan","footerJournals","footerMoreJournals","footerGovernance","footerRights","footerIndexedIn","footerEthicsLabel","footerPrivacyLabel","footerTermsLabel","footerAccessibilityLabel",
  "cmsWorkspaceLabel","cmsWebsiteContentLabel","cmsAdministrationLabel","cmsOverviewLabel","cmsManuscriptsLabel","cmsPublishedArticlesLabel","cmsPublisherPagesLabel","cmsContactMessagesLabel","cmsJournalPagesLabel","cmsPeopleLabel","cmsFinanceLabel","cmsSystemLogLabel","cmsViewPublicPortalLabel","cmsSignOutLabel","cmsBrandTitle","cmsBrandSubtitle","cmsNavLabel","cmsContinueLabel","cmsAccessDeniedMessage","cmsMessagesEyebrow","cmsMessagesTitle","cmsMessagesIntro","cmsMessagesPublisherTab","cmsMessagesJournalsTab","cmsMessagesPublisherCount","cmsMessagesJournalCount","cmsMessagesFilterJournal","cmsMessagesAllJournals","cmsMessagesNoPublisher","cmsMessagesNoJournal","cmsDashboardEyebrow","cmsDashboardTitle","cmsDashboardIntro","cmsDashboardActiveLabel","cmsDashboardPublishedLabel","cmsDashboardJournalsLabel","cmsDashboardUsersLabel","cmsDashboardJournalsTitle","cmsDashboardRecentTitle","cmsDashboardNoSubmissions","cmsDashboardPendingBilling","cmsDashboardRecentSystem",
  "cmsSaveLabel","cmsSavingLabel","cmsSectionsLabel","cmsFieldsLabel","cmsLoadingContentLabel",
] as const;

const siteContentKeysSet = new Set<string>(siteContentKeys);

export async function updateSiteContentAction(
  _previousState: SiteContentActionState,
  formData: FormData,
): Promise<SiteContentActionState> {
  const session = await requireUserAdministrator();
  const parsed = siteContentValueSchema.safeParse({
    key: String(formData.get("key") ?? ""),
    value: String(formData.get("value") ?? ""),
  });
  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the content field." };
  }
  if (!siteContentKeysSet.has(parsed.data.key)) {
    return { ok: false, message: "This content key cannot be edited from the CMS." };
  }

  await auditedMutation(
    (transaction) =>
      transaction.siteContent.upsert({
        where: { key: parsed.data.key },
        create: { key: parsed.data.key, value: parsed.data.value },
        update: { value: parsed.data.value, updatedAt: new Date() },
      }),
    () => ({
      category: "Production",
      action: "Site Content Updated",
      description: `Updated site content key "${parsed.data.key}".`,
      targetType: "SiteContent",
      targetId: parsed.data.key,
      actorId: session.id,
      actorName: session.name,
    }),
  );

  updateTag("site-content");
  revalidatePath("/");
  revalidatePath("/for-authors");
  revalidatePath("/for-editors");
  revalidatePath("/policies");
  revalidatePath("/contact");
  revalidatePath("/cms/content");
  return { ok: true, message: "Content saved." };
}

// ----- Article update action -----
export type ArticleUpdateActionState = {
  ok: boolean;
  message: string;
};

const articleTypeOptions = ["RESEARCH", "REVIEW", "CASE_STUDY", "SHORT_COMMUNICATION", "EDITORIAL"] as const;

const updateArticleSchema = z.object({
  articleId: z.string().min(1, "Choose a manuscript."),
  title: z.string().trim().min(5, "Title must be at least 5 characters.").max(400),
  abstract: z.string().trim().min(20, "Abstract must be at least 20 characters.").max(20000),
  articleType: z.enum(articleTypeOptions),
  status: z.enum(["DRAFT", "SUBMITTED", "UNDER_REVIEW", "ACCEPTED", "READY_FOR_PRODUCTION", "PUBLISHED"]),
  doi: optionalText(200).refine((val) => !val || /^10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+$/.test(val), "Enter a valid DOI."),
  pages: optionalText(80),
  keywords: z.string().trim().max(500).transform(val => {
    if (!val) return null;
    const entries = val.split(",").map(s => s.trim()).filter(Boolean);
    if (entries.length > 20) throw new Error("Maximum 20 keywords allowed.");
    return JSON.stringify(entries.map(s => s.replace(/"/g, "")));
  }),
  publishedAt: optionalText(10).refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), "Enter a valid date YYYY-MM-DD"),
  pdfUrl: optionalImageUrl,
  pdfFileName: optionalText(200),
  authorsText: z.string().trim().max(2000).transform(val => {
    if (!val) return null;
    const lines = val.split("\n").map(l => l.trim()).filter(Boolean);
    const names = lines.map(l => {
      const m = l.match(/^(.+?)\s*\((.+?)\)$/);
      return m ? m[1].trim() : l;
    }).filter(Boolean);
    return JSON.stringify(names);
  }),
});




export async function uploadManuscriptFileAction(
  _previousState: ArticleUpdateActionState,
  formData: FormData,
): Promise<ArticleUpdateActionState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }
  const articleId = String(formData.get("articleId") ?? "");
  if (!articleId) return { ok: false, message: "Choose a manuscript." };
  const file = formData.get("manuscriptFile");
  if (!(file instanceof File) || file.size === 0) return { ok: false, message: "Choose a manuscript file (PDF, DOC, or DOCX)." };
  if (file.size > 20 * 1024 * 1024) return { ok: false, message: "The manuscript file must be 20 MB or smaller." };

  const { getManuscriptExtension, storeManuscriptFile } = await import("@/lib/manuscript-storage");
  const ext = getManuscriptExtension(file.name);
  if (!ext) return { ok: false, message: "Upload a PDF, DOC, or DOCX file." };
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (ext === ".pdf" && new TextDecoder().decode(bytes.subarray(0, 5)) !== "%PDF-") {
    return { ok: false, message: "The selected file does not have a valid PDF signature." };
  }
  if (ext === ".docx" && !(bytes[0] === 0x50 && bytes[1] === 0x4b)) {
    return { ok: false, message: "The selected file does not appear to be a valid DOCX document." };
  }

  const article = await db.article.findUnique({ where: { id: articleId }, select: { id: true, title: true, doi: true } });
  if (!article) return { ok: false, message: "This manuscript no longer exists." };

  await storeManuscriptFile(articleId, file.name, bytes);
  const safeFileName = file.name.replace(/[\\/\u0000-\u001f\u007f]/g, "_").slice(0, 180) || `manuscript${ext}`;
  await auditedMutation(
    (transaction) => transaction.article.update({
      where: { id: articleId },
      data: { pdfUrl: `/api/manuscripts/${articleId}/file`, pdfFileName: safeFileName, pdfSizeBytes: file.size },
    }),
    () => ({
      category: "Editorial",
      action: "Manuscript File Uploaded",
      description: `Uploaded manuscript file for "${article.title}".`,
      targetType: "Manuscript",
      targetId: articleId,
      doi: article.doi,
      actorId: session.id,
      actorName: session.name,
    }),
  );
  revalidatePath(`/cms/manuscripts/${articleId}`);
  revalidatePath("/cms/manuscripts");
  return { ok: true, message: "Manuscript file uploaded." };
}
export async function deleteArticleAction(
  _previousState: ArticleUpdateActionState,
  formData: FormData,
): Promise<ArticleUpdateActionState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }
  const id = String(formData.get("articleId") ?? "");
  if (!id) return { ok: false, message: "Choose a manuscript." };
  const article = await db.article.findUnique({ where: { id }, include: { journal: { select: { slug: true, id: true } } } });
  if (!article) return { ok: false, message: "This manuscript no longer exists." };

  const { removeManuscriptFile } = await import("@/lib/manuscript-storage");
  try { await removeManuscriptFile(id); } catch {}
  await auditedMutation(
    async (transaction) => {
      await transaction.reviewerAssignment.deleteMany({ where: { articleId: id } });
      await transaction.invoice.deleteMany({ where: { articleId: id } });
      await transaction.articleAuthor.deleteMany({ where: { articleId: id } });
      return transaction.article.delete({ where: { id } });
    },
    () => ({
      category: "Editorial",
      action: "Manuscript Deleted",
      description: `Deleted manuscript "${article.title}" (${article.id}).`,
      targetType: "Manuscript",
      targetId: article.id,
      actorId: session.id,
      actorName: session.name,
    }),
  );

  updateTag("articles");
  updateTag("issues");
  updateTag("journals");
  revalidatePath("/cms/manuscripts");
  revalidatePath(`/cms/journals/${article.journalId}`);
  revalidatePath("/cms");
  redirect("/cms/manuscripts");
}
export async function updateArticleAction(
  _previousState: ArticleUpdateActionState,
  formData: FormData,
): Promise<ArticleUpdateActionState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const parsed = updateArticleSchema.safeParse({
    articleId: String(formData.get("articleId") ?? ""),
    title: String(formData.get("title") ?? ""),
    abstract: String(formData.get("abstract") ?? ""),
    articleType: String(formData.get("articleType") ?? ""),
    status: String(formData.get("status") ?? ""),
    doi: String(formData.get("doi") ?? ""),
    pages: String(formData.get("pages") ?? ""),
    keywords: String(formData.get("keywords") ?? ""),
    publishedAt: String(formData.get("publishedAt") ?? ""),
    pdfUrl: String(formData.get("pdfUrl") ?? ""),
    pdfFileName: String(formData.get("pdfFileName") ?? ""),
    authorsText: String(formData.get("authorsText") ?? ""),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the article details." };
  }

  const dbArticle = await db.article.findUnique({
    where: { id: parsed.data.articleId },
    include: { journal: { select: { id: true, code: true, slug: true } }, issue: { select: { status: true, id: true } } },
  });
  if (!dbArticle) return { ok: false, message: "This manuscript no longer exists." };

  const newStatus = parsed.data.status;
  const oldStatus = dbArticle.status;

  // Guard: ACCEPTED requires zero open reviewer assignments
  if (newStatus === "ACCEPTED") {
    const openReviews = await db.reviewerAssignment.count({
      where: { articleId: dbArticle.id, status: { in: ["INVITED", "ACCEPTED"] } },
    });
    if (openReviews > 0) {
      return { ok: false, message: "Close all outstanding reviewer assignments before setting status to ACCEPTED." };
    }
  }

  // Guard: READY_FOR_PRODUCTION only from ACCEPTED
  if (newStatus === "READY_FOR_PRODUCTION" && oldStatus !== "ACCEPTED") {
    return { ok: false, message: "Can only transition from ACCEPTED to READY_FOR_PRODUCTION." };
  }

  // Guard: PUBLISHED requires title, abstract, and (if issue assigned) issue must be PUBLISHED
  if (newStatus === "PUBLISHED") {
    if (!parsed.data.title || !parsed.data.abstract) {
      return { ok: false, message: "Title and abstract are required to publish." };
    }
    if (dbArticle.issueId) {
      const issue = await db.issue.findUnique({ where: { id: dbArticle.issueId } });
      if (issue?.status !== "PUBLISHED") {
        return { ok: false, message: "The assigned issue must be PUBLISHED before the article can be published." };
      }
    }
  }

  // Build update data — only set fields that are not null (schema returns null for empty optionals)
  const updateData: Prisma.ArticleUpdateInput = {
    title: parsed.data.title,
    abstract: parsed.data.abstract,
    articleType: parsed.data.articleType,
    status: newStatus,
    doi: parsed.data.doi,
    pages: parsed.data.pages,
    keywords: parsed.data.keywords ?? "[]",
    pdfUrl: parsed.data.pdfUrl,
    pdfFileName: parsed.data.pdfFileName,
    publishedAt: parsed.data.publishedAt ? new Date(parsed.data.publishedAt + "T00:00:00.000Z") : (newStatus === "PUBLISHED" && !dbArticle.publishedAt ? new Date() : undefined),
  };

  // Authors: replace JSON string if authorsText was provided; otherwise keep existing
  if (parsed.data.authorsText !== null) {
    const lines = parsed.data.authorsText.split("\n").map(l => l.trim()).filter(Boolean);
    const names = lines.map(l => {
      const m = l.match(/^(.+?)\s*\((.+?)\)$/);
      return m ? m[1].trim() : l;
    }).filter(Boolean);
    updateData.authors = JSON.stringify(names);
  }

  // ---- Audit-event-aware transaction ----
  const updated = await auditedMutation(
    async (transaction) => transaction.article.update({ where: { id: dbArticle.id }, data: updateData }),
    () => {
      const ns = parsed.data.status;
      const cat: "Editorial" | "Production" | "Billing" = "Editorial";
      let act: string;
      if (ns === "PUBLISHED") act = `Article "${dbArticle.title}" published.`;
      else if (ns === "ACCEPTED") act = `Article "${dbArticle.title}" accepted.`;
      else if (ns === "READY_FOR_PRODUCTION") act = `Article "${dbArticle.title}" approved for production.`;
      else act = `Article "${dbArticle.title}" status updated to ${ns}.`;
      return {
        category: cat,
        action: act,
        description: act,
        targetType: "Manuscript",
        targetId: dbArticle.id,
        doi: dbArticle.doi,
        actorId: session.id,
        actorName: session.name,
      };
    },
  );
  if (!updated) return { ok: false, message: "The manuscript status changed. Refresh and try again." };

  updateTag("articles");
  updateTag("issues");
  updateTag("journals");
  // Revalidate caches/paths so UI reflects the update
  revalidatePath(`/cms/manuscripts/${dbArticle.id}`);
  revalidatePath("/cms/manuscripts");
  revalidatePath(`/cms/journals/${dbArticle.journalId}`);
  revalidatePath("/cms");
  revalidatePath("/cms/apc-billing");
  // Public paths so the updated article appears immediately on the portal
  revalidatePath(`/article/${dbArticle.id}`);
  revalidatePath(`/${dbArticle.journal.slug}`);
  revalidatePath(`/${dbArticle.journal.slug}/about`);
  revalidatePath(`/${dbArticle.journal.slug}/archives`);
  revalidatePath(`/${dbArticle.journal.slug}/current-issue`);
  revalidatePath(`/${dbArticle.journal.slug}/special-issues`);
  revalidatePath("/search");
  revalidatePath("/");

  if (oldStatus !== newStatus) {
    const author = dbArticle.correspondingAuthorId ? await db.user.findUnique({ where: { id: dbArticle.correspondingAuthorId }, select: { email: true, name: true } }) : null;
    if (author?.email) {
      const statusLabel = newStatus.replaceAll("_", " ").toLowerCase();
      try {
        await sendManuscriptStageEmail({
          recipientEmail: author.email,
          recipientName: author.name,
          subject: `Manuscript status update: ${statusLabel} - Kavora`,
          heading: "Manuscript status updated",
          message: `Your manuscript status is now "${statusLabel}".`,
          manuscriptTitle: parsed.data.title,
          journalName: dbArticle.journal.code,
          actionUrlPath: "/author",
          actionLabel: "View in author dashboard",
        });
      } catch (error) { console.error("Status update email failed", error); }
    }
  }

  return { ok: true, message: "Article updated successfully." };
}
