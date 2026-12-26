import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, BookOpen, FileText } from "lucide-react";
import { getJournalBySlug } from "@/lib/queries/journals";
import { getPublishedIssuesByJournal, type PublishedIssueArticle, type PublishedIssueWithArticles } from "@/lib/queries/issues";
import { getPublicSpecialIssuesByJournal } from "@/lib/queries/special-issues";

function formatDate(date: Date | null) {
  return date ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(date) : "Date not recorded";
}

function formatArticleType(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function ArticleEntry({ article }: { article: PublishedIssueArticle }) {
  const authors = JSON.parse(article.authors) as string[];

  return (
    <article className="border-t border-[var(--color-outline-variant)] py-5 first:border-t-0">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full bg-[var(--color-primary-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">
          {formatArticleType(article.articleType)}
        </span>
        <span className="text-xs text-[var(--color-on-surface-muted)]">Published {formatDate(article.publishedAt)}</span>
      </div>
      <h3 className="mt-3 font-serif text-lg font-semibold leading-7 text-[var(--color-primary)]">
        <Link href={`/article/${article.id}`} className="hover:underline">{article.title}</Link>
      </h3>
      <p className="mt-1 text-sm leading-6 text-[var(--color-on-surface-muted)]">
        {authors.length > 0 ? authors.join(", ") : "Author details not recorded"}
      </p>
      {article.abstract && (
        <p className="mt-3 text-sm leading-6 text-[var(--color-on-surface)]">
          {article.abstract.length > 320 ? `${article.abstract.slice(0, 320).trimEnd()}…` : article.abstract}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 font-mono text-xs text-[var(--color-on-surface-muted)]">
        {article.doi && <span>DOI: {article.doi}</span>}
        {article.pages && <span>Pages {article.pages}</span>}
      </div>
    </article>
  );
}

function IssueSection({ issue, id, current = false }: { issue: PublishedIssueWithArticles; id: string; current?: boolean }) {
  const title = issue.title || `Volume ${issue.volume}, Issue ${issue.number}`;

  return (
    <section id={id} className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 md:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--journal-accent)]">
            {current ? "Latest issue" : `Volume ${issue.volume} · ${issue.year}`}
          </p>
          <h2 className="mt-2 font-serif text-xl font-semibold text-[var(--color-primary)]">{title}</h2>
          {current && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Volume {issue.volume} · Issue {issue.number} · {issue.year}</p>}
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-surface-subtle)] px-3 py-1.5 text-xs font-medium text-[var(--color-on-surface-muted)]">
          <FileText className="h-4 w-4" aria-hidden="true" />
          {issue.articles.length} {issue.articles.length === 1 ? "article" : "articles"}
        </span>
      </div>
      <p className="mt-3 text-xs text-[var(--color-on-surface-muted)]">Published {formatDate(issue.publishedAt)}</p>
      {issue.articles.length > 0 ? (
        <div className="mt-4">
          {issue.articles.map((article) => <ArticleEntry key={article.id} article={article} />)}
        </div>
      ) : (
        <p className="mt-4 border-t border-[var(--color-outline-variant)] pt-4 text-sm text-[var(--color-on-surface-muted)]">
          No published articles have been assigned to this issue yet.
        </p>
      )}
    </section>
  );
}

async function JournalArchivesContent({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const journal = await getJournalBySlug(journalSlug);
  if (!journal) notFound();

  const [{ issues, articlesInPress }, specialIssues] = await Promise.all([
    getPublishedIssuesByJournal(journal.id),
    getPublicSpecialIssuesByJournal(journal.id),
  ]);
  const currentIssue = issues[0];
  const backIssues = issues.slice(1);
  const articleCount = issues.reduce((total, issue) => total + issue.articles.length, articlesInPress.length);
  const volumes = new Map<number, PublishedIssueWithArticles[]>();
  for (const issue of backIssues) {
    const grouped = volumes.get(issue.volume) ?? [];
    grouped.push(issue);
    volumes.set(issue.volume, grouped);
  }

  return (
    <div className="container-page space-y-8 py-10 md:py-12">
      <p className="text-sm font-medium text-[var(--color-on-surface-muted)]">
        {issues.length} {issues.length === 1 ? "published issue" : "published issues"} · {articleCount} {articleCount === 1 ? "article" : "articles"}
      </p>

      <div className="grid items-start gap-6 lg:grid-cols-12">
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {articlesInPress.length > 0 && (
            <section id="articles-in-press" className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 md:p-6">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-[var(--journal-accent)]" aria-hidden="true" />
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Articles in Press</h2>
                  <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Published online and not yet assigned to an issue.</p>
                </div>
              </div>
              <div className="mt-4">
                {articlesInPress.map((article) => <ArticleEntry key={article.id} article={article} />)}
              </div>
            </section>
          )}

          {currentIssue && <IssueSection issue={currentIssue} id="current-issue" current />}

          {backIssues.length > 0 && (
            <section id="back-issues" className="scroll-mt-24 space-y-5">
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">Back issues</h2>
              {backIssues.map((issue) => (
                <IssueSection key={issue.id} issue={issue} id={`issue-${issue.id}`} />
              ))}
            </section>
          )}

          {!currentIssue && articlesInPress.length === 0 && (
            <section className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8 text-center">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">No published issues yet</h2>
              <p className="mt-2 text-sm leading-6 text-[var(--color-on-surface-muted)]">
                Published issues and articles will appear here when they are released.
              </p>
            </section>
          )}
        </div>

        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Volumes &amp; Issues</h2>
            <div className="mt-4 space-y-5">
              {currentIssue && (
                <div>
                  <p className="text-sm font-semibold text-[var(--journal-accent)]">Current · Volume {currentIssue.volume} ({currentIssue.year})</p>
                  <a href="#current-issue" className="mt-2 flex items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] py-2 text-sm text-[var(--color-primary)] hover:underline">
                    Issue {currentIssue.number}
                    <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">{currentIssue.articles.length} articles</span>
                  </a>
                </div>
              )}
              {Array.from(volumes, ([volume, volumeIssues]) => (
                <div key={volume}>
                  <p className="text-sm font-semibold text-[var(--color-primary)]">Volume {volume} ({volumeIssues[0]?.year})</p>
                  <ul className="mt-1">
                    {volumeIssues.map((issue) => (
                      <li key={issue.id}>
                        <a href={`#issue-${issue.id}`} className="flex items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] py-2 text-sm text-[var(--color-on-surface)] hover:text-[var(--color-primary)] hover:underline">
                          Issue {issue.number}
                          <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">{issue.articles.length} articles</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {!currentIssue && backIssues.length === 0 && (
                <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">No published volumes or issues are available yet.</p>
              )}
              {articlesInPress.length > 0 && (
                <a href="#articles-in-press" className="flex items-center justify-between gap-3 border-t border-[var(--color-outline-variant)] pt-3 text-sm font-medium text-[var(--color-primary)] hover:underline">
                  Articles in Press <span className="font-mono text-xs">{articlesInPress.length}</span>
                </a>
              )}
            </div>
          </section>

          {specialIssues.length > 0 && (
            <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--journal-accent)]">Special collections</p>
              <h2 className="mt-2 font-serif text-lg font-semibold text-[var(--color-primary)]">{specialIssues[0].title}</h2>
              {specialIssues[0].summary && <p className="mt-2 text-sm leading-6 text-[var(--color-on-surface-muted)]">{specialIssues[0].summary}</p>}
              <Link href={`/${journal.slug}/special-issues`} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline">
                View all Special Issues ({specialIssues.length}) <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}

export default function ArchivesPage({ params }: { params: Promise<{ journalSlug: string }> }) {
  return (
    <Suspense fallback={<div className="container-page py-12" aria-hidden="true"><div className="h-64 animate-pulse rounded bg-[var(--color-surface-subtle)]" /></div>}>
      <JournalArchivesContent params={params} />
    </Suspense>
  );
}
