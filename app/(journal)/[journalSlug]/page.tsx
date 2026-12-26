import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/lib/queries/journals";
import { JournalHome } from "@/components/journal/journal-home";

async function JournalHomeContent({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const journal = await getJournalBySlug(journalSlug);
  if (!journal) notFound();

  return <JournalHome journal={journal} />;
}

export default function JournalHomePage({ params }: { params: Promise<{ journalSlug: string }> }) {
  return (
    <Suspense
      fallback={
        <div aria-hidden="true">
          <div className="h-10 w-full animate-pulse bg-[var(--color-surface-subtle)]" />
          <div className="mx-auto mt-6 max-w-7xl px-4">
            <div className="h-48 w-full animate-pulse rounded bg-[var(--color-surface-subtle)]" />
          </div>
        </div>
      }
    >
      <JournalHomeContent params={params} />
    </Suspense>
  );
}
