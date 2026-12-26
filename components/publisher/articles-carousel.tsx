"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";

export type ArticleListItem = {
  id: string;
  title: string;
  authors: string;
  status: string;
  publishedAt: Date | string | null;
  journal: { code: string; name: string; shortName: string | null };
};

export function ArticlesCarousel({ articles }: { articles: ArticleListItem[] }) {
  const perPage = 3;
  const pages = Math.max(1, Math.ceil(articles.length / perPage));
  const [page, setPage] = useState(0);
  const visible = articles.slice(page * perPage, page * perPage + perPage);
  const go = (n: number) => setPage((n + pages) % pages);

  return (
    <section className="border-y border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-serif text-[32px] font-bold leading-10 tracking-tight text-[var(--color-primary)]">Recently Published Articles</h2>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Published articles across the Kavora journal portfolio.</p>
          </div>
          <div className="flex items-center gap-4">
            {pages > 1 && (
              <div className="flex items-center gap-2">
                <button type="button" aria-label="Previous articles" onClick={() => go(page - 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <span className="px-1 font-mono text-xs tabular-nums text-[var(--color-on-surface-muted)]">{page + 1} / {pages}</span>
                <button type="button" aria-label="Next articles" onClick={() => go(page + 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </div>
            )}
            <Link href="/search" className="hidden items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline sm:inline-flex">
              Search All Articles <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visible.map((a) => {
            const authors = JSON.parse(a.authors) as string[];
            const date = a.publishedAt
              ? new Date(a.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })
              : null;
            return (
              <article key={a.id} className="flex h-full flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6">
                <div className="flex flex-col gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center rounded-[4px] bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">
                      {a.journal.shortName ?? a.journal.name}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{a.title}</h3>
                  <p className="text-sm text-[var(--color-on-surface-muted)]">
                    {authors.join(", ")}{date ? ` · ${date}` : ""}
                  </p>
                </div>
                <Link href={`/article/${a.id}`} className="text-sm font-semibold text-[var(--color-primary)] hover:underline">
                  Read Article
                </Link>
              </article>
            );
          })}
          {visible.length === 0 && (
            <p className="text-sm text-[var(--color-on-surface-muted)]">No published articles yet.</p>
          )}
        </div>
      </div>
    </section>
  );
}
