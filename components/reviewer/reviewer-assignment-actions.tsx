"use client";

import { useActionState } from "react";
import {
  respondToReviewerAssignmentAction,
  submitReviewerReportAction,
  type ReviewerActionState,
} from "@/app/actions/editorial";

const fieldClass = "mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 py-2 text-sm";

export function ReviewerInvitationResponse({ assignmentId }: { assignmentId: string }) {
  const action = respondToReviewerAssignmentAction.bind(null, assignmentId);
  const [state, formAction, pending] = useActionState<ReviewerActionState, FormData>(action, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="mt-6 space-y-3">
      <p className="text-sm text-[var(--color-on-surface-muted)]">Accept the invitation to open the review form, or decline if you cannot complete the review by the due date.</p>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <div className="flex flex-wrap gap-3">
        <button name="response" value="ACCEPTED" type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">Accept invitation</button>
        <button name="response" value="DECLINED" type="submit" disabled={pending} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold disabled:opacity-60">Decline</button>
      </div>
    </form>
  );
}

export function ReviewerReportForm({ assignmentId }: { assignmentId: string }) {
  const action = submitReviewerReportAction.bind(null, assignmentId);
  const [state, formAction, pending] = useActionState<ReviewerActionState, FormData>(action, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="mt-6 space-y-5">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Submit your review</h2>
        <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Your report is sent to the editorial team. Confidential comments are not shared with the author.</p>
      </div>
      <label className="block text-sm font-semibold">
        Recommendation
        <select name="recommendation" required defaultValue="" className={fieldClass}>
          <option value="" disabled>Choose a recommendation</option>
          <option value="ACCEPT">Accept</option>
          <option value="MINOR_REVISIONS">Minor revisions</option>
          <option value="MAJOR_REVISIONS">Major revisions</option>
          <option value="REJECT">Reject</option>
          <option value="OUT_OF_SCOPE">Out of scope</option>
        </select>
      </label>
      <label className="block text-sm font-semibold">
        Comments for the author
        <textarea name="commentsToAuthor" required minLength={20} maxLength={10000} rows={7} className={fieldClass} />
      </label>
      <label className="block text-sm font-semibold">
        Confidential comments to the editor (optional)
        <textarea name="confidentialComments" maxLength={10000} rows={5} className={fieldClass} />
      </label>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <button type="submit" disabled={pending || state.ok} className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
        {pending ? "Submitting..." : state.ok ? "Review submitted" : "Submit review"}
      </button>
    </form>
  );
}
