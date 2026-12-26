import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/lib/queries/journals";
import { JournalContactBlock } from "@/components/journal/journal-contact-block";

async function JournalContactContent({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const journal = await getJournalBySlug(journalSlug);
  if (!journal) notFound();
  return <JournalContactBlock journal={journal} />;
}

export default function JournalContactPage({ params }: { params: Promise<{ journalSlug: string }> }) {
  return (
    <div className="px-4 py-12 md:px-6 lg:px-8">
      <Suspense
        fallback={
          <div className="mx-auto max-w-4xl" aria-hidden="true">
            <div className="h-2.5 w-full animate-pulse rounded bg-[var(--color-surface-subtle)]" />
            <div className="mt-6 h-10 w-2/3 max-w-full animate-pulse rounded bg-[var(--color-surface-subtle)]" />
            <div className="mt-8 h-48 w-full animate-pulse rounded bg-[var(--color-surface-subtle)]" />
          </div>
        }
      >
        <JournalContactContent params={params} />
      </Suspense>
    </div>
  );
}
