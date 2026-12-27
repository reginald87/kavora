"use client";

import { useActionState } from "react";
import {
  respondToReviewerAssignmentAction,
  submitReviewerReportAction,
  type ReviewerActionState,
} from "@/app/actions/editorial";

const fieldClass = "mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 py-2 text-sm";

export function ReviewerInvitationResponse({ assignmentId, labels }: { assignmentId: string; labels: { intro:string; accept:string; decline:string } }) {
  const action = respondToReviewerAssignmentAction.bind(null, assignmentId);
  const [state, formAction, pending] = useActionState<ReviewerActionState, FormData>(action, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="mt-6 space-y-3">
      <p className="text-sm text-[var(--color-on-surface-muted)]">{labels.intro}</p>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <div className="flex flex-wrap gap-3">
        <button name="response" value="ACCEPTED" type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">{labels.accept}</button>
        <button name="response" value="DECLINED" type="submit" disabled={pending} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold disabled:opacity-60">{labels.decline}</button>
      </div>
    </form>
  );
}

export function ReviewerReportForm({ assignmentId, labels }: { assignmentId: string; labels: { title:string; intro:string; recommendation:string; chooseRecommendation:string; accept:string; minor:string; major:string; reject:string; outOfScope:string; commentsAuthor:string; confidential:string; submit:string; submitting:string; submitted:string } }) {
  const action = submitReviewerReportAction.bind(null, assignmentId);
  const [state, formAction, pending] = useActionState<ReviewerActionState, FormData>(action, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="mt-6 space-y-5">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{labels.title}</h2>
        <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{labels.intro}</p>
      </div>
      <label className="block text-sm font-semibold">
        Recommendation
        <select name="recommendation" required defaultValue="" className={fieldClass}>
          <option value="" disabled>{labels.chooseRecommendation}</option>
          <option value="ACCEPT">{labels.accept}</option>
          <option value="MINOR_REVISIONS">{labels.minor}</option>
          <option value="MAJOR_REVISIONS">{labels.major}</option>
          <option value="REJECT">{labels.reject}</option>
          <option value="OUT_OF_SCOPE">{labels.outOfScope}</option>
        </select>
      </label>
      <label className="block text-sm font-semibold">
        {labels.commentsAuthor}
        <textarea name="commentsToAuthor" required minLength={20} maxLength={10000} rows={7} className={fieldClass} />
      </label>
      <label className="block text-sm font-semibold">
        {labels.confidential}
        <textarea name="confidentialComments" maxLength={10000} rows={5} className={fieldClass} />
      </label>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <button type="submit" disabled={pending || state.ok} className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
        {pending ? labels.submitting : state.ok ? labels.submitted : labels.submit}
      </button>
    </form>
  );
}
