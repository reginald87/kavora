import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { getLatestPublishedArticles } from "@/lib/queries/articles";
import { getJournals } from "@/lib/queries/journals";
import { getSiteContentMap } from "@/lib/queries/site-content";

export const metadata: Metadata = { title: "Search" };

async function SearchResults({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; journal?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim() : "";
  const journalSlug = typeof params.journal === "string" ? params.journal : "";
  const [articles, journals, content] = await Promise.all([
    getLatestPublishedArticles(50),
    getJournals(),
    getSiteContentMap(),
  ]);
  const normalizedQuery = query.toLowerCase();
  const results = articles.filter((article) => {
    if (journalSlug && article.journal.slug !== journalSlug) return false;
    if (!normalizedQuery) return true;
    return (
      article.title.toLowerCase().includes(normalizedQuery) ||
      article.abstract.toLowerCase().includes(normalizedQuery)
    );
  });

  return (
    <>
      <form action="/search" method="get" className="mt-6 grid gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4 sm:grid-cols-[minmax(0,1fr)_240px_auto]">
        <label className="sr-only" htmlFor="search-query">{content.searchPlaceholder}</label>
        <input
          id="search-query"
          name="q"
          defaultValue={query}
          placeholder={content.searchPlaceholder}
          className="h-10 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 text-sm"
        />
        <label className="sr-only" htmlFor="search-journal">{content.searchAllJournals}</label>
        <select
          id="search-journal"
          name="journal"
          defaultValue={journalSlug}
          className="h-10 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 text-sm"
        >
          <option value="">{content.searchAllJournals}</option>
          {journals.map((journal) => (
            <option key={journal.slug} value={journal.slug}>{journal.name}</option>
          ))}
        </select>
        <button
          type="submit"
          className="h-10 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
        >
          {content.searchButton}
        </button>
      </form>

      <div className="mt-8">
        <p className="text-sm font-semibold text-[var(--color-on-surface-muted)]">
          {results.length} {results.length === 1 ? "result" : "results"}
        </p>
        <div className="mt-4 grid gap-4">
          {results.map((article) => (
            <article key={article.id} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                <Link href={`/${article.journal.slug}`} className="text-[var(--journal-accent)] hover:underline">
                  {article.journal.code}
                </Link>
                <span className="text-[var(--color-on-surface-muted)]">{article.articleType}</span>
              </div>
              <h2 className="mt-2 font-serif text-xl font-semibold text-[var(--color-primary)]">
                <Link href={`/article/${article.id}`} className="hover:underline">{article.title}</Link>
              </h2>
              <p className="mt-2 line-clamp-2 text-sm leading-6 text-[var(--color-on-surface-muted)]">{article.abstract}</p>
            </article>
          ))}
          {results.length === 0 && (
            <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 text-sm text-[var(--color-on-surface-muted)]">
              {content.searchEmpty}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[]; journal?: string | string[] }>;
}) {
  const content = await getSiteContentMap();
  return (
    <div className="container-page py-16">
      <h1 className="font-serif text-3xl font-bold text-[var(--color-primary)]">{content.searchTitle}</h1>
      <p className="mt-2 text-base leading-7 text-[var(--color-on-surface-muted)]">
        {content.searchIntro}
      </p>
      <Suspense fallback={<div className="mt-6 h-32 animate-pulse rounded-[var(--radius-card)] bg-[var(--color-surface-subtle)]" />}>
        <SearchResults searchParams={searchParams} />
      </Suspense>
    </div>
  );
}