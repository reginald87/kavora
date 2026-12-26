"use client";

import { useActionState } from "react";
import { Mail } from "lucide-react";
import {
  saveJournalSpecialIssueAction,
  setHomepageArticleAction,
  updateJournalContactMessageAction,
  type JournalContentActionState,
} from "@/app/actions/journal-content";

type HomepageArticle = {
  id: string;
  title: string;
  publishedAt: string | null;
  isHomepageFeatured: boolean;
  homepageSortOrder: number;
};

type SpecialIssue = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  description: string | null;
  submissionInstructions: string | null;
  status: string;
  submissionDeadline: string | null;
  issueId: string | null;
  sortOrder: number;
  guestEditors: { name: string; institution: string | null; biography: string | null }[];
};

type ContactMessage = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  subject: string;
  message: string;
  status: string;
  createdAt: string;
};

type IssueOption = { id: string; title: string };

const fieldClass = "mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 text-sm";
const textareaClass = "mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 py-2 text-sm";

function ActionMessage({ state }: { state: JournalContentActionState }) {
  if (!state.message) return null;
  return (
    <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>
      {state.message}
    </p>
  );
}

function HomepageArticleRow({ journalId, article }: { journalId: string; article: HomepageArticle }) {
  const action = setHomepageArticleAction.bind(null, journalId, article.id);
  const [state, formAction, pending] = useActionState<JournalContentActionState, FormData>(action, { ok: false, message: "" });

  return (
    <form action={formAction} className="grid gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] p-4 sm:grid-cols-[minmax(0,1fr)_9rem_7rem_auto] sm:items-center">
      <div className="min-w-0">
        <h3 className="font-medium text-[var(--color-on-surface)]">{article.title}</h3>
        <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">
          {article.publishedAt ? `Published ${new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(article.publishedAt))}` : "Publication date not recorded"}
        </p>
      </div>
      <label className="text-xs font-semibold">
        Homepage status
        <select name="featured" defaultValue={String(article.isHomepageFeatured)} className={fieldClass}>
          <option value="false">Latest article</option>
          <option value="true">Featured</option>
        </select>
      </label>
      <label className="text-xs font-semibold">
        Display order
        <input name="sortOrder" type="number" min={0} max={9999} defaultValue={article.homepageSortOrder} className={fieldClass} />
      </label>
      <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
        {pending ? "Saving…" : "Save"}
      </button>
      <div className="sm:col-span-full"><ActionMessage state={state} /></div>
    </form>
  );
}

export function JournalHomepageArticleManager({
  journalId,
  articles,
}: {
  journalId: string;
  articles: HomepageArticle[];
}) {
  return (
    <section className="mt-8 space-y-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Homepage articles</h2>
        <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Feature published articles or let the homepage show the latest articles automatically.</p>
      </div>
      {articles.map((article) => <HomepageArticleRow key={article.id} journalId={journalId} article={article} />)}
      {articles.length === 0 && <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] p-6 text-sm text-[var(--color-on-surface-muted)]">Published articles will be available here when they exist.</p>}
    </section>
  );
}

function SpecialIssueForm({
  journalId,
  item,
  issues,
}: {
  journalId: string;
  item?: SpecialIssue;
  issues: IssueOption[];
}) {
  const action = saveJournalSpecialIssueAction.bind(null, journalId, item?.id ?? null);
  const [state, formAction, pending] = useActionState<JournalContentActionState, FormData>(action, { ok: false, message: "" });
  const guestEditors = item?.guestEditors.map((editor) => [editor.name, editor.institution ?? "", editor.biography ?? ""].join(" | ")).join("\n") ?? "";

  return (
    <form action={formAction} className="grid gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] p-4 md:grid-cols-2">
      <label className="text-sm font-semibold">
        Title
        <input name="title" required minLength={3} maxLength={200} defaultValue={item?.title ?? ""} className={fieldClass} />
      </label>
      <label className="text-sm font-semibold">
        Public URL slug
        <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" maxLength={180} defaultValue={item?.slug ?? ""} placeholder="special-issue-topic" className={fieldClass} />
      </label>
      <label className="text-sm font-semibold md:col-span-2">
        Summary
        <textarea name="summary" maxLength={1000} rows={2} defaultValue={item?.summary ?? ""} className={textareaClass} />
      </label>
      <label className="text-sm font-semibold md:col-span-2">
        Full description
        <textarea name="description" maxLength={10000} rows={5} defaultValue={item?.description ?? ""} className={textareaClass} />
      </label>
      <label className="text-sm font-semibold md:col-span-2">
        Submission instructions
        <textarea name="submissionInstructions" maxLength={5000} rows={3} defaultValue={item?.submissionInstructions ?? ""} className={textareaClass} />
      </label>
      <label className="text-sm font-semibold">
        Status
        <select name="status" defaultValue={item?.status ?? "DRAFT"} className={fieldClass}>
          <option value="DRAFT">Draft (not public)</option>
          <option value="OPEN">Open for submissions</option>
          <option value="CLOSED">Submissions closed</option>
          <option value="PUBLISHED">Published collection</option>
          <option value="ARCHIVED">Archived (not public)</option>
        </select>
      </label>
      <label className="text-sm font-semibold">
        Submission deadline
        <input name="submissionDeadline" type="date" defaultValue={item?.submissionDeadline?.slice(0, 10) ?? ""} className={fieldClass} />
      </label>
      <label className="text-sm font-semibold">
        Linked journal issue (optional)
        <select name="issueId" defaultValue={item?.issueId ?? ""} className={fieldClass}>
          <option value="">Not assigned</option>
          {issues.map((issue) => <option key={issue.id} value={issue.id}>{issue.title}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold md:col-span-2">
        Guest editors (name | institution | biography per line)
        <textarea name="guestEditors" rows={4} defaultValue={guestEditors} className={textareaClass} />
      </label>
      <label className="text-sm font-semibold">
        Sort order
        <input name="sortOrder" type="number" min={0} max={9999} defaultValue={item?.sortOrder ?? 0} className={fieldClass} />
      </label>
      <div className="flex flex-wrap items-center justify-between gap-3 md:col-span-2">
        <ActionMessage state={state} />
        <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
          {pending ? "Saving…" : item ? "Save special issue" : "Create special issue"}
        </button>
      </div>
    </form>
  );
}

export function JournalSpecialIssueManager({
  journalId,
  items,
  issues,
}: {
  journalId: string;
  items: SpecialIssue[];
  issues: IssueOption[];
}) {
  return (
    <section className="mt-8 space-y-5 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Special issues &amp; collections</h2>
        <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Draft calls stay private. Open calls, closed calls, and published collections appear on public journal pages.</p>
      </div>
      <SpecialIssueForm journalId={journalId} issues={issues} />
      {items.map((item) => (
        <article key={item.id} className="space-y-3 rounded-[var(--radius-card)] bg-[var(--color-surface-subtle)] p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold text-[var(--color-primary)]">{item.title}</h3>
            <span className="rounded-full bg-[var(--color-surface-card)] px-3 py-1 text-xs font-semibold">{item.status}</span>
          </div>
          <SpecialIssueForm journalId={journalId} item={item} issues={issues} />
        </article>
      ))}
      {items.length === 0 && <p className="text-sm text-[var(--color-on-surface-muted)]">No special issues or collections have been entered.</p>}
    </section>
  );
}

function ContactMessageRow({ journalId, message }: { journalId: string; message: ContactMessage }) {
  const action = updateJournalContactMessageAction.bind(null, journalId, message.id);
  const [state, formAction, pending] = useActionState<JournalContentActionState, FormData>(action, { ok: false, message: "" });

  return (
    <article className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="font-semibold text-[var(--color-primary)]">{message.subject}</h3>
          <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">
            {message.name} · {message.role ?? "Role not specified"} · {new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short" }).format(new Date(message.createdAt))}
          </p>
          <a href={`mailto:${message.email}?subject=${encodeURIComponent(`Re: ${message.subject}`)}`} className="mt-1 inline-flex items-center gap-1 text-sm font-medium text-[var(--color-primary)] hover:underline">
            <Mail className="h-4 w-4" aria-hidden="true" /> {message.email}
          </a>
        </div>
        <form action={formAction} className="flex items-center gap-2">
          <select name="status" defaultValue={message.status} aria-label={`Status for ${message.subject}`} className={fieldClass}>
            <option value="NEW">New</option>
            <option value="READ">Read</option>
            <option value="RESOLVED">Resolved</option>
          </select>
          <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold disabled:opacity-60">
            {pending ? "Saving…" : "Save"}
          </button>
        </form>
      </div>
      <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface)]">{message.message}</p>
      <ActionMessage state={state} />
    </article>
  );
}

export function JournalContactInbox({ journalId, messages }: { journalId: string; messages: ContactMessage[] }) {
  return (
    <section className="mt-8 space-y-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
      <div>
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Journal contact inbox</h2>
        <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Public contact messages are stored here for staff follow-up.</p>
      </div>
      {messages.map((message) => <ContactMessageRow key={message.id} journalId={journalId} message={message} />)}
      {messages.length === 0 && <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] p-6 text-sm text-[var(--color-on-surface-muted)]">No public enquiries have been received.</p>}
    </section>
  );
}
