"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type HomepageArticle = {
  id: string;
  title: string;
  summary: string;
  articleType: string;
  authors: string[];
  publishedAt: Date | null;
  doi: string | null;
};

type HomepageSpecialIssue = {
  slug: string;
  title: string;
  summary: string | null;
  status: string;
  submissionDeadline: Date | null;
  guestEditors: { name: string; institution: string | null }[];
};

type JournalCarouselsProps = {
  featuredHeading: string | null;
  featuredSubtitle: string | null;
  articles: HomepageArticle[];
  specialIssueHeading: string | null;
  specialIssueSubtitle: string | null;
  specialIssues: HomepageSpecialIssue[];
  journalSlug: string;
  labels: { prev: string; next: string; featuredArticles: string; readArticle: string; noArticles: string; specialIssues: string; guestEditors: string; viewCall: string; viewCollection: string; noSpecialIssues: string };
};

const formatDate = (date: Date | null) =>
  date
    ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(date)
    : null;

function formatLabel(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function CarouselControls({
  index,
  pageCount,
  setIndex,
  label,
  labels,
}: {
  index: number;
  pageCount: number;
  setIndex: (index: number) => void;
  label: string;
  labels: { prev: string; next: string };
}) {
  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setIndex((index + pageCount - 1) % pageCount)}
        aria-label={`${labels.prev} ${label}`}
        className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <span className="px-1 font-mono text-xs font-medium tabular-nums text-[var(--color-on-surface-muted)]">
        {index + 1} / {pageCount}
      </span>
      <button
        type="button"
        onClick={() => setIndex((index + 1) % pageCount)}
        aria-label={`${labels.next} ${label}`}
        className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </div>
  );
}

export function JournalCarousels({
  featuredHeading,
  featuredSubtitle,
  articles,
  specialIssueHeading,
  specialIssueSubtitle,
  specialIssues,
  journalSlug,
  labels,
}: JournalCarouselsProps) {
  const [articlePage, setArticlePage] = useState(0);
  const [specialIssuePage, setSpecialIssuePage] = useState(0);
  const articlePageCount = Math.max(1, Math.ceil(articles.length / 3));
  const specialIssuePageCount = Math.max(1, Math.ceil(specialIssues.length / 2));
  const visibleArticles = articles.slice(articlePage * 3, articlePage * 3 + 3);
  const visibleSpecialIssues = specialIssues.slice(specialIssuePage * 2, specialIssuePage * 2 + 2);

  return (
    <>
      <section id="featured-articles" className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">
              {featuredHeading ?? labels.featuredArticles}
            </h2>
            {featuredSubtitle && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{featuredSubtitle}</p>}
          </div>
          <CarouselControls index={articlePage} pageCount={articlePageCount} setIndex={setArticlePage} label={labels.featuredArticles} labels={labels} />
        </div>

        {visibleArticles.length > 0 ? (
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {visibleArticles.map((article) => (
              <article
                key={article.id}
                className="flex h-full flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 transition-colors hover:border-[var(--color-primary)]"
              >
                <div className="flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-[var(--radius-badge)] bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">
                      {formatLabel(article.articleType)}
                    </span>
                    {article.publishedAt && (
                      <span className="text-xs text-[var(--color-on-surface-muted)]">{formatDate(article.publishedAt)}</span>
                    )}
                  </div>
                  <h3 className="text-balance font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{article.title}</h3>
                  {article.authors.length > 0 && (
                    <p className="text-sm text-[var(--color-on-surface-muted)]">{article.authors.join(", ")}</p>
                  )}
                  <p className="text-pretty text-sm leading-6 text-[var(--color-on-surface-muted)]">
                    {article.summary.length > 260 ? `${article.summary.slice(0, 260).trimEnd()}…` : article.summary}
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-[var(--color-outline-variant)] pt-3">
                  {article.doi && <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">DOI: {article.doi}</span>}
                  <Link href={`/article/${article.id}`} className="ml-auto text-sm font-semibold text-[var(--color-primary)] hover:underline">
                    {labels.readArticle}
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] p-6 text-sm text-[var(--color-on-surface-muted)]">
            {labels.noArticles}
          </p>
        )}
      </section>

      <section id="special-issues" className="border-y border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">
                {specialIssueHeading ?? labels.specialIssues}
              </h2>
              {specialIssueSubtitle && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{specialIssueSubtitle}</p>}
            </div>
            <CarouselControls index={specialIssuePage} pageCount={specialIssuePageCount} setIndex={setSpecialIssuePage} label={labels.specialIssues} labels={labels} />
          </div>

          {visibleSpecialIssues.length > 0 ? (
            <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
              {visibleSpecialIssues.map((specialIssue) => (
                <article key={specialIssue.slug} className="flex flex-col justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6">
                  <div className="flex flex-col gap-3">
                    <span className="w-fit rounded-[var(--radius-badge)] bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">
                      {formatLabel(specialIssue.status)}
                      {specialIssue.submissionDeadline && ` · Deadline ${formatDate(specialIssue.submissionDeadline)}`}
                    </span>
                    <h3 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{specialIssue.title}</h3>
                    {specialIssue.summary && <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{specialIssue.summary}</p>}
                    {specialIssue.guestEditors.length > 0 && (
                      <p className="text-sm text-[var(--color-on-surface-muted)]">
                        {labels.guestEditors}: {specialIssue.guestEditors.map((editor) => (
                          editor.institution ? `${editor.name} (${editor.institution})` : editor.name
                        )).join(", ")}
                      </p>
                    )}
                  </div>
                  <Link
                    href={`/${journalSlug}/special-issues/${specialIssue.slug}`}
                    className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    <span>{specialIssue.status === "OPEN" ? labels.viewCall : labels.viewCollection}</span>
                    <span aria-hidden="true">→</span>
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] p-6 text-sm text-[var(--color-on-surface-muted)]">
              {labels.noSpecialIssues}
            </p>
          )}
        </div>
      </section>
    </>
  );
}
