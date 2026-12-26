import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/lib/queries/journals";

export default async function ForReviewersPage({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const journal = await getJournalBySlug(journalSlug);
  if (!journal) notFound();

  return (
    <div className="container-page space-y-6 py-10 md:py-12">
      <section className="max-w-4xl rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 md:p-8">
        <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">Reviewer Guidelines</h2>
        {journal.reviewerGuidelines ? (
          <div className="mt-4 whitespace-pre-wrap text-base leading-7 text-[var(--color-on-surface)]">{journal.reviewerGuidelines}</div>
        ) : (
          <p className="mt-3 text-base leading-7 text-[var(--color-on-surface-muted)]">Reviewer guidelines for this journal have not been published yet.</p>
        )}
        {journal.peerReviewPolicy && (
          <div className="mt-6 border-t border-[var(--color-outline-variant)] pt-5">
            <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Peer-review policy</h3>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{journal.peerReviewPolicy}</p>
          </div>
        )}
      </section>
    </div>
  );
}
