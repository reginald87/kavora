"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

type PublicSpecialIssue = {
  id: string;
  slug: string;
  title: string;
  summary: string | null;
  status: string;
  submissionDeadline: string | null;
  journal: { slug: string; code: string; name: string; accentHex: string };
};

export function FeaturedJournalsCarousel({ specialIssues }: { specialIssues: PublicSpecialIssue[] }) {
  const perPage = 3;
  const pages = Math.max(1, Math.ceil(specialIssues.length / perPage));
  const [page, setPage] = useState(0);
  const visible = specialIssues.slice(page * perPage, page * perPage + perPage);
  const go = (nextPage: number) => setPage((nextPage + pages) % pages);

  return (
    <section aria-label="Special issue calls across the journal portfolio" className="mb-12">
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">Journal Calls &amp; Collections</h2>
          <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Current calls and published collections from journal editorial teams.</p>
        </div>
        {pages > 1 && (
          <div className="flex shrink-0 items-center gap-2">
            <button type="button" aria-label="Previous calls" onClick={() => go(page - 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <span className="font-mono text-xs tabular-nums text-[var(--color-on-surface-muted)]">{page + 1} / {pages}</span>
            <button type="button" aria-label="Next calls" onClick={() => go(page + 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>

      {visible.length > 0 ? (
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          {visible.map((item) => (
            <article
              key={item.id}
              className="flex h-full flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]"
              style={{ borderTopColor: item.journal.accentHex, borderTopWidth: "4px" }}
            >
              <div>
                <div className="h-2.5 w-full" style={{ backgroundColor: item.journal.accentHex }} />
                <div className="flex flex-col gap-3 p-6">
                  <span className="w-fit rounded-[var(--radius-badge)] bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">
                    {item.status === "OPEN" ? "Open call" : item.status === "CLOSED" ? "Submissions closed" : "Published collection"}
                    {item.submissionDeadline && ` · Deadline ${new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(new Date(item.submissionDeadline))}`}
                  </span>
                  <h3 className="font-serif text-xl font-semibold leading-7" style={{ color: item.journal.accentHex }}>{item.title}</h3>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-on-surface-muted)]">{item.journal.code} · {item.journal.name}</p>
                  {item.summary && <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{item.summary}</p>}
                </div>
              </div>
              <div className="px-6 pb-6">
                <Link href={`/${item.journal.slug}/special-issues/${item.slug}`} className="inline-flex items-center gap-1 text-sm font-semibold hover:underline" style={{ color: item.journal.accentHex }}>
                  View details <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 text-sm text-[var(--color-on-surface-muted)]">
          No calls or special collections are currently published.
        </p>
      )}
    </section>
  );
}
