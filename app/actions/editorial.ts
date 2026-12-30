"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { auditedMutation } from "@/lib/audit";
import { EmailConfigurationError, sendManuscriptStageEmail, sendReviewerInvitationEmail } from "@/lib/email";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

export type EditorialActionState = {
  ok: boolean;
  message: string;
};

export type ReviewerActionState = EditorialActionState & {
  assignmentId?: string;
};

const boardRoles = [
  "MANAGING_EDITOR",
  "ASSOCIATE_EDITOR",
  "EDITORIAL_BOARD",
  "ADVISORY_BOARD",
  "GUEST_EDITOR",
  "REVIEWER",
] as const;

const optionalText = (maxLength: number) =>
  z.string().trim().max(maxLength).transform((value) => value || null);

const boardMemberSchema = z.object({
  name: z.string().trim().min(2, "Enter the member's name.").max(160),
  email: z.string().trim().max(254).email("Enter a valid email address.").or(z.literal("")).transform((value) => value || null),
  role: z.enum(boardRoles),
  userId: z.string().trim().transform((value) => value || null),
  institution: optionalText(200),
  orcid: optionalText(40),
  biography: optionalText(4000),
  isPublic: z.boolean(),
  isActive: z.boolean(),
});

const assignReviewerSchema = z.object({
  reviewerMemberId: z.string().trim().min(1, "Choose a reviewer."),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a due date.").refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) &&
      date.toISOString().slice(0, 10) === value &&
      value >= new Date().toISOString().slice(0, 10);
  }, "Choose a valid due date that is today or later."),
});

const assignmentStatusSchema = z.enum(["INVITED", "ACCEPTED", "DECLINED", "COMPLETED", "CANCELLED"]);
const recommendationSchema = z.enum(["ACCEPT", "MINOR_REVISIONS", "MAJOR_REVISIONS", "REJECT", "OUT_OF_SCOPE"]);

const staffReviewSchema = z.object({
  status: assignmentStatusSchema,
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a valid review due date.").refine((value) => {
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  }, "Choose a valid review due date."),
  recommendation: z.union([recommendationSchema, z.literal("")]).transform((value) => value || null),
  commentsToAuthor: optionalText(10000),
  confidentialComments: optionalText(10000),
}).superRefine((value, context) => {
  if (value.status === "COMPLETED" && !value.recommendation) {
    context.addIssue({ code: "custom", path: ["recommendation"], message: "Select a recommendation before completing the review." });
  }
  if (value.status === "COMPLETED" && !value.commentsToAuthor && !value.confidentialComments) {
    context.addIssue({ code: "custom", path: ["commentsToAuthor"], message: "Add review comments before completing the review." });
  }
});

const reviewerResponseSchema = z.object({
  response: z.enum(["ACCEPTED", "DECLINED"]),
});

const reviewerSubmissionSchema = z.object({
  recommendation: recommendationSchema,
  commentsToAuthor: z.string().trim().min(20, "Provide at least 20 characters of feedback for the author.").max(10000),
  confidentialComments: optionalText(10000),
});

async function requireBoardAdministrator() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");
  return session;
}

async function requireEditorialStaff() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }
  return session;
}

async function validateLinkedAccount(userId: string | null, role: (typeof boardRoles)[number]) {
  if (!userId) return true;
  const user = await db.user.findUnique({ where: { id: userId }, select: { role: true } });
  if (!user) return false;
  return role === "REVIEWER"
    ? user.role === "REVIEWER"
    : user.role === "EDITOR" || user.role === "ADMIN" || user.role === "SUPER_ADMIN";
}

function isUniqueConflict(error: unknown) {
  return error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002";
}

function revalidateJournalEditorial(journalId: string) {
  updateTag("journals");
  revalidatePath(`/cms/journals/${journalId}`);
  revalidatePath("/cms/journals");
  revalidatePath("/cms/manuscripts");
}

async function recordInvitationEmailStatus(
  assignment: {
    id: string;
    article: { id: string; title: string; doi: string | null };
    reviewer: { name: string };
  },
  status: "SENT" | "FAILED",
  session: NonNullable<Awaited<ReturnType<typeof getSession>>>,
) {
  await auditedMutation(
    (transaction) => transaction.reviewerAssignment.update({
      where: { id: assignment.id },
      data: {
        invitationEmailStatus: status,
        ...(status === "SENT" ? { invitationEmailSentAt: new Date() } : {}),
      },
    }),
    () => ({
      category: "Editorial",
      action: status === "SENT" ? "Reviewer Invitation Emailed" : "Reviewer Invitation Email Failed",
      description: `${status === "SENT" ? "Sent" : "Could not send"} the review invitation to ${assignment.reviewer.name} for "${assignment.article.title}".`,
      targetType: "Review Assignment",
      targetId: assignment.id,
      doi: assignment.article.doi,
      actorId: session.id,
      actorName: session.name,
    }),
  );
}

function getEmailErrorCode(error: unknown) {
  if (error instanceof EmailConfigurationError) return "CONFIGURATION";
  if (typeof error === "object" && error !== null && "code" in error && typeof error.code === "string") {
    return error.code;
  }
  return "DELIVERY";
}

async function deliverReviewerInvitation(
  assignmentId: string,
  session: NonNullable<Awaited<ReturnType<typeof getSession>>>,
): Promise<ReviewerActionState> {
  const assignment = await db.reviewerAssignment.findUnique({
    where: { id: assignmentId },
    include: {
      article: {
        select: {
          id: true,
          title: true,
          doi: true,
          journal: { select: { name: true } },
        },
      },
      reviewer: {
        select: {
          name: true,
          email: true,
          user: { select: { email: true, role: true } },
        },
      },
    },
  });
  if (!assignment) return { ok: false, message: "This reviewer assignment no longer exists." };
  if (assignment.status !== "INVITED") {
    return { ok: false, message: "Invitation emails can only be sent while the assignment is awaiting a response." };
  }
  if (assignment.reviewerUserId && assignment.reviewer.user?.role !== "REVIEWER") {
    return { ok: false, message: "This reviewer account no longer has reviewer access." };
  }

  const recipientEmail = assignment.reviewer.user?.email ?? assignment.reviewer.email;
  if (!recipientEmail) {
    await recordInvitationEmailStatus(assignment, "FAILED", session);
    return { ok: false, message: "The assignment is saved, but this reviewer has no email address. Add one to the journal reviewer profile and retry." };
  }

  try {
    await sendReviewerInvitationEmail({
      recipientEmail,
      reviewerName: assignment.reviewer.name,
      journalName: assignment.article.journal.name,
      manuscriptTitle: assignment.article.title,
      dueDate: assignment.dueAt.toISOString().slice(0, 10),
      hasReviewerAccount: Boolean(assignment.reviewerUserId),
    });
  } catch (error) {
    const errorCode = getEmailErrorCode(error);
    console.error("Reviewer invitation email delivery failed", { assignmentId, errorCode });
    await recordInvitationEmailStatus(assignment, "FAILED", session);
    const message = error instanceof EmailConfigurationError
      ? error.message
      : `SMTP could not deliver the invitation (${errorCode}). Check the server mail settings and retry.`;
    return { ok: false, message };
  }

  await recordInvitationEmailStatus(assignment, "SENT", session);
  return { ok: true, message: "Reviewer invitation email sent." };
}

export async function createJournalBoardMemberAction(
  journalId: string,
  _previousState: EditorialActionState,
  formData: FormData,
): Promise<EditorialActionState> {
  const session = await requireBoardAdministrator();
  const parsed = boardMemberSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
    userId: String(formData.get("userId") ?? ""),
    institution: String(formData.get("institution") ?? ""),
    orcid: String(formData.get("orcid") ?? ""),
    biography: String(formData.get("biography") ?? ""),
    isPublic: formData.get("isPublic") === "on",
    isActive: true,
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the board member details." };
  if (!(await validateLinkedAccount(parsed.data.userId, parsed.data.role))) {
    return {
      ok: false,
      message: parsed.data.role === "REVIEWER"
        ? "Link a reviewer-role account, or leave the account unlinked for staff-managed reviews."
        : "Editorial board accounts must have an editor or administrator role.",
    };
  }
  if (!(await db.journal.findUnique({ where: { id: journalId }, select: { id: true } }))) {
    return { ok: false, message: "This journal no longer exists." };
  }

  try {
    await auditedMutation(
      (transaction) => transaction.journalBoardMember.create({
        data: { ...parsed.data, journalId, sortOrder: 0 },
      }),
      (member) => ({
        category: "Editorial",
        action: member.role === "REVIEWER" ? "Reviewer Added to Journal Pool" : "Editorial Board Member Added",
        description: `Added ${member.name} as ${member.role.replaceAll("_", " ").toLowerCase()}.`,
        targetType: "Journal Board Member",
        targetId: member.id,
        actorId: session.id,
        actorName: session.name,
      }),
    );
  } catch (error) {
    if (isUniqueConflict(error)) return { ok: false, message: "That account is already linked to this journal." };
    throw error;
  }

  revalidateJournalEditorial(journalId);
  return { ok: true, message: "Journal board member added." };
}

export async function updateJournalBoardMemberAction(
  memberId: string,
  _previousState: EditorialActionState,
  formData: FormData,
): Promise<EditorialActionState> {
  const session = await requireBoardAdministrator();
  const parsed = boardMemberSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? ""),
    role: String(formData.get("role") ?? ""),
    userId: String(formData.get("userId") ?? ""),
    institution: String(formData.get("institution") ?? ""),
    orcid: String(formData.get("orcid") ?? ""),
    biography: String(formData.get("biography") ?? ""),
    isPublic: formData.get("isPublic") === "on",
    isActive: formData.get("isActive") === "on",
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the board member details." };
  if (!(await validateLinkedAccount(parsed.data.userId, parsed.data.role))) {
    return {
      ok: false,
      message: parsed.data.role === "REVIEWER"
        ? "Link a reviewer-role account, or leave the account unlinked for staff-managed reviews."
        : "Editorial board accounts must have an editor or administrator role.",
    };
  }

  try {
    const member = await auditedMutation(
      async (transaction) => {
        const previousMember = await transaction.journalBoardMember.findUniqueOrThrow({ where: { id: memberId } });
        const updatedMember = await transaction.journalBoardMember.update({
          where: { id: memberId },
          data: parsed.data,
        });
        return { previousMember, updatedMember };
      },
      ({ previousMember, updatedMember }) => ({
        category: "Editorial",
        action: "Editorial Board Member Updated",
        description: `Updated ${updatedMember.name} (${previousMember.role} → ${updatedMember.role}).`,
        targetType: "Journal Board Member",
        targetId: updatedMember.id,
        actorId: session.id,
        actorName: session.name,
      }),
    );
    revalidateJournalEditorial(member.updatedMember.journalId);
  } catch (error) {
    if (isUniqueConflict(error)) return { ok: false, message: "That account is already linked to this journal." };
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return { ok: false, message: "This board member no longer exists." };
    }
    throw error;
  }

  return { ok: true, message: "Board member details saved." };
}

export async function removeJournalBoardMemberAction(
  memberId: string,
  _previousState: EditorialActionState,
  _formData: FormData,
): Promise<EditorialActionState> {
  void _previousState;
  void _formData;
  const session = await requireBoardAdministrator();

  const result = await auditedMutation(
    async (transaction) => {
      const member = await transaction.journalBoardMember.findUniqueOrThrow({
        where: { id: memberId },
        include: { _count: { select: { reviewerAssignments: true } } },
      });
      if (member._count.reviewerAssignments > 0) {
        const updatedMember = await transaction.journalBoardMember.update({
          where: { id: member.id },
          data: { isActive: false, isPublic: false },
        });
        return { member: updatedMember, archived: true };
      }
      const deletedMember = await transaction.journalBoardMember.delete({ where: { id: member.id } });
      return { member: deletedMember, archived: false };
    },
    ({ member, archived }) => ({
      category: "Editorial",
      action: archived ? "Editorial Board Member Archived" : "Editorial Board Member Removed",
      description: `${archived ? "Archived" : "Removed"} ${member.name} (${member.role}).`,
      targetType: "Journal Board Member",
      targetId: member.id,
      actorId: session.id,
      actorName: session.name,
    }),
  );

  revalidateJournalEditorial(result.member.journalId);
  return {
    ok: true,
    message: result.archived
      ? "Member archived to preserve reviewer assignment history."
      : "Member removed from this journal.",
  };
}

export async function createReviewerAssignmentAction(
  articleId: string,
  _previousState: ReviewerActionState,
  formData: FormData,
): Promise<ReviewerActionState> {
  const session = await requireEditorialStaff();
  const parsed = assignReviewerSchema.safeParse({
    reviewerMemberId: String(formData.get("reviewerMemberId") ?? ""),
    dueDate: String(formData.get("dueDate") ?? ""),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the assignment details." };

  const [article, reviewer] = await Promise.all([
    db.article.findUnique({
      where: { id: articleId },
      select: { id: true, title: true, doi: true, journalId: true, status: true },
    }),
    db.journalBoardMember.findUnique({
      where: { id: parsed.data.reviewerMemberId },
      select: { id: true, name: true, journalId: true, role: true, isActive: true, userId: true, user: { select: { role: true } } },
    }),
  ]);
  if (!article) return { ok: false, message: "This manuscript no longer exists." };
  if (article.status !== "SUBMITTED" && article.status !== "UNDER_REVIEW") {
    return { ok: false, message: "Reviewers can only be assigned to submitted or under-review manuscripts." };
  }
  if (
    !reviewer ||
    reviewer.journalId !== article.journalId ||
    reviewer.role !== "REVIEWER" ||
    !reviewer.isActive
  ) {
    return { ok: false, message: "Choose an active reviewer from this manuscript's journal." };
  }
  if (reviewer.userId && reviewer.user?.role !== "REVIEWER") {
    return { ok: false, message: "This reviewer's account no longer has reviewer access." };
  }

  let assignment: { id: string };
  try {
    assignment = await auditedMutation(
      async (transaction) => {
        const createdAssignment = await transaction.reviewerAssignment.create({
          data: {
            articleId: article.id,
            reviewerMemberId: reviewer.id,
            reviewerUserId: reviewer.userId,
            assignedById: session.id,
            dueAt: new Date(`${parsed.data.dueDate}T23:59:59.999Z`),
          },
        });
        if (article.status === "SUBMITTED") {
          await transaction.article.update({ where: { id: article.id }, data: { status: "UNDER_REVIEW" } });
        }
        return createdAssignment;
      },
      (createdAssignment) => ({
        category: "Editorial",
        action: "Reviewer Assigned",
        description: `Assigned ${reviewer.name} to review "${article.title}" (due ${parsed.data.dueDate}).`,
        targetType: "Review Assignment",
        targetId: createdAssignment.id,
        doi: article.doi,
        actorId: session.id,
        actorName: session.name,
      }),
    );
  } catch (error) {
    if (isUniqueConflict(error)) return { ok: false, message: "This reviewer is already assigned to the manuscript." };
    throw error;
  }

  const delivery = await deliverReviewerInvitation(assignment.id, session);
  revalidatePath(`/cms/manuscripts/${articleId}`);
  revalidatePath("/cms/manuscripts");
  revalidatePath("/reviewer");
  return {
    ...delivery,
    assignmentId: assignment.id,
    message: delivery.ok
      ? "Reviewer assigned and invitation emailed."
      : `Reviewer assigned, but the invitation email was not sent. ${delivery.message}`,
  };
}

export async function sendReviewerInvitationAction(
  assignmentId: string,
  _previousState: ReviewerActionState,
  _formData: FormData,
): Promise<ReviewerActionState> {
  void _previousState;
  void _formData;
  const session = await requireEditorialStaff();
  const result = await deliverReviewerInvitation(assignmentId, session);
  revalidatePath("/cms/manuscripts");
  revalidatePath("/reviewer");
  const assignment = await db.reviewerAssignment.findUnique({
    where: { id: assignmentId },
    select: { articleId: true },
  });
  if (assignment) revalidatePath(`/cms/manuscripts/${assignment.articleId}`);
  return result;
}

export async function updateReviewerAssignmentAction(
  assignmentId: string,
  _previousState: ReviewerActionState,
  formData: FormData,
): Promise<ReviewerActionState> {
  const session = await requireEditorialStaff();
  const parsed = staffReviewSchema.safeParse({
    status: String(formData.get("status") ?? ""),
    dueDate: String(formData.get("dueDate") ?? ""),
    recommendation: String(formData.get("recommendation") ?? ""),
    commentsToAuthor: String(formData.get("commentsToAuthor") ?? ""),
    confidentialComments: String(formData.get("confidentialComments") ?? ""),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the review report." };

  const assignment = await db.reviewerAssignment.findUnique({
    where: { id: assignmentId },
    include: {
      article: { select: { id: true, title: true, doi: true, journalId: true } },
      reviewer: { select: { name: true } },
    },
  });
  if (!assignment) return { ok: false, message: "This reviewer assignment no longer exists." };

  await auditedMutation(
    async (transaction) => {
      const previousAssignment = await transaction.reviewerAssignment.findUniqueOrThrow({ where: { id: assignment.id } });
      const updatedAssignment = await transaction.reviewerAssignment.update({
        where: { id: assignment.id },
        data: {
          status: parsed.data.status,
          dueAt: new Date(`${parsed.data.dueDate}T23:59:59.999Z`),
          recommendation: parsed.data.recommendation,
          commentsToAuthor: parsed.data.commentsToAuthor,
          confidentialComments: parsed.data.confidentialComments,
          respondedAt: parsed.data.status === "ACCEPTED" || parsed.data.status === "DECLINED" ? new Date() : previousAssignment.respondedAt,
          submittedAt: parsed.data.status === "COMPLETED" ? new Date() : previousAssignment.submittedAt,
        },
      });
      return { updatedAssignment, previousDueAt: previousAssignment.dueAt };
    },
    ({ updatedAssignment, previousDueAt }) => ({
      category: "Editorial",
      action: updatedAssignment.status === "COMPLETED" ? "Review Recorded by Editorial Staff" : "Reviewer Assignment Updated",
      description: `Updated ${assignment.reviewer.name}'s review for "${assignment.article.title}" to ${updatedAssignment.status}; due ${previousDueAt.toISOString().slice(0, 10)} → ${parsed.data.dueDate}.`,
      targetType: "Review Assignment",
      targetId: updatedAssignment.id,
      doi: assignment.article.doi,
      actorId: session.id,
      actorName: session.name,
    }),
  );

  revalidatePath(`/cms/manuscripts/${assignment.article.id}`);
  revalidatePath("/reviewer");
  revalidatePath(`/reviewer/reviews/${assignment.id}`);
  return { ok: true, message: "Reviewer assignment updated." };
}

export async function respondToReviewerAssignmentAction(
  assignmentId: string,
  _previousState: ReviewerActionState,
  formData: FormData,
): Promise<ReviewerActionState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "REVIEWER") redirect("/reviewer");

  const parsed = reviewerResponseSchema.safeParse({ response: String(formData.get("response") ?? "") });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Choose whether to accept the review." };

  const assignment = await db.reviewerAssignment.findFirst({
    where: { id: assignmentId, reviewerUserId: session.id, status: "INVITED" },
    include: { article: { select: { id: true, title: true, doi: true } } },
  });
  if (!assignment) return { ok: false, message: "This invitation is no longer available." };

  const responseResult = await auditedMutation(
    (transaction) => transaction.reviewerAssignment.updateMany({
      where: { id: assignment.id, reviewerUserId: session.id, status: "INVITED" },
      data: { status: parsed.data.response, respondedAt: new Date() },
    }),
    (result) => result.count === 0 ? [] : [{
      category: "Editorial",
      action: parsed.data.response === "ACCEPTED" ? "Reviewer Accepted Assignment" : "Reviewer Declined Assignment",
      description: `${session.name} ${parsed.data.response.toLowerCase()} the review invitation for "${assignment.article.title}".`,
      targetType: "Review Assignment",
      targetId: assignment.id,
      doi: assignment.article.doi,
      actorId: session.id,
      actorName: session.name,
    }],
  );
  if (responseResult.count === 0) return { ok: false, message: "This invitation was updated before your response was saved." };

  revalidatePath("/reviewer");
  revalidatePath(`/reviewer/reviews/${assignment.id}`);
  revalidatePath(`/cms/manuscripts/${assignment.article.id}`);
  if (assignment.article && session.email) {
    try {
      await sendManuscriptStageEmail({
        recipientEmail: session.email,
        recipientName: session.name,
        subject: `Review invitation ${parsed.data.response.toLowerCase()} - Kavora`,
        heading: "Review response recorded",
        message: `You ${parsed.data.response.toLowerCase()} the review invitation for this manuscript.`,
        manuscriptTitle: assignment.article.title,
        actionUrlPath: "/reviewer",
        actionLabel: "Open reviewer dashboard",
      });
    } catch (error) { console.error("Reviewer response email failed", error); }
  }
  return { ok: true, message: parsed.data.response === "ACCEPTED" ? "Review invitation accepted." : "Review invitation declined." };
}

export async function submitReviewerReportAction(
  assignmentId: string,
  _previousState: ReviewerActionState,
  formData: FormData,
): Promise<ReviewerActionState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "REVIEWER") redirect("/reviewer");

  const parsed = reviewerSubmissionSchema.safeParse({
    recommendation: String(formData.get("recommendation") ?? ""),
    commentsToAuthor: String(formData.get("commentsToAuthor") ?? ""),
    confidentialComments: String(formData.get("confidentialComments") ?? ""),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Complete the review report." };

  const assignment = await db.reviewerAssignment.findFirst({
    where: { id: assignmentId, reviewerUserId: session.id, status: "ACCEPTED" },
    include: { article: { select: { id: true, title: true, doi: true } } },
  });
  if (!assignment) return { ok: false, message: "Only an accepted, open review can be submitted." };

  const submissionResult = await auditedMutation(
    async (transaction) => {
      const updated = await transaction.reviewerAssignment.updateMany({
        where: { id: assignment.id, reviewerUserId: session.id, status: "ACCEPTED" },
        data: {
          status: "COMPLETED",
          recommendation: parsed.data.recommendation,
          commentsToAuthor: parsed.data.commentsToAuthor,
          confidentialComments: parsed.data.confidentialComments,
          submittedAt: new Date(),
        },
      });
      return { updated, assignment };
    },
    ({ updated, assignment: submittedAssignment }) => updated.count === 0 ? [] : [{
      category: "Editorial",
      action: "Reviewer Submitted Report",
      description: `Review submitted for "${submittedAssignment.article.title}" with recommendation ${parsed.data.recommendation}.`,
      targetType: "Review Assignment",
      targetId: submittedAssignment.id,
      doi: submittedAssignment.article.doi,
      actorId: session.id,
      actorName: session.name,
    }],
  );
  if (submissionResult.updated.count === 0) {
    return { ok: false, message: "This review was updated before your report was submitted. Refresh the assignment and try again." };
  }

  revalidatePath("/reviewer");
  revalidatePath(`/reviewer/reviews/${assignment.id}`);
  revalidatePath(`/cms/manuscripts/${assignment.article.id}`);

  const author = await db.article.findUnique({
    where: { id: assignment.article.id },
    select: { title: true, journal: { select: { code: true } }, correspondingAuthor: { select: { email: true, name: true } } },
  });
  const authorEmail = author?.correspondingAuthor?.email;
  if (authorEmail) {
    try {
      await sendManuscriptStageEmail({
        recipientEmail: authorEmail,
        recipientName: author.correspondingAuthor?.name ?? "Author",
        subject: "Review update on your manuscript - Kavora",
        heading: "Review received",
        message: "A reviewer report was submitted for your manuscript. The editorial office will review it and update your manuscript status.",
        manuscriptTitle: author.title,
        journalName: author.journal.code,
        actionUrlPath: "/author",
        actionLabel: "View in author dashboard",
      });
    } catch (error) { console.error("Review-submitted author email failed", error); }
  }

  return { ok: true, message: "Review report submitted to the editorial team." };
}
