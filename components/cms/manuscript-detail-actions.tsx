"use client";

import { useActionState } from "react";
import {
  approveArticleForProductionAction,
  markApcInvoicePaidAction,
  type ArticleProductionActionState,
  type InvoiceActionState,
} from "@/app/actions/cms";

export function ArticleProductionApproval({
  articleId,
  status,
  hasOpenReviews,
}: {
  articleId: string;
  status: string;
  hasOpenReviews: boolean;
}) {
  const [state, formAction, pending] = useActionState<ArticleProductionActionState, FormData>(
    approveArticleForProductionAction.bind(null, articleId),
    { ok: false, message: "" },
  );

  if (status === "READY_FOR_PRODUCTION") {
    return <span className="rounded-sm bg-[var(--color-accent-container)] px-3 py-2 text-xs font-semibold text-[var(--color-on-accent-container)]">Approved for production</span>;
  }
  if (status !== "ACCEPTED") return null;

  return (
    <div className="flex flex-col items-start gap-2">
      <form action={formAction}>
        <button
          type="submit"
          disabled={pending || hasOpenReviews}
          className="rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Approving..." : "Approve for production"}
        </button>
      </form>
      {hasOpenReviews && <p className="max-w-64 text-xs text-[var(--color-on-surface-muted)]">Close outstanding reviewer assignments before production approval.</p>}
      {state.message && <p role={state.ok ? "status" : "alert"} className={`max-w-64 text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
    </div>
  );
}

export function ManuscriptInvoicePayment({
  invoiceId,
  canManageBilling,
}: {
  invoiceId: string;
  canManageBilling: boolean;
}) {
  const [state, formAction, pending] = useActionState<InvoiceActionState, FormData>(
    markApcInvoicePaidAction.bind(null, invoiceId),
    { ok: false, message: "" },
  );

  if (!canManageBilling) {
    return <p className="mt-3 text-xs text-[var(--color-on-surface-muted)]">A billing administrator must record payment.</p>;
  }

  return (
    <form action={formAction} className="mt-4 border-t border-[var(--color-outline-variant)] pt-4">
      <label className="block text-xs font-semibold">
        Payment reference (optional)
        <input name="paymentReference" maxLength={120} className="mt-1 h-9 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
      </label>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`mt-2 text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <button type="submit" disabled={pending} className="mt-3 w-full rounded-[var(--radius-button)] bg-[var(--color-primary)] px-3 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
        {pending ? "Recording..." : "Mark invoice paid"}
      </button>
      <p className="mt-2 text-xs text-[var(--color-on-surface-muted)]">Only record payment after confirming receipt outside Kavora.</p>
    </form>
  );
}
