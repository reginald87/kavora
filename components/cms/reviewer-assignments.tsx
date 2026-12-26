"use client";

import { useActionState } from "react";
import {
  createReviewerAssignmentAction,
  sendReviewerInvitationAction,
  updateReviewerAssignmentAction,
  type ReviewerActionState,
} from "@/app/actions/editorial";

type ReviewerOption = {
  id: string;
  name: string;
  userId: string | null;
};

type ReviewerAssignment = {
  id: string;
  status: string;
  dueAt: string;
  submittedAt: string | null;
  invitationEmailStatus: string;
  invitationEmailSentAt: string | null;
  recommendation: string | null;
  commentsToAuthor: string | null;
  confidentialComments: string | null;
  reviewerUserId: string | null;
  reviewer: { name: string; email: string | null };
};

const fieldClass = "mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 py-2 text-sm";

function AssignReviewerForm({
  articleId,
  reviewers,
}: {
  articleId: string;
  reviewers: ReviewerOption[];
}) {
  const [state, formAction, pending] = useActionState<ReviewerActionState, FormData>(createReviewerAssignmentAction.bind(null, articleId), {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="grid gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] p-4 sm:grid-cols-[1fr_auto_auto] sm:items-end">
      <label className="text-sm font-semibold">
        Reviewer
        <select name="reviewerMemberId" required defaultValue="" className={fieldClass}>
          <option value="" disabled>Choose a reviewer</option>
          {reviewers.map((reviewer) => <option key={reviewer.id} value={reviewer.id}>{reviewer.name}{reviewer.userId ? " · Portal account" : " · Staff-managed"}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">
        Due date
        <input name="dueDate" type="date" required className={fieldClass} />
      </label>
      <button type="submit" disabled={pending || reviewers.length === 0 || Boolean(state.assignmentId)} className="h-10 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
        {pending ? "Assigning..." : state.assignmentId ? "Reviewer assigned" : "Assign and email reviewer"}
      </button>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm sm:col-span-3 ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      {reviewers.length === 0 && <p className="text-xs text-[var(--color-on-surface-muted)] sm:col-span-3">Add an active reviewer to this journal’s reviewer pool before assigning this manuscript.</p>}
    </form>
  );
}

function ManageReviewerAssignment({ assignment }: { assignment: ReviewerAssignment }) {
  const [state, formAction, pending] = useActionState<ReviewerActionState, FormData>(updateReviewerAssignmentAction.bind(null, assignment.id), {
    ok: false,
    message: "",
  });
  const [emailState, emailFormAction, emailPending] = useActionState<ReviewerActionState, FormData>(
    sendReviewerInvitationAction.bind(null, assignment.id),
    { ok: false, message: "" },
  );

  return (
    <article className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold">{assignment.reviewer.name}</h3>
          <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">
            {assignment.reviewer.email ?? "No email recorded"} · {assignment.reviewerUserId ? "Reviewer portal" : "Staff-managed"}
          </p>
          <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">
            Invitation email: {assignment.invitationEmailStatus.replaceAll("_", " ").toLowerCase()}
            {assignment.invitationEmailSentAt && ` · Last sent ${assignment.invitationEmailSentAt.slice(0, 10)}`}
          </p>
          {assignment.submittedAt && <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Report submitted {assignment.submittedAt.slice(0, 10)}</p>}
        </div>
        <span className="rounded-sm bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">
          {assignment.status.replaceAll("_", " ")} · Due {assignment.dueAt.slice(0, 10)}
        </span>
      </div>
      {assignment.status === "INVITED" && (
        <form action={emailFormAction} className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            {emailState.message && <p role={emailState.ok ? "status" : "alert"} className={`text-xs ${emailState.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{emailState.message}</p>}
            {!assignment.reviewer.email && <p className="text-xs text-[var(--color-on-surface-muted)]">Add an email address to this reviewer profile before sending.</p>}
          </div>
          <button type="submit" disabled={emailPending || !assignment.reviewer.email} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] disabled:opacity-60">
            {emailPending ? "Sending..." : assignment.invitationEmailStatus === "SENT" ? "Resend invitation" : assignment.invitationEmailStatus === "FAILED" ? "Retry invitation" : "Send invitation"}
          </button>
        </form>
      )}
      <form action={formAction} className="mt-4 grid gap-3 sm:grid-cols-2">
        <label className="text-sm font-semibold">
          Status
          <select name="status" defaultValue={assignment.status} className={fieldClass}>
            <option value="INVITED">Invited</option>
            <option value="ACCEPTED">Accepted</option>
            <option value="DECLINED">Declined</option>
            <option value="COMPLETED">Completed</option>
            <option value="CANCELLED">Cancelled</option>
          </select>
        </label>
        <label className="text-sm font-semibold">
          Due date
          <input name="dueDate" type="date" required defaultValue={assignment.dueAt.slice(0, 10)} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold">
          Recommendation
          <select name="recommendation" defaultValue={assignment.recommendation ?? ""} className={fieldClass}>
            <option value="">Not recorded</option>
            <option value="ACCEPT">Accept</option>
            <option value="MINOR_REVISIONS">Minor revisions</option>
            <option value="MAJOR_REVISIONS">Major revisions</option>
            <option value="REJECT">Reject</option>
            <option value="OUT_OF_SCOPE">Out of scope</option>
          </select>
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          Comments to author
          <textarea name="commentsToAuthor" maxLength={10000} rows={4} defaultValue={assignment.commentsToAuthor ?? ""} className={fieldClass} />
        </label>
        <label className="text-sm font-semibold sm:col-span-2">
          Confidential comments to editor
          <textarea name="confidentialComments" maxLength={10000} rows={3} defaultValue={assignment.confidentialComments ?? ""} className={fieldClass} />
        </label>
        {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm sm:col-span-2 ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
        <div className="flex justify-end sm:col-span-2">
          <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] disabled:opacity-60">
            {pending ? "Saving..." : "Save review status"}
          </button>
        </div>
      </form>
    </article>
  );
}

export function ReviewerAssignments({
  articleId,
  reviewers,
  assignments,
}: {
  articleId: string;
  reviewers: ReviewerOption[];
  assignments: ReviewerAssignment[];
}) {
  const completedCount = assignments.filter((assignment) => assignment.status === "COMPLETED").length;

  return (
    <section className="mt-7 space-y-4 border-t border-[var(--color-outline-variant)] pt-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Peer-review reports &amp; assignments</h2>
          <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Review reports are visible to editorial staff. Assignments email reviewers automatically; failed emails can be retried below.</p>
        </div>
        <span className="font-mono text-xs font-semibold text-[var(--color-on-surface-muted)]">{completedCount} / {assignments.length} completed</span>
      </div>
      <AssignReviewerForm articleId={articleId} reviewers={reviewers} />
      {assignments.map((assignment) => <ManageReviewerAssignment key={assignment.id} assignment={assignment} />)}
      {assignments.length === 0 && <p className="text-sm text-[var(--color-on-surface-muted)]">No reviewers have been assigned.</p>}
    </section>
  );
}
