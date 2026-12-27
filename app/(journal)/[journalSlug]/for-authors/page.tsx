import Link from "next/link";
import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/lib/queries/journals";
import { getSiteContentMap } from "@/lib/queries/site-content";

export default async function JournalForAuthorsPage({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const [journal, c] = await Promise.all([getJournalBySlug(journalSlug), getSiteContentMap()]);
  if (!journal) notFound();

  return (
    <div className="container-page space-y-6 py-10 md:py-12">
      <section className="max-w-4xl rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 md:p-8">
        <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{c.forAuthorsTitle}</h2>
        {journal.authorGuidelines ? (
          <div className="mt-4 whitespace-pre-wrap text-base leading-7 text-[var(--color-on-surface)]">{journal.authorGuidelines}</div>
        ) : (
          <p className="mt-3 text-base leading-7 text-[var(--color-on-surface-muted)]">{c.forAuthorsIntro}</p>
        )}
        <Link href="/submit" className="mt-6 inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
          {c.forAuthorsCta}
        </Link>
      </section>
    </div>
  );
}
