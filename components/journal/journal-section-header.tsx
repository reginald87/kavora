"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { JournalSubHeader } from "@/components/journal/journal-subheader";

type Props = {
  journal: { slug: string; code: string; name: string; description: string | null; issn: string | null; accessModel: string | null };
  labels?: Partial<Record<string, string>>;
};

export function JournalSectionHeader({ journal, labels }: Props) {
  const l = {
    home: "Home", journals: "Journals", submit: "Submit Your Paper", journalHome: "Journal Home", infoFallback: "Journal Information", infoFallbackDesc: "Journal information and resources.",
    articles: "Articles & Issues", articlesSummary: "Browse published articles and issues from this journal.",
    specialIssues: "Special Issues & Calls for Papers", specialIssuesSummary: "Explore special-issue calls and published collections.",
    about: "About & Aims/Scope", aboutSummary: "Learn about the journal's aims, scope, and publishing policies.",
    editorialBoard: "Editorial Board", editorialBoardSummary: "Meet the editors and public editorial board members.",
    contact: "Contact Editorial Office", contactSummary: "Contact the editorial office with journal-related enquiries.",
    forAuthors: "For Authors", forAuthorsSummary: "Submission guidance for authors considering this journal.",
    forReviewers: "For Reviewers", forReviewersSummary: "Reviewer guidance and information for this journal.",
    tabArticles: "Articles & Issues", tabSpecialIssues: "Special Issues", tabAimsScope: "Aims & Scope", tabEditorialBoard: "Editorial Board", tabContact: "Contact Office",
    ...(labels || {}),
  };
  const sections = [
    { segment: "/archives", label: l.articles, summary: l.articlesSummary },
    { segment: "/special-issues", label: l.specialIssues, summary: l.specialIssuesSummary },
    { segment: "/about", label: l.about, summary: l.aboutSummary },
    { segment: "/editorial-board", label: l.editorialBoard, summary: l.editorialBoardSummary },
    { segment: "/contact", label: l.contact, summary: l.contactSummary },
    { segment: "/for-authors", label: l.forAuthors, summary: l.forAuthorsSummary },
    { segment: "/for-reviewers", label: l.forReviewers, summary: l.forReviewersSummary },
  ] as const;
  const pathname = usePathname();
  const section = sections.find(({ segment }) => pathname === `/${journal.slug}${segment}`);
  const title = section?.label ?? l.infoFallback;
  const description = section?.segment === "/about" ? (journal.description ?? section.summary) : (section?.summary ?? journal.description ?? l.infoFallbackDesc);

  return (
    <>
      <nav aria-label="Breadcrumb" className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
        <ol className="container-page flex flex-wrap items-center gap-2 py-3 text-sm text-[var(--color-on-surface-muted)]">
          <li><Link href="/" className="hover:text-[var(--color-primary)] hover:underline">{l.home}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href="/journals" className="hover:text-[var(--color-primary)] hover:underline">{l.journals}</Link></li>
          <li aria-hidden="true">/</li>
          <li><Link href={`/${journal.slug}`} className="hover:text-[var(--color-primary)] hover:underline">{journal.code}</Link></li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-[var(--color-primary)]">{title}</li>
        </ol>
      </nav>

      <section className="border-b border-[var(--color-outline-variant)] bg-[var(--journal-accent)] py-8 text-[var(--color-on-primary)] lg:py-10">
        <div className="container-page flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex max-w-3xl flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {journal.accessModel && (
                <span className="rounded-full bg-[var(--color-success-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-success-container)]">{journal.accessModel}</span>
              )}
              <span className="rounded-[var(--radius-badge)] bg-[var(--color-surface-card)] px-3 py-1 font-mono text-xs font-medium tabular-nums text-[var(--color-on-surface)]">
                {journal.code}{journal.issn ? ` - ISSN ${journal.issn}` : ""}
              </span>
              <span className="text-xs font-semibold text-[var(--color-on-primary)]">{journal.name}</span>
            </div>
            <h1 className="text-balance font-serif text-3xl font-bold leading-tight md:text-4xl">{title}</h1>
            <p className="max-w-prose text-pretty text-sm leading-6 text-[var(--color-on-primary)]/90 md:text-base md:leading-7">{description}</p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link href="/submit" className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-on-primary)]">{l.submit}</Link>
            <Link href={`/${journal.slug}`} className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-surface-card)] px-5 py-2 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">{l.journalHome}</Link>
          </div>
        </div>
      </section>

      <JournalSubHeader journal={journal} labels={{ articles: l.tabArticles, specialIssues: l.tabSpecialIssues, aimsScope: l.tabAimsScope, editorialBoard: l.tabEditorialBoard, contact: l.tabContact }} />
    </>
  );
}
