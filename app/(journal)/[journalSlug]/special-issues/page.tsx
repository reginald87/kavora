import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/lib/queries/journals";
import { getPublicSpecialIssuesByJournal } from "@/lib/queries/special-issues";
import { getSiteContentMap } from "@/lib/queries/site-content";

function formatDate(date: Date | null) {
  return date ? new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(date) : null;
}

function statusLabel(status: string, c: Record<string, string>) {
  if (status === "OPEN") return c.journalSpecialIssueOpen;
  if (status === "CLOSED") return c.journalSpecialIssueClosed;
  return c.journalSpecialIssuePublished;
}

async function SpecialIssuesContent({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const [journal, c] = await Promise.all([getJournalBySlug(journalSlug), getSiteContentMap()]);
  if (!journal) notFound();
  const specialIssues = await getPublicSpecialIssuesByJournal(journal.id);

  return (
    <div className="container-page space-y-8 py-10 md:py-12">
      <header>
        <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">
          {journal.homeSpecialIssuesHeading ?? c.journalSpecialIssuesTitle}
        </h2>
        {journal.homeSpecialIssuesSubtitle && <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--color-on-surface-muted)]">{journal.homeSpecialIssuesSubtitle}</p>}
      </header>

      {specialIssues.length > 0 ? (
        <div className="grid gap-5 md:grid-cols-2">
          {specialIssues.map((item) => (
            <article key={item.id} className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--color-primary-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">{statusLabel(item.status, c)}</span>
                {item.submissionDeadline && <span className="text-xs text-[var(--color-on-surface-muted)]">{c.journalSpecialIssuesDeadline} {formatDate(item.submissionDeadline)}</span>}
              </div>
              <div>
                <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">
                  <Link href={`/${journal.slug}/special-issues/${item.slug}`} className="hover:underline">{item.title}</Link>
                </h3>
                {item.summary && <p className="mt-2 text-sm leading-6 text-[var(--color-on-surface-muted)]">{item.summary}</p>}
              </div>
              {item.guestEditors.length > 0 && (
                <div>
                  <h4 className="text-xs font-semibold uppercase tracking-wide text-[var(--color-on-surface-muted)]">{c.journalSpecialIssuesGuestEditors}</h4>
                  <ul className="mt-2 space-y-1 text-sm">
                    {item.guestEditors.map((editor) => <li key={editor.id}>{editor.name}{editor.institution ? ` - ${editor.institution}` : ""}</li>)}
                  </ul>
                </div>
              )}
              {item.issue?.status === "PUBLISHED" && (
                <p className="text-sm text-[var(--color-on-surface-muted)]">
                  {c.journalSpecialIssuesRelatedIssue}: Volume {item.issue.volume}, Issue {item.issue.number} ({item.issue.year})
                </p>
              )}
              <Link href={`/${journal.slug}/special-issues/${item.slug}`} className="mt-auto text-sm font-semibold text-[var(--color-primary)] hover:underline">
                {c.journalSpecialIssuesViewDetails} →
              </Link>
            </article>
          ))}
        </div>
      ) : (
        <section className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8 md:p-10">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">{c.journalSpecialIssuesNoListings}</p>
          <h3 className="mt-2 font-serif text-2xl font-semibold text-[var(--color-primary)]">{c.journalSpecialIssuesNoneTitle}</h3>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-[var(--color-on-surface-muted)]">{c.journalSpecialIssuesNoneBody}</p>
          {journal.editorialEmail && (
            <a href={`mailto:${journal.editorialEmail}`} className="mt-6 inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
              {c.journalSpecialIssuesContactOffice}
            </a>
          )}
        </section>
      )}
    </div>
  );
}

export default function SpecialIssuesPage({ params }: { params: Promise<{ journalSlug: string }> }) {
  return (
    <Suspense fallback={<div className="container-page py-12" aria-hidden="true"><div className="h-40 animate-pulse rounded bg-[var(--color-surface-subtle)]" /></div>}>
      <SpecialIssuesContent params={params} />
    </Suspense>
  );
}
