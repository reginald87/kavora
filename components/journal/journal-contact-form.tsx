"use client";

import Link from "next/link";
import { useActionState } from "react";
import { submitJournalContactMessageAction, type JournalContentActionState } from "@/app/actions/journal-content";

type JournalContactFormProps = {
  journalId: string;
  journalName: string;
  journalCode: string;
};

const initialState: JournalContentActionState = { ok: false, message: "" };

export function JournalContactForm({ journalId, journalName, journalCode }: JournalContactFormProps) {
  const [state, formAction, pending] = useActionState(submitJournalContactMessageAction, initialState);

  return (
    <div className="border-t border-[var(--color-outline-variant)] pt-6">
      <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">Message the Journal Office</h3>
        <span className="text-sm text-[var(--color-on-surface-muted)]">Messages are saved to the journal’s editorial inbox.</span>
      </div>

      {state.message && (
        <div role={state.ok ? "status" : "alert"} className={`mb-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] p-4 text-sm ${state.ok ? "bg-[var(--color-success-container)] text-[var(--color-on-success-container)]" : "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]"}`}>
          {state.message}
        </div>
      )}

      <form action={formAction} className="flex flex-col gap-4">
        <input type="hidden" name="journalId" value={journalId} />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[var(--color-on-surface)]">Full name *</span>
            <input name="name" type="text" required minLength={2} maxLength={160} autoComplete="name" placeholder="Your full name" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[var(--color-on-surface)]">Email *</span>
            <input name="email" type="email" required maxLength={254} autoComplete="email" placeholder="you@example.com" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
          </label>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[var(--color-on-surface)]">Role</span>
            <select name="role" defaultValue="" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20">
              <option value="">Select a role (optional)</option>
              <option>Author</option>
              <option>Reviewer</option>
              <option>Reader</option>
              <option>Editor</option>
              <option>Other</option>
            </select>
          </label>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-semibold text-[var(--color-on-surface)]">Journal</span>
            <input type="text" value={`${journalName} (${journalCode})`} readOnly className="w-full cursor-not-allowed rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] px-4 py-2 text-sm text-[var(--color-on-surface-muted)]" />
          </label>
        </div>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Subject *</span>
          <input name="subject" required minLength={3} maxLength={160} placeholder="What is your enquiry about?" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Message *</span>
          <textarea name="message" rows={5} required minLength={10} maxLength={8000} placeholder="Include your manuscript ID if applicable..." className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
        </label>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button type="submit" disabled={pending} className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-on-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] disabled:cursor-wait disabled:opacity-60">
            {pending ? "Sending…" : "Send Message"}
          </button>
          <Link href="/contact" className="text-sm text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)] hover:underline">
            Need general publisher support? Visit Publisher Contact
          </Link>
        </div>
      </form>
    </div>
  );
}
