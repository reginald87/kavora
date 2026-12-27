"use client";

import { useActionState, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Download,
  Plus,
  Search,
} from "lucide-react";
import { createJournalAction, type JournalActionState } from "@/app/actions/cms";
import { CmsSidebar } from "@/components/cms/cms-sidebar";

type CmsJournal = {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortName: string | null;
  issn: string | null;
  discipline: string | null;
  frequency: string | null;
  accessModel: string | null;
  apcAmountCents: number | null;
  accentHex: string;
  editorName: string | null;
  hasPeerReviewPolicy: boolean;
  activeCount: number;
};

type CmsEditor = {
  id: string;
  name: string;
};

function AddJournalDialog({ editors, onClose }: { editors: CmsEditor[]; onClose: () => void }) {
  const [state, formAction, pending] = useActionState<JournalActionState, FormData>(createJournalAction, {
    ok: false,
    message: "",
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section aria-labelledby="add-journal-title" aria-modal="true" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-card)] bg-[var(--color-surface-card)] p-6 shadow-xl" role="dialog">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="add-journal-title" className="font-serif text-2xl font-bold text-[var(--color-primary)]">Add Journal</h2>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Create a journal record for the catalog.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded px-2 py-1 text-sm text-[var(--color-on-surface-muted)] hover:bg-[var(--color-surface-subtle)]">Close</button>
        </div>
        <form action={formAction} className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold sm:col-span-2">
            Journal name
            <input name="name" required minLength={3} maxLength={200} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold">
            Journal code
            <input name="code" required minLength={3} maxLength={10} pattern="[A-Za-z][A-Za-z0-9]{2,9}" placeholder="EXAMPLE" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-mono uppercase font-normal" />
          </label>
          <label className="text-sm font-semibold">
            URL slug
            <input name="slug" required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" placeholder="example-journal" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-mono font-normal" />
          </label>
          <label className="text-sm font-semibold">
            ISSN
            <input name="issn" maxLength={20} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold">
            Short name
            <input name="shortName" maxLength={200} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold">
            Discipline
            <input name="discipline" maxLength={120} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold">
            Publishing frequency
            <input name="frequency" maxLength={80} placeholder="Quarterly" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold">
            Access model
            <input name="accessModel" maxLength={80} placeholder="Open Access" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold">
            Default APC (USD, optional)
            <input name="apcAmountCents" type="number" min="0.01" max="1000000" step="0.01" placeholder="Not configured" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="text-sm font-semibold">
            Editor
            <select name="editorId" defaultValue="" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 font-normal">
              <option value="">Unassigned</option>
              {editors.map((editor) => <option key={editor.id} value={editor.id}>{editor.name}</option>)}
            </select>
          </label>
          <label className="text-sm font-semibold">
            Accent color
            <input name="accentHex" type="color" defaultValue="#1B3A5C" className="mt-1 block h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white p-1" />
          </label>
          {state.message && <p role={state.ok ? "status" : "alert"} className={`sm:col-span-2 text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
          <div className="flex justify-end gap-3 sm:col-span-2">
            <button type="button" onClick={onClose} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] disabled:opacity-60">
              {pending ? "Saving..." : "Create journal"}
            </button>
          </div>
        </form>
        <p className="mt-4 text-xs text-[var(--color-on-surface-muted)]">The default APC prefills invoices for this journal. You can leave it unset when no standard fee applies.</p>
      </section>
    </div>
  );
}

export function CmsJournalsDirectory({
  journals,
  editors,
  user,
  canManage,
  sidebarLabels,
}: {
  journals: CmsJournal[];
  editors: CmsEditor[];
  user: { name: string; role: string };
  canManage: boolean;
  sidebarLabels?: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [isAddOpen, setAddOpen] = useState(false);
  const filtered = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return journals.filter((journal) => {
      const searchable = [
        journal.name,
        journal.shortName,
        journal.code,
        journal.issn,
        journal.editorName,
        journal.discipline,
      ].filter(Boolean).join(" ").toLowerCase();
      return !normalizedQuery || searchable.includes(normalizedQuery);
    });
  }, [journals, query]);
  function exportCatalog() {
    const json = JSON.stringify(journals.map((journal) => ({
      slug: journal.slug,
      code: journal.code,
      name: journal.name,
      shortName: journal.shortName,
      issn: journal.issn,
      discipline: journal.discipline,
      frequency: journal.frequency,
      accessModel: journal.accessModel,
      accentHex: journal.accentHex,
      editorInChief: journal.editorName,
      activeManuscripts: journal.activeCount,
      peerReviewPolicyConfigured: journal.hasPeerReviewPolicy,
    })), null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: "application/json;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "kavora-journal-catalog.json";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)] lg:flex">
      <CmsSidebar user={user} active="journals" journalCount={journals.length} labels={sidebarLabels} />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-4 md:px-6">
          <label className="relative flex min-w-[240px] flex-1">
            <span className="sr-only">Search journals</span>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-on-surface-muted)]" />
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search title, code, ISSN, or editor..." className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-10 pr-3 text-sm" />
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={exportCatalog} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 text-sm font-semibold">
              <Download className="h-4 w-4" /> Export Catalog JSON
            </button>
            {canManage && (
              <button type="button" onClick={() => setAddOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-accent)] px-3 text-sm font-semibold text-[var(--color-on-accent)]">
                <Plus className="h-4 w-4" /> Add Journal
              </button>
            )}
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6 lg:p-8">
          <section className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Journals &amp; Editorial Configuration</h1>
              <p className="mt-1 max-w-3xl text-sm text-[var(--color-on-surface-muted)]">Manage journal metadata, editorial assignments, publication cadence, and peer-review policies across the portfolio.</p>
            </div>
            <span className="rounded-sm bg-[var(--color-success-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-success-container)]">{journals.length} {journals.length === 1 ? "title" : "titles"} indexed</span>
          </section>

          {filtered.length > 0 ? (
            <section aria-label="Journal catalog" className="grid grid-cols-1 items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
              {filtered.map((journal) => (
                <article key={journal.id} className="flex h-full flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
                  <div>
                    <div className="mb-4 h-2 w-full rounded-sm" style={{ backgroundColor: journal.accentHex }} />
                    <div className="flex items-start justify-between gap-3">
                      <span className="font-mono text-xs font-semibold text-[var(--color-primary)]">{journal.code}{journal.issn ? ` · ISSN ${journal.issn}` : ""}</span>
                      <span className="shrink-0 rounded-sm bg-[var(--color-surface-subtle)] px-2 py-1 text-xs font-semibold text-[var(--color-on-surface-muted)]">{journal.accessModel || "Access not set"}</span>
                    </div>
                    <h2 className="mt-3 font-serif text-xl font-semibold leading-7" style={{ color: journal.accentHex }}>{journal.name}</h2>
                    {journal.shortName && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{journal.shortName}</p>}
                    <p className="mt-3 text-sm text-[var(--color-on-surface-muted)]">
                      Editor: {journal.editorName ?? "Unassigned"}
                      {journal.frequency ? ` · ${journal.frequency}` : ""}
                      {journal.discipline ? ` · ${journal.discipline}` : ""}
                    </p>
                    <p className="mt-2 text-xs text-[var(--color-on-surface-muted)]">
                      {journal.hasPeerReviewPolicy ? "Peer-review policy configured" : "Peer-review policy not set"}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-outline-variant)] pt-4">
                    <span className="text-xs text-[var(--color-on-surface-muted)]">
                      {journal.apcAmountCents === null ? "APC not configured" : `Default APC $${(journal.apcAmountCents / 100).toFixed(2)} USD`} · {journal.activeCount} active
                    </span>
                    {canManage ? (
                      <Link href={`/cms/journals/${journal.id}`} className="inline-flex items-center gap-1 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]">
                        Configure <ArrowUpRight className="h-3.5 w-3.5" />
                      </Link>
                    ) : <span className="text-xs font-semibold text-[var(--color-on-surface-muted)]">View only</span>}
                  </div>
                </article>
              ))}
            </section>
          ) : (
            <p className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-5 py-10 text-center text-sm text-[var(--color-on-surface-muted)]">No journals match your search.</p>
          )}
        </main>
      </div>
      {isAddOpen && <AddJournalDialog editors={editors} onClose={() => setAddOpen(false)} />}
    </div>
  );
}
