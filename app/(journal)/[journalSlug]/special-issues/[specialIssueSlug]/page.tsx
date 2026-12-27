import { Suspense } from "react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { getJournalBySlug } from "@/lib/queries/journals";
import { getPublicSpecialIssueBySlug } from "@/lib/queries/special-issues";
import { getSiteContentMap } from "@/lib/queries/site-content";

function statusLabel(status: string, c: Record<string, string>) {
  if (status === "OPEN") return c.journalSpecialIssueOpen;
  if (status === "CLOSED") return c.journalSpecialIssueClosed;
  return c.journalSpecialIssuePublished;
}

async function SpecialIssueDetailContent({ journalSlug, specialIssueSlug }: { journalSlug: string; specialIssueSlug: string }) {
  const [journal, c] = await Promise.all([getJournalBySlug(journalSlug), getSiteContentMap()]);
  if (!journal) notFound();
  const item = await getPublicSpecialIssueBySlug(journal.id, specialIssueSlug);
  if (!item) notFound();
  const deadline = item.submissionDeadline ? new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "UTC" }).format(item.submissionDeadline) : null;

  return (
    <div className="container-page space-y-6 py-10 md:py-12">
      <Link href={`/${journal.slug}/special-issues`} className="text-sm font-semibold text-[var(--color-primary)] hover:underline">← {c.journalSpecialIssueAll}</Link>
      <article className="max-w-4xl rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 md:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-[var(--color-primary-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">{statusLabel(item.status, c)}</span>
          {deadline && <span className="text-xs text-[var(--color-on-surface-muted)]">{c.journalSpecialIssueSubmissionDeadline}: {deadline}</span>}
        </div>
        <h2 className="mt-4 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{item.title}</h2>
        {item.summary && <p className="mt-3 text-lg leading-7 text-[var(--color-on-surface-muted)]">{item.summary}</p>}
        {item.description && <div className="mt-6 whitespace-pre-wrap text-base leading-7 text-[var(--color-on-surface)]">{item.description}</div>}

        {item.guestEditors.length > 0 && (
          <section className="mt-8 border-t border-[var(--color-outline-variant)] pt-6">
            <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.journalSpecialIssueGuestEditors}</h3>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {item.guestEditors.map((editor) => (
                <div key={editor.id} className="rounded-[var(--radius-card)] bg-[var(--color-surface)] p-4">
                  <h4 className="font-semibold">{editor.name}</h4>
                  {editor.institution && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{editor.institution}</p>}
                  {editor.biography && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{editor.biography}</p>}
                </div>
              ))}
            </div>
          </section>
        )}

        {item.submissionInstructions && (
          <section className="mt-8 border-t border-[var(--color-outline-variant)] pt-6">
            <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.journalSpecialIssueInstructions}</h3>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{item.submissionInstructions}</p>
          </section>
        )}

        {item.issue?.status === "PUBLISHED" && (
          <Link href={`/${journal.slug}/archives#issue-${item.issue.id}`} className="mt-8 inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
            {c.journalSpecialIssueBrowse} Volume {item.issue.volume}, Issue {item.issue.number} ({item.issue.year})
          </Link>
        )}
        {item.status === "OPEN" && (
          <Link href={`/${journal.slug}/for-authors`} className="mt-8 inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
            {c.journalSpecialIssueReadAuthorInstructions}
          </Link>
        )}
      </article>
    </div>
  );
}

export default function SpecialIssueDetailPage({ params }: { params: Promise<{ journalSlug: string; specialIssueSlug: string }> }) {
  return (
    <Suspense fallback={<div className="container-page py-12" aria-hidden="true"><div className="h-48 animate-pulse rounded bg-[var(--color-surface-subtle)]" /></div>}>
      {params.then(({ journalSlug, specialIssueSlug }) => (
        <SpecialIssueDetailContent journalSlug={journalSlug} specialIssueSlug={specialIssueSlug} />
      ))}
    </Suspense>
  );
}
