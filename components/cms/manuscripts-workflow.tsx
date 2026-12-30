"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  ClipboardCheck,
  Download,
  Plus,
  Search,
  UserRoundSearch,
  Users,
} from "lucide-react";
import { logSubmissionAction, type SubmissionActionState } from "@/app/actions/cms";
import { CmsSidebar } from "@/components/cms/cms-sidebar";

type CmsJournal = {
  id: string;
  slug: string;
  code: string;
  name: string;
  accentHex: string;
};

type CmsManuscript = {
  id: string;
  title: string;
  authors: string;
  status: string;
  submittedAt: string;
  journalCode: string;
  journalName: string;
  accentHex: string;
  editorName: string;
  reviewerCount: number;
};

type Stage = "ALL" | "Desk Check" | "Under Review" | "Revision" | "Accepted";

const stages: Stage[] = ["ALL", "Desk Check", "Under Review", "Revision", "Accepted"];

function stageForStatus(status: string): Exclude<Stage, "ALL"> | "Other" {
  if (status === "SUBMITTED") return "Desk Check";
  if (status === "UNDER_REVIEW") return "Under Review";
  if (status === "REVISION_REQUESTED" || status === "REVISION") return "Revision";
  if (status === "ACCEPTED" || status === "READY_FOR_PRODUCTION") return "Accepted";
  return "Other";
}

function statusClasses(status: string) {
  if (status === "SUBMITTED") {
    return "bg-[var(--color-warning-container)] text-[var(--color-on-warning-container)]";
  }
  if (status === "ACCEPTED") {
    return "bg-[var(--color-success-container)] text-[var(--color-on-success-container)]";
  }
  if (status === "READY_FOR_PRODUCTION") {
    return "bg-[var(--color-accent-container)] text-[var(--color-on-accent-container)]";
  }
  if (status === "UNDER_REVIEW") {
    return "bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]";
  }
  return "bg-[var(--color-surface-subtle)] text-[var(--color-on-surface-muted)]";
}

function csvCell(value: string) {
  const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

function LogSubmissionDialog({ journals, onClose }: { journals: CmsJournal[]; onClose: () => void }) {
  const [state, formAction, pending] = useActionState(logSubmissionAction, {
    ok: false,
    message: "",
  } satisfies SubmissionActionState);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        aria-labelledby="log-submission-title"
        aria-modal="true"
        className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[var(--radius-card)] bg-[var(--color-surface-card)] p-6 shadow-xl"
        role="dialog"
      >
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="log-submission-title" className="font-serif text-2xl font-bold text-[var(--color-primary)]">Log Submission</h2>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Add a received manuscript to the editorial queue.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded px-2 py-1 text-sm text-[var(--color-on-surface-muted)] hover:bg-[var(--color-surface-subtle)]">Close</button>
        </div>
        <form action={formAction} className="space-y-4">
          <label className="block text-sm font-semibold">
            Journal
            <select name="journalId" required className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 font-normal">
              <option value="">Choose a journal</option>
              {journals.map((journal) => <option key={journal.id} value={journal.id}>{journal.code} · {journal.name}</option>)}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Manuscript title
            <input name="title" required minLength={5} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Authors
            <textarea name="authors" required minLength={2} rows={2} placeholder="Separate author names with semicolons or new lines" className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 py-2 font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Abstract
            <textarea name="abstract" required minLength={20} rows={5} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 py-2 font-normal" />
          </label>
          {state.message && (
            <p role="status" className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>
              {state.message}
            </p>
          )}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] disabled:opacity-60">
              {pending ? "Saving..." : "Log submission"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

export function CmsManuscriptsWorkflow({
  user,
  journals,
  manuscripts,
  activeCount,
  metrics,
  sidebarLabels,
  pagination,
  basePath = "/cms/manuscripts",
}: {
  user: { name: string; role: string };
  journals: CmsJournal[];
  manuscripts: CmsManuscript[];
  activeCount: number;
  metrics: { deskTriage: number; inReview: number; revision: number; production: number };
  sidebarLabels?: Record<string, string>;
  pagination?: { page: number; pageSize: number; total: number };
  basePath?: string;
}) {
  const [query, setQuery] = useState("");
  const [journalFilter, setJournalFilter] = useState("ALL");
  const [stage, setStage] = useState<Stage>("ALL");
  const [isSubmissionOpen, setSubmissionOpen] = useState(false);

  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return manuscripts.filter((article) => {
      const matchesJournal = journalFilter === "ALL" || article.journalCode === journalFilter;
      const matchesStage = stage === "ALL" || stageForStatus(article.status) === stage;
      const searchable = `${article.id} ${article.title} ${article.authors} ${article.editorName} ${article.journalCode}`.toLowerCase();
      return matchesJournal && matchesStage && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [journalFilter, manuscripts, query, stage]);

  function exportQueue() {
    const rows = [
      ["ID", "Journal", "Title", "Authors", "Handling editor", "Stage", "Submitted"],
      ...filtered.map((article) => [
        article.id,
        article.journalCode,
        article.title,
        article.authors,
        article.editorName,
        stageForStatus(article.status),
        article.submittedAt,
      ]),
    ];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "kavora-manuscript-queue.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)] lg:flex">
      <CmsSidebar user={user} active="manuscripts" manuscriptCount={activeCount} journalCount={journals.length} labels={sidebarLabels} />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-4 md:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <label className="relative min-w-[220px] flex-1">
              <span className="sr-only">Search manuscripts</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-on-surface-muted)]" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search ID, title, author, or editor..." className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-10 pr-3 text-sm" />
            </label>
            <label>
              <span className="sr-only">Filter by journal</span>
              <select value={journalFilter} onChange={(event) => setJournalFilter(event.target.value)} className="h-10 max-w-48 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-3 text-sm">
                <option value="ALL">All journals</option>
                {journals.map((journal) => <option key={journal.id} value={journal.code}>{journal.code}</option>)}
              </select>
            </label>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={exportQueue} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 text-sm font-semibold">
              <Download className="h-4 w-4" /> Export Queue
            </button>
            <button type="button" onClick={() => setSubmissionOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-accent)] px-3 text-sm font-semibold text-[var(--color-on-accent)]">
              <Plus className="h-4 w-4" /> Log Submission
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6 lg:p-8">
          <section>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Manuscripts &amp; Peer-Review Workflow</h1>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Track desk checks, peer-review stages, revisions, and production handoffs across the journal portfolio.</p>
          </section>

          <section aria-label="Manuscript stage summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              { label: "Desk Triage", value: metrics.deskTriage, detail: "Awaiting editorial check", icon: UserRoundSearch },
              { label: "In Peer Review", value: metrics.inReview, detail: "Under review", icon: Users },
              { label: "Revision Requested", value: metrics.revision, detail: "Author revisions", icon: ClipboardCheck },
              { label: "Ready for Production", value: metrics.production, detail: "Accepted", icon: CheckCircle2 },
            ].map((item) => (
              <article key={item.label} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[var(--color-on-surface-muted)]">
                  {item.label}<item.icon className="h-5 w-5 text-[var(--color-primary)]" />
                </div>
                <div className="mt-3 flex items-end justify-between gap-2">
                  <span className="font-serif text-3xl font-bold text-[var(--color-primary)]">{item.value}</span>
                  <span className="text-right text-xs text-[var(--color-on-surface-muted)]">{item.detail}</span>
                </div>
              </article>
            ))}
          </section>

          <section className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] px-4 py-4 md:px-5">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Manuscript stage filter">
                {stages.map((item) => (
                  <button key={item} type="button" aria-pressed={stage === item} onClick={() => setStage(item)} className={`rounded-[var(--radius-button)] px-3 py-2 text-xs font-semibold ${stage === item ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]" : "bg-[var(--color-surface-subtle)] text-[var(--color-on-surface)] hover:bg-[var(--color-primary-container)]"}`}>
                    {item === "ALL" ? "All Stages" : item}
                    {item === "ALL" ? ` (${activeCount})` : ""}
                  </button>
                ))}
              </div>
              <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">Showing {filtered.length} of {manuscripts.length} recent · {activeCount} active total</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] text-xs uppercase text-[var(--color-on-surface-muted)]">
                    <th className="px-5 py-3">ID &amp; Journal</th>
                    <th className="px-5 py-3">Title &amp; Authors</th>
                    <th className="px-5 py-3">Editor</th>
                    <th className="px-5 py-3">Reviewers</th>
                    <th className="px-5 py-3">Stage</th>
                    <th className="px-5 py-3">Submitted</th>
                    <th className="px-5 py-3 text-right">Article</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-outline-variant)]">
                  {filtered.map((article) => (
                    <tr key={article.id} className="text-sm hover:bg-[var(--color-surface)]">
                      <td className="px-5 py-4 align-top">
                        <div className="font-mono text-xs text-[var(--color-primary)]">{article.id.slice(0, 12).toUpperCase()}</div>
                        <div className="mt-1 flex items-center gap-2 text-xs text-[var(--color-on-surface-muted)]">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: article.accentHex }} />
                          {article.journalCode}
                        </div>
                      </td>
                      <td className="max-w-md px-5 py-4 align-top">
                        <div className="font-semibold text-[var(--color-on-surface)]">{article.title}</div>
                        <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{article.authors || "Authors not provided"}</div>
                      </td>
                      <td className="px-5 py-4 align-top text-sm">{article.editorName}</td>
                      <td className="px-5 py-4 align-top font-mono text-sm">{article.reviewerCount}</td>
                      <td className="px-5 py-4 align-top">
                        <span className={`whitespace-nowrap rounded-[var(--radius-badge)] px-2 py-1 text-xs font-semibold ${statusClasses(article.status)}`}>
                          {article.status === "READY_FOR_PRODUCTION" ? "Ready for production" : stageForStatus(article.status) === "Other" ? article.status.replaceAll("_", " ") : stageForStatus(article.status)}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-5 py-4 align-top font-mono text-xs text-[var(--color-on-surface-muted)]">{article.submittedAt}</td>
                      <td className="px-5 py-4 text-right align-top">
                        <Link href={`/cms/manuscripts/${article.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline">
                          Inspect <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={7} className="px-5 py-10 text-center text-sm text-[var(--color-on-surface-muted)]">No manuscripts match the current filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
          {pagination && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-3 text-sm">
              <p className="text-[var(--color-on-surface-muted)]">Showing {Math.min((pagination.page - 1) * pagination.pageSize + 1, pagination.total)}-{Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total}</p>
              <div className="flex items-center gap-2">
                <Link href={`${basePath}?page=${Math.max(1, pagination.page - 1)}`} aria-disabled={pagination.page <= 1} className={`rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-semibold ${pagination.page <= 1 ? "pointer-events-none opacity-50" : "text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"}`}>Previous</Link>
                <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">Page {pagination.page} / {Math.max(1, Math.ceil(pagination.total / pagination.pageSize))}</span>
                <Link href={`${basePath}?page=${pagination.page + 1}`} aria-disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)} className={`rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-semibold ${pagination.page >= Math.ceil(pagination.total / pagination.pageSize) ? "pointer-events-none opacity-50" : "text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"}`}>Next</Link>
              </div>
            </div>
          )}
        </main>
      </div>
      {isSubmissionOpen && <LogSubmissionDialog journals={journals} onClose={() => setSubmissionOpen(false)} />}
    </div>
  );
}
