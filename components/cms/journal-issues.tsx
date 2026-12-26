"use client";

import { useActionState } from "react";
import {
  assignArticleToJournalIssueAction,
  createJournalIssueAction,
  removeArticleFromJournalIssueAction,
  updateJournalIssueStatusAction,
  type IssueActionState,
} from "@/app/actions/cms";

type CmsIssueArticle = {
  id: string;
  title: string;
  status: string;
  issueId: string | null;
};

type CmsIssue = {
  id: string;
  volume: number;
  number: number;
  year: number;
  title: string | null;
  status: string;
  publishedAt: string | null;
  articleCount: number;
  publishedArticleCount: number;
};

function CreateIssueForm({ journalId }: { journalId: string }) {
  const action = createJournalIssueAction.bind(null, journalId);
  const [state, formAction, pending] = useActionState<IssueActionState, FormData>(action, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="grid gap-3 rounded-[var(--radius-card)] bg-[var(--color-surface-subtle)] p-4 sm:grid-cols-4">
      <label className="text-xs font-semibold">
        Volume
        <input name="volume" type="number" min={1} max={9999} required className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 text-sm font-normal" />
      </label>
      <label className="text-xs font-semibold">
        Issue number
        <input name="number" type="number" min={1} max={9999} required className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 text-sm font-normal" />
      </label>
      <label className="text-xs font-semibold">
        Year
        <input name="year" type="number" min={1900} max={2100} required className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 text-sm font-normal" />
      </label>
      <label className="text-xs font-semibold">
        Title (optional)
        <input name="title" maxLength={200} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 text-sm font-normal" />
      </label>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm sm:col-span-3 ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <button type="submit" disabled={pending} className="self-end rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
        {pending ? "Creating..." : "Create draft"}
      </button>
    </form>
  );
}

function IssueStatusForm({ journalId, issue }: { journalId: string; issue: CmsIssue }) {
  const action = updateJournalIssueStatusAction.bind(null, journalId, issue.id);
  const [state, formAction, pending] = useActionState<IssueActionState, FormData>(action, {
    ok: false,
    message: "",
  });
  const canPublish = issue.publishedArticleCount > 0;

  return (
    <form action={formAction} className="flex flex-col items-end gap-2">
      <div className="flex items-center gap-2">
        <select name="status" defaultValue={issue.status} aria-label={`Status for volume ${issue.volume}, issue ${issue.number}`} className="h-9 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-2 text-xs">
          <option value="DRAFT">Draft</option>
          <option value="PUBLISHED" disabled={!canPublish}>Published</option>
        </select>
        <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-container)] disabled:opacity-60">
          {pending ? "Saving..." : "Save"}
        </button>
      </div>
      {state.message && <span role={state.ok ? "status" : "alert"} className={`max-w-56 text-right text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</span>}
      {issue.status !== "PUBLISHED" && !canPublish && <span className="max-w-56 text-right text-xs text-[var(--color-on-surface-muted)]">Requires at least one published article.</span>}
    </form>
  );
}

function AssignArticleForm({
  journalId,
  issue,
  articles,
}: {
  journalId: string;
  issue: CmsIssue;
  articles: CmsIssueArticle[];
}) {
  const action = assignArticleToJournalIssueAction.bind(null, journalId, issue.id);
  const [state, formAction, pending] = useActionState<IssueActionState, FormData>(action, {
    ok: false,
    message: "",
  });
  const availableArticles = articles.filter(
    (article) =>
      article.issueId === null &&
      (article.status === "ACCEPTED" || article.status === "READY_FOR_PRODUCTION" || article.status === "PUBLISHED"),
  );

  if (availableArticles.length === 0) {
    return <p className="mt-3 text-xs text-[var(--color-on-surface-muted)]">No accepted or production-approved unassigned articles.</p>;
  }

  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-center gap-2">
      <label className="sr-only" htmlFor={`assign-article-${issue.id}`}>Article to assign</label>
      <select id={`assign-article-${issue.id}`} name="articleId" required className="h-9 min-w-56 max-w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-2 text-xs">
        <option value="">Choose an accepted or production-approved article</option>
        {availableArticles.map((article) => (
          <option key={article.id} value={article.id}>{article.title} · {article.status.replaceAll("_", " ")}</option>
        ))}
      </select>
      <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-container)] disabled:opacity-60">
        {pending ? "Assigning..." : "Assign article"}
      </button>
      {state.message && <span role={state.ok ? "status" : "alert"} className={`basis-full text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</span>}
    </form>
  );
}

function RemoveAssignedArticle({
  journalId,
  issue,
  article,
}: {
  journalId: string;
  issue: CmsIssue;
  article: CmsIssueArticle;
}) {
  const action = removeArticleFromJournalIssueAction.bind(null, journalId, issue.id);
  const [state, formAction, pending] = useActionState<IssueActionState, FormData>(action, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="flex items-center gap-2">
      <input type="hidden" name="articleId" value={article.id} />
      {state.message && <span role={state.ok ? "status" : "alert"} className="text-[var(--color-error)]">{state.message}</span>}
      <button type="submit" disabled={pending} className="font-semibold text-[var(--color-error)] hover:underline disabled:opacity-60">
        {pending ? "Removing..." : "Remove"}
      </button>
    </form>
  );
}

function AssignedArticles({
  journalId,
  issue,
  articles,
}: {
  journalId: string;
  issue: CmsIssue;
  articles: CmsIssueArticle[];
}) {
  const assignedArticles = articles.filter((article) => article.issueId === issue.id);

  return (
    <div className="mt-3">
      {assignedArticles.length > 0 && (
        <ul className="space-y-2">
          {assignedArticles.map((article) => (
            <li key={article.id} className="flex flex-wrap items-center justify-between gap-2 rounded bg-[var(--color-surface-subtle)] px-3 py-2 text-xs">
              <span className="min-w-0"><span className="font-medium">{article.title}</span><span className="ml-2 text-[var(--color-on-surface-muted)]">{article.status.replaceAll("_", " ")}</span></span>
              <RemoveAssignedArticle journalId={journalId} issue={issue} article={article} />
            </li>
          ))}
        </ul>
      )}
      <AssignArticleForm journalId={journalId} issue={issue} articles={articles} />
    </div>
  );
}

export function JournalIssues({
  journalId,
  issues,
  articles,
}: {
  journalId: string;
  issues: CmsIssue[];
  articles: CmsIssueArticle[];
}) {
  return (
    <section className="mt-8 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Issues &amp; Publication</h2>
          <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Create draft issues and publish an issue after it contains published articles.</p>
        </div>
        <span className="text-xs text-[var(--color-on-surface-muted)]">{issues.length} total issues</span>
      </div>
      <CreateIssueForm journalId={journalId} />
      <div className="mt-5 divide-y divide-[var(--color-outline-variant)]">
        {issues.map((issue) => (
          <article key={issue.id} className="flex flex-wrap items-center justify-between gap-4 py-4">
            <div className="min-w-0">
              <h3 className="font-semibold text-[var(--color-on-surface)]">
                {issue.title || `Volume ${issue.volume}, Issue ${issue.number}`}
              </h3>
              <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">
                Vol. {issue.volume} · No. {issue.number} · {issue.year} · {issue.publishedArticleCount}/{issue.articleCount} articles published
                {issue.publishedAt ? ` · Published ${issue.publishedAt}` : ""}
              </p>
              <AssignedArticles journalId={journalId} issue={issue} articles={articles} />
            </div>
            <IssueStatusForm journalId={journalId} issue={issue} />
          </article>
        ))}
        {issues.length === 0 && <p className="py-8 text-center text-sm text-[var(--color-on-surface-muted)]">No issues have been created for this journal.</p>}
      </div>
    </section>
  );
}
