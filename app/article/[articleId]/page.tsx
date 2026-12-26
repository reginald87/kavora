import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ArrowUpRight, Download, FileText } from "lucide-react";
import { ArticleCitation } from "@/components/publisher/article-citation";
import { SiteHeader } from "@/components/shared/site-header";
import { SiteFooter } from "@/components/shared/site-footer";
import { getArticleById, getPublishedArticleIds } from "@/lib/queries/articles";

export async function generateStaticParams() {
  const articles = await getPublishedArticleIds();
  return articles.map((article) => ({ articleId: article.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ articleId: string }>;
}): Promise<Metadata> {
  const { articleId } = await params;
  const article = await getArticleById(articleId);
  if (!article) return { title: "Article not found" };

  return {
    title: { absolute: `${article.title} — ${article.journal.code} | Kavora Scientific Publishing` },
    description: article.abstract.replace(/\s+/g, " ").slice(0, 160),
  };
}

function getPdfUrl(articleId: string, value: string | null, inline = false) {
  if (!value) return null;
  if (value === `/api/manuscripts/${articleId}/file`) {
    return inline ? `${value}?inline=1` : value;
  }
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function formatArticleType(value: string) {
  return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

async function ArticleContent({ params }: { params: Promise<{ articleId: string }> }) {
  const { articleId } = await params;
  const article = await getArticleById(articleId);
  if (!article) notFound();

  const authors = JSON.parse(article.authors) as string[];
  const keywords = JSON.parse(article.keywords) as string[];
  const publishedYear = article.publishedAt?.getUTCFullYear() ?? article.issue?.year ?? null;
  const issueLabel = article.issue
    ? article.issue.title || `Volume ${article.issue.volume}, Issue ${article.issue.number}`
    : null;
  const inlinePdfUrl = getPdfUrl(article.id, article.pdfUrl, true);
  const downloadPdfUrl = getPdfUrl(article.id, article.pdfUrl);

  return (
    <div className="bg-[var(--color-surface)]">
      <nav aria-label="Breadcrumb" className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
        <ol className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-4 py-3 text-sm text-[var(--color-on-surface-muted)] md:px-6 lg:px-8">
          <li><Link href="/" className="hover:text-[var(--color-primary)] hover:underline">Home</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={`/${article.journal.slug}`} className="hover:text-[var(--color-primary)] hover:underline">{article.journal.code}</Link></li>
          {issueLabel && (
            <>
              <li aria-hidden="true">/</li>
              <li>{issueLabel}{article.issue ? ` · ${article.issue.year}` : ""}</li>
            </>
          )}
        </ol>
      </nav>

      <main className="mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-6 px-4 py-7 md:grid-cols-12 md:gap-4 md:px-6 lg:gap-7 lg:px-8">
        <aside className="flex flex-col gap-5 md:sticky md:top-24 md:col-span-3">
          <nav aria-label="Article outline" className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Article outline</h2>
            <a href="#abstract" className="text-sm font-semibold text-[var(--color-primary)] hover:underline">Abstract</a>
            <a href="#full-text" className="text-sm text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)] hover:underline">Full-text PDF</a>
            <a href="#article-details" className="text-sm text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)] hover:underline">Article details</a>
          </nav>

          {article.dataRepositoryUrl && (
            <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Open science</h2>
              <a href={article.dataRepositoryUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-flex items-start gap-2 break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">
                {article.dataRepositoryUrl}
                <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              </a>
            </section>
          )}
        </aside>

        <article className="min-w-0 space-y-5 md:col-span-6">
          <header className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]">
            <div className="h-1.5" style={{ backgroundColor: article.journal.accentHex }} />
            <div className="space-y-4 p-5 sm:p-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-sm bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">
                  {formatArticleType(article.articleType)}
                </span>
                <span className="rounded-full bg-[var(--color-success-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-success-container)]">
                  Published
                </span>
                {article.doi && <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">DOI: {article.doi}</span>}
              </div>

              <h1 className="font-serif text-3xl font-bold leading-tight text-[var(--color-primary)] text-balance md:text-4xl">
                {article.title}
              </h1>

              <div className="flex flex-wrap gap-x-4 gap-y-2 text-sm font-semibold text-[var(--color-on-surface)]">
                {authors.length ? authors.map((author, index) => <span key={`${author}-${index}`}>{author}</span>) : <span>Author details not recorded</span>}
              </div>

              <div className="flex flex-wrap justify-between gap-2 border-t border-[var(--color-outline-variant)] pt-4 font-mono text-xs text-[var(--color-on-surface-muted)]">
                <span>
                  {issueLabel ? `${issueLabel}${article.issue ? ` · ${article.issue.year}` : ""}` : article.journal.name}
                  {article.pages ? ` · Pages ${article.pages}` : ""}
                </span>
                <span className="font-semibold text-[var(--color-primary)]">
                  Published: {article.publishedAt ? new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "UTC" }).format(article.publishedAt) : "Date not recorded"}
                </span>
              </div>
            </div>
          </header>

          <section id="abstract" className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Abstract</h2>
            <p className="mt-3 max-w-prose whitespace-pre-line text-[15px] leading-7 text-[var(--color-on-surface)]">
              {article.abstract}
            </p>
            {keywords.length > 0 && (
              <div className="mt-5 border-t border-[var(--color-outline-variant)] pt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Keywords</h3>
                <p className="mt-2 text-sm leading-6 text-[var(--color-on-surface)]">{keywords.join(" · ")}</p>
              </div>
            )}
          </section>

          <section id="full-text" className="scroll-mt-24 overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] p-5 sm:p-6">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Full-text PDF</h2>
                <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Read the published article in the document viewer.</p>
              </div>
              {downloadPdfUrl && (
                <a
                  href={downloadPdfUrl}
                  target={downloadPdfUrl.startsWith("/") ? undefined : "_blank"}
                  rel={downloadPdfUrl.startsWith("/") ? undefined : "noopener noreferrer"}
                  className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]"
                >
                  {downloadPdfUrl.startsWith("/") ? <Download className="h-4 w-4" aria-hidden="true" /> : <ArrowUpRight className="h-4 w-4" aria-hidden="true" />}
                  {downloadPdfUrl.startsWith("/") ? "Download PDF" : "Open PDF"}
                </a>
              )}
            </div>
            {inlinePdfUrl ? (
              <iframe
                src={inlinePdfUrl}
                title={`${article.title} — full-text PDF`}
                className="block h-[75vh] min-h-[560px] w-full bg-[var(--color-surface-subtle)]"
                loading="lazy"
              />
            ) : (
              <div className="flex min-h-64 flex-col items-center justify-center px-6 py-12 text-center">
                <FileText className="h-9 w-9 text-[var(--color-on-surface-muted)]" aria-hidden="true" />
                <p className="mt-3 font-semibold text-[var(--color-on-surface)]">The full-text PDF is not available yet.</p>
                <p className="mt-1 max-w-md text-sm leading-6 text-[var(--color-on-surface-muted)]">
                  The published record currently contains the abstract and article metadata. Contact the journal if you need an accessible full-text copy.
                </p>
              </div>
            )}
          </section>
        </article>

        <aside className="space-y-5 md:col-span-3">
          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Article metrics</h2>
            <dl className="mt-3 divide-y divide-[var(--color-outline-variant)]">
              <div className="flex justify-between gap-3 py-3 text-sm">
                <dt className="text-[var(--color-on-surface-muted)]">Full-text views</dt>
                <dd className="font-mono text-xs text-[var(--color-on-surface-muted)]">Not tracked</dd>
              </div>
              <div className="flex justify-between gap-3 py-3 text-sm">
                <dt className="text-[var(--color-on-surface-muted)]">PDF downloads</dt>
                <dd className="font-mono text-xs text-[var(--color-on-surface-muted)]">Not tracked</dd>
              </div>
              <div className="flex justify-between gap-3 py-3 text-sm">
                <dt className="text-[var(--color-on-surface-muted)]">Citations</dt>
                <dd className="font-mono text-xs text-[var(--color-on-surface-muted)]">Not indexed</dd>
              </div>
            </dl>
          </section>

          <ArticleCitation
            title={article.title}
            authors={authors}
            journalName={article.journal.name}
            year={publishedYear}
            volume={article.issue?.volume ?? null}
            issue={article.issue?.number ?? null}
            pages={article.pages}
            doi={article.doi}
          />

          <section id="article-details" className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Article details</h2>
            <dl className="mt-3 space-y-3 text-sm">
              <div><dt className="text-[var(--color-on-surface-muted)]">Journal</dt><dd className="mt-0.5 font-medium text-[var(--color-on-surface)]">{article.journal.name}</dd></div>
              <div><dt className="text-[var(--color-on-surface-muted)]">Article type</dt><dd className="mt-0.5 text-[var(--color-on-surface)]">{formatArticleType(article.articleType)}</dd></div>
              {article.issue && <div><dt className="text-[var(--color-on-surface-muted)]">Issue</dt><dd className="mt-0.5 text-[var(--color-on-surface)]">{issueLabel} · {article.issue.year}</dd></div>}
              {article.pages && <div><dt className="text-[var(--color-on-surface-muted)]">Pages</dt><dd className="mt-0.5 text-[var(--color-on-surface)]">{article.pages}</dd></div>}
              {article.doi && (
                <div>
                  <dt className="text-[var(--color-on-surface-muted)]">DOI</dt>
                  <dd className="mt-0.5 break-words">
                    <a href={`https://doi.org/${article.doi.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "")}`} target="_blank" rel="noopener noreferrer" className="font-mono text-[var(--color-primary)] hover:underline">{article.doi}</a>
                  </dd>
                </div>
              )}
            </dl>
          </section>
        </aside>
      </main>
    </div>
  );
}

export default function ArticlePage({ params }: { params: Promise<{ articleId: string }> }) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <Suspense
          fallback={
            <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8" aria-hidden="true">
              <div className="h-4 w-24 animate-pulse rounded bg-[var(--color-surface-subtle)]" />
              <div className="mt-4 h-10 w-3/4 animate-pulse rounded bg-[var(--color-surface-subtle)]" />
              <div className="mt-4 h-5 w-1/3 animate-pulse rounded bg-[var(--color-surface-subtle)]" />
            </div>
          }
        >
          <ArticleContent params={params} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  );
}
