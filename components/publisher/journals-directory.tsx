"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, SlidersHorizontal } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { JournalDirectoryItem } from "@/lib/directory";

type Filters = { subject: string; access: string; frequency: string };
const ALL: Filters = { subject: "all", access: "all", frequency: "all" };
const PAGE_SIZE = 9;

const selectClasses =
  "h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-3 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20";

export function JournalsDirectory({ journals }: { journals: JournalDirectoryItem[] }) {
  const [filters, setFilters] = useState<Filters>(ALL);
  const [draft, setDraft] = useState<Filters>(ALL);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [page, setPage] = useState(0);

  const subjects = [...new Set(journals.map((j) => j.subjectArea).filter((value): value is string => Boolean(value)))].sort();
  const accessModels = [...new Set(journals.map((j) => j.accessModel).filter((v): v is string => Boolean(v)))].sort();
  const frequencies = ["Monthly", "Bi-monthly", "Quarterly"].filter((f) => journals.some((j) => j.frequency === f));

  const filtered = journals.filter((j) =>
    (filters.subject === "all" || j.subjectArea === filters.subject) &&
    (filters.access === "all" || j.accessModel === filters.access) &&
    (filters.frequency === "all" || j.frequency === filters.frequency)
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages - 1);
  const visible = filtered.slice(currentPage * PAGE_SIZE, currentPage * PAGE_SIZE + PAGE_SIZE);

  const update = (next: Filters) => {
    setFilters(next);
    setPage(0);
  };

  const reset = () => update(ALL);

  return (
    <>
      <section aria-label="Directory filters" className="mb-12 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4 md:p-6">
        <div className="flex items-center justify-between gap-4 md:hidden">
          <span className="text-sm font-semibold tabular-nums text-[var(--color-on-surface)]">
            Showing {filtered.length} of {journals.length} journals
          </span>
          <button
            type="button"
            onClick={() => {
              setDraft(filters);
              setSheetOpen(true);
            }}
            className="inline-flex items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
          >
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
            Filters
          </button>
        </div>

        <div className="hidden grid-cols-1 items-end gap-4 md:grid md:grid-cols-4">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[var(--color-on-surface)]">Subject Area</span>
            <select
              value={filters.subject}
              onChange={(e) => update({ ...filters, subject: e.target.value })}
              className={selectClasses}
            >
              <option value="all">All Subjects</option>
              {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[var(--color-on-surface)]">Access Model</span>
            <select
              value={filters.access}
              onChange={(e) => update({ ...filters, access: e.target.value })}
              className={selectClasses}
            >
              <option value="all">All Models</option>
              {accessModels.map((a) => <option key={a} value={a}>{a}</option>)}
            </select>
          </label>

          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[var(--color-on-surface)]">Frequency</span>
            <select
              value={filters.frequency}
              onChange={(e) => update({ ...filters, frequency: e.target.value })}
              className={selectClasses}
            >
              <option value="all">All Frequencies</option>
              {frequencies.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </label>

          <div className="flex items-center justify-between gap-2">
            <span className="text-sm font-semibold tabular-nums text-[var(--color-on-surface-muted)]">
              Showing {filtered.length} journals
            </span>
            <button
              type="button"
              onClick={reset}
              className="rounded-sm text-sm font-semibold text-[var(--color-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
            >
              Reset
            </button>
          </div>
        </div>
      </section>

      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent side="bottom" className="p-6 pb-10 md:hidden">
          <SheetTitle className="mb-4 font-serif text-xl font-semibold text-[var(--color-primary)]">Filter Journals</SheetTitle>
          <div className="flex flex-col gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[var(--color-on-surface)]">Subject Area</span>
              <select
                value={draft.subject}
                onChange={(e) => setDraft({ ...draft, subject: e.target.value })}
                className={selectClasses}
              >
                <option value="all">All Subjects</option>
                {subjects.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[var(--color-on-surface)]">Access Model</span>
              <select
                value={draft.access}
                onChange={(e) => setDraft({ ...draft, access: e.target.value })}
                className={selectClasses}
              >
                <option value="all">All Models</option>
                {accessModels.map((a) => <option key={a} value={a}>{a}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold text-[var(--color-on-surface)]">Frequency</span>
              <select
                value={draft.frequency}
                onChange={(e) => setDraft({ ...draft, frequency: e.target.value })}
                className={selectClasses}
              >
                <option value="all">All Frequencies</option>
                {frequencies.map((f) => <option key={f} value={f}>{f}</option>)}
              </select>
            </label>
            <button
              type="button"
              onClick={() => {
                update(draft);
                setSheetOpen(false);
              }}
              className="min-h-11 w-full rounded-[var(--radius-button)] bg-[var(--color-primary)] py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
            >
              Apply Filters
            </button>
          </div>
        </SheetContent>
      </Sheet>

      <div className="mb-12 grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((journal) => (
          <article
            key={journal.slug}
            className="flex h-full flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] transition-colors hover:border-[var(--color-primary)]"
            style={{ borderTopColor: journal.accentHex, borderTopWidth: "4px" }}
          >
            <div>
              <div className="h-3 w-full" style={{ backgroundColor: journal.accentHex }} />
              <div className="flex flex-col gap-3 p-6">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="rounded-[var(--radius-badge)] bg-[var(--color-surface-subtle)] px-2 py-1 text-xs font-semibold"
                    style={{ color: journal.accentHex }}
                  >
                    {journal.subjectArea ?? "Subject area not configured"}
                  </span>
                  {journal.accessModel && (
                    <span
                      className={`rounded-full px-2 py-1 text-xs font-semibold ${
                        journal.accessModel === "Open Access"
                          ? "bg-[var(--color-success-container)] text-[var(--color-on-success-container)]"
                          : "bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]"
                      }`}
                    >
                      {journal.accessModel}
                    </span>
                  )}
                </div>
                <h2 className="font-serif text-xl font-semibold leading-7" style={{ color: journal.accentHex }}>{journal.name}</h2>
                <p className="font-mono text-xs tabular-nums text-[var(--color-on-surface-muted)]">
                  {[
                    journal.code,
                    journal.issn ? `ISSN ${journal.issn}` : null,
                    journal.frequency,
                    journal.impactFactor ? `IF ${journal.impactFactor}` : null,
                    journal.citeScore ? `CiteScore ${journal.citeScore}` : null,
                  ].filter(Boolean).join(" · ")}
                </p>
                {journal.editorInChief && (
                  <p className="text-sm leading-6 text-[var(--color-on-surface)]">
                    <strong>Editor-in-Chief:</strong> {journal.editorInChief}
                  </p>
                )}
                {journal.indexedIn.length > 0 && (
                  <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">
                    <strong>Indexed in:</strong> {journal.indexedIn.join(", ")}
                  </p>
                )}
              </div>
            </div>
            <footer className="flex items-center justify-between border-t border-[var(--color-outline-variant)] px-6 pb-6 pt-4">
              <Link href="/submit" className="text-sm font-semibold hover:underline" style={{ color: journal.accentHex }}>
                Submit Paper
              </Link>
              <Link href={`/${journal.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold hover:underline" style={{ color: journal.accentHex }}>
                Visit Journal <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </footer>
          </article>
        ))}
      </div>

      <nav aria-label="Directory pagination" className="flex items-center justify-between border-t border-[var(--color-outline-variant)] pt-6">
        <span className="text-sm tabular-nums text-[var(--color-on-surface-muted)]">
          Page {currentPage + 1} of {totalPages} ({filtered.length} journals)
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={currentPage === 0}
            onClick={() => setPage(currentPage - 1)}
            className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-1 text-sm font-semibold text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, i) => (
            <button
              key={i}
              type="button"
              aria-current={i === currentPage ? "page" : undefined}
              onClick={() => setPage(i)}
              className={`h-9 w-9 rounded-[var(--radius-button)] text-sm font-semibold tabular-nums ${
                i === currentPage
                  ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                  : "border border-[var(--color-outline-variant)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)]"
              }`}
            >
              {i + 1}
            </button>
          ))}
          <button
            type="button"
            disabled={currentPage >= totalPages - 1}
            onClick={() => setPage(currentPage + 1)}
            className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-1 text-sm font-semibold text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </nav>
    </>
  );
}
