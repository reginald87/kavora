import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { ArrowRight, BookOpen } from "lucide-react";
import { ManuscriptSubmissionWizard } from "@/components/submission/manuscript-submission-wizard";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Submit a Manuscript",
  description: "Submit a manuscript to one of Kavora's peer-reviewed journals.",
};

async function SubmissionWizardContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "REVIEWER") redirect("/reviewer");

  const journalRecords = await db.journal.findMany({
    orderBy: { sortOrder: "asc" },
    select: {
      id: true,
      slug: true,
      code: true,
      name: true,
      issn: true,
      accentHex: true,
      apcAmountCents: true,
      peerReviewPolicy: true,
    },
  });

  const journals = journalRecords.map((journal) => ({
    id: journal.id,
    code: journal.code,
    name: journal.name,
    issn: journal.issn,
    accentHex: JOURNAL_ACCENTS_BY_SLUG[journal.slug as JournalSlug] ?? journal.accentHex,
    apcAmountCents: journal.apcAmountCents,
    peerReviewPolicy: journal.peerReviewPolicy,
  }));

  return (
    <div className="min-h-full bg-[var(--color-surface)]">
      <section className="border-b border-[var(--color-primary-hover)] bg-[var(--color-primary)] py-8 text-[var(--color-on-primary)] md:py-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-end justify-between gap-5 px-4 md:px-6 lg:px-8">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">Kavora Editorial Manager</p>
            <h1 className="mt-2 font-serif text-3xl font-bold md:text-4xl">Submit a manuscript</h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-on-primary)]/85">
              Complete the submission steps for your selected journal. Your manuscript file is private to authorized participants in the editorial process.
            </p>
          </div>
          <Link href="/for-authors" className="inline-flex items-center gap-2 rounded-[var(--radius-button)] border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-[var(--color-primary-hover)]">
            <BookOpen className="h-4 w-4" aria-hidden="true" /> Author guidelines <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>
      <div className="mx-auto max-w-7xl px-4 py-7 md:px-6 md:py-10 lg:px-8">
        {journals.length ? (
          <ManuscriptSubmissionWizard
            journals={journals}
            user={{ name: session.name, email: session.email }}
          />
        ) : (
          <p className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 text-sm text-[var(--color-on-surface-muted)]">
            No journals are currently accepting submissions. Please check again later or contact the publisher.
          </p>
        )}
      </div>
    </div>
  );
}

export default function SubmitManuscriptPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" aria-label="Loading submission form" />}>
      <SubmissionWizardContent />
    </Suspense>
  );
}
