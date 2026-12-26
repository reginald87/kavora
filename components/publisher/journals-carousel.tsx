"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export type JournalListItem = {
  id: string;
  slug: string;
  code: string;
  name: string;
  shortName: string | null;
  discipline: string | null;
  description: string | null;
  issn: string | null;
  frequency: string | null;
  accessModel: string | null;
  citeScore: string | null;
  impactFactor: string | null;
  accentHex: string;
};

export function JournalsCarousel({ journals }: { journals: JournalListItem[] }) {
  const perPage = 3;
  const pages = Math.max(1, Math.ceil(journals.length / perPage));
  const [page, setPage] = useState(0);
  const visible = journals.slice(page * perPage, page * perPage + perPage);
  const go = (n: number) => setPage((n + pages) % pages);

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-serif text-[32px] font-bold leading-10 tracking-tight text-[var(--color-primary)]">Explore Our Journals</h2>
          <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Browse journal profiles and their configured publication details.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <button type="button" aria-label="Previous journals" onClick={() => go(page - 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="px-1 font-mono text-xs tabular-nums text-[var(--color-on-surface-muted)]">{page + 1} / {pages}</span>
            <button type="button" aria-label="Next journals" onClick={() => go(page + 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <Link href="/journals" className="hidden items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline sm:inline-flex">
            Full Directory <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
        {visible.map((j) => (
          <article
            key={j.id}
            className="flex h-full flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] transition-colors"
            style={{ borderTopColor: j.accentHex, borderTopWidth: "4px" }}
          >
            <div>
              <div className="h-3 w-full" style={{ backgroundColor: j.accentHex }} />
              <div className="p-6">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center rounded-[4px] bg-[var(--color-surface-subtle)] px-2 py-1 text-xs font-semibold"
                    style={{ color: j.accentHex }}
                  >
                    {j.discipline ?? "Journal"}
                  </span>
                  <span className="font-mono text-xs tabular-nums text-[var(--color-on-surface-muted)]">
                    {j.code}{j.issn ? ` · ISSN ${j.issn}` : ""}
                  </span>
                </div>
                <h3 className="mb-2 font-serif text-xl font-semibold leading-7" style={{ color: j.accentHex }}>{j.name}</h3>
                <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">
                  {j.description ?? "Peer-reviewed scholarship and research."}
                </p>
                {(j.citeScore || j.impactFactor) && (
                  <p className="mt-2 font-mono text-xs tabular-nums" style={{ color: j.accentHex }}>
                    {[j.citeScore ? `CiteScore ${j.citeScore}` : null, j.impactFactor ? `IF ${j.impactFactor}` : null].filter(Boolean).join(" · ")}
                  </p>
                )}
              </div>
            </div>
            <footer className="flex items-center justify-between border-t border-[var(--color-outline-variant)] px-6 py-4">
              <span className="text-xs font-semibold text-[var(--color-on-surface-muted)]">
                {[j.frequency, j.accessModel].filter(Boolean).join(" · ")}
              </span>
              <Link href={`/${j.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold hover:underline" style={{ color: j.accentHex }}>
                View Journal <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </footer>
          </article>
        ))}
      </div>
    </section>
  );
}
