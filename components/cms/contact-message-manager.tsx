"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { updatePublisherContactMessageAction, type PublisherMessageActionState } from "@/app/actions/contact";
import { updateJournalContactMessageAction, type JournalContentActionState } from "@/app/actions/journal-content";

const initialPublisher: PublisherMessageActionState = { ok: false, message: "" };
const initialJournal: JournalContentActionState = { ok: false, message: "" };

function SaveButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className="secondary-button" disabled={pending}>{pending ? "Saving..." : label}</button>;
}

function StatusSelect({ name, defaultValue }: { name: string; defaultValue: string }) {
  return (
    <select name={name} defaultValue={defaultValue} className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
      <option value="NEW">New</option>
      <option value="READ">Read</option>
      <option value="RESOLVED">Resolved</option>
    </select>
  );
}

export function PublisherMessageCard({ message }: { message: { id: string; name: string; email: string; subject: string; category: string | null; message: string; status: string; replyMessage: string | null; createdAt: string } }) {
  const [state, formAction] = useActionState(updatePublisherContactMessageAction.bind(null, message.id), initialPublisher);
  return (
    <article className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--ink)]">{message.subject}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">{message.name} · {message.email}{message.category ? ` · ${message.category}` : ""}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">{message.createdAt}</p>
        </div>
        <span className="rounded-md border border-[var(--border)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">{message.status}</span>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--ink-soft)]">{message.message}</p>
      <form action={formAction} className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
        <label className="block text-sm font-medium text-[var(--ink)]">Status<StatusSelect name="status" defaultValue={message.status} /></label>
        <label className="block text-sm font-medium text-[var(--ink)]">Reply
          <textarea name="replyMessage" defaultValue={message.replyMessage ?? ""} rows={4} className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" placeholder="Write your reply..." />
        </label>
        <label className="flex items-center gap-2 text-sm text-[var(--ink-soft)]">
          <input type="checkbox" name="sendEmail" value="true" className="h-4 w-4 rounded border-[var(--border)]" />
          Send this reply by email now (requires SMTP configured)
        </label>
        <div className="flex items-center gap-3">
          <SaveButton label="Save / send reply" />
          {state.message ? <p className={`text-sm ${state.ok ? "text-[var(--success)]" : "text-[var(--danger)]"}`}>{state.message}</p> : null}
        </div>
      </form>
    </article>
  );
}

export function JournalMessageCard({ journalId, message }: { journalId: string; message: { id: string; name: string; email: string; subject: string; role: string | null; message: string; status: string; replyMessage: string | null; createdAt: string } }) {
  const [state, formAction] = useActionState(updateJournalContactMessageAction.bind(null, journalId, message.id), initialJournal);
  return (
    <article className="rounded-[8px] border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-[var(--ink)]">{message.subject}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">{message.name} · {message.email}{message.role ? ` · ${message.role}` : ""}</p>
          <p className="mt-1 text-xs text-[var(--ink-muted)]">{message.createdAt}</p>
        </div>
        <span className="rounded-md border border-[var(--border)] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">{message.status}</span>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--ink-soft)]">{message.message}</p>
      <form action={formAction} className="mt-4 space-y-3 border-t border-[var(--border)] pt-4">
        <label className="block text-sm font-medium text-[var(--ink)]">Status<StatusSelect name="status" defaultValue={message.status} /></label>
        <label className="block text-sm font-medium text-[var(--ink)]">Reply
          <textarea name="replyMessage" defaultValue={message.replyMessage ?? ""} rows={4} className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm" placeholder="Write your reply..." />
        </label>
        <label className="flex items-center gap-2 text-sm text-[var(--ink-soft)]">
          <input type="checkbox" name="sendEmail" value="true" className="h-4 w-4 rounded border-[var(--border)]" />
          Send this reply by email now (requires SMTP configured)
        </label>
        <div className="flex items-center gap-3">
          <SaveButton label="Save / send reply" />
          {state.message ? <p className={`text-sm ${state.ok ? "text-[var(--success)]" : "text-[var(--danger)]"}`}>{state.message}</p> : null}
        </div>
      </form>
    </article>
  );
}
