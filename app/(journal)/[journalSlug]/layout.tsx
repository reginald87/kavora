import { Suspense } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getJournalBySlug, getJournals } from "@/lib/queries/journals";
import { SiteHeader } from "@/components/shared/site-header";
import { SiteFooter } from "@/components/shared/site-footer";
import { JournalNavGate } from "@/components/journal/journal-nav-gate";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";

async function JournalFooter({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  return <SiteFooter journalSlug={journalSlug} />;
}

export async function generateStaticParams() {
  const journals = await getJournals();
  return journals.map((j) => ({ journalSlug: j.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ journalSlug: string }>;
}): Promise<Metadata> {
  const { journalSlug } = await params;
  const journal = await getJournalBySlug(journalSlug);
  if (!journal) return { title: "Journal not found" };
  return {
    title: { default: journal.code, template: `%s | ${journal.code} | Kavora` },
    description: journal.description ?? undefined,
  };
}

async function JournalChrome({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const journal = await getJournalBySlug(journalSlug);
  if (!journal) notFound();

  const canonicalAccent =
    JOURNAL_ACCENTS_BY_SLUG[journalSlug as JournalSlug] ??
    (/^#[0-9a-fA-F]{6}$/.test(journal.accentHex) ? journal.accentHex : "#1b3a5c");

  return (
    <>
      <style>{`:root{--journal-accent:${canonicalAccent}}`}</style>
      <Suspense fallback={null}>
        <JournalNavGate
          journal={{
            slug: journal.slug,
            code: journal.code,
            name: journal.name,
            description: journal.description,
            issn: journal.issn,
            accessModel: journal.accessModel,
          }}
        />
      </Suspense>
    </>
  );
}

export default function JournalLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ journalSlug: string }>;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <Suspense
        fallback={
          <div className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]" aria-hidden="true">
            <div className="container-page h-12" />
          </div>
        }
      >
        <JournalChrome params={params} />
      </Suspense>
      <main className="flex-1">{children}</main>
      <Suspense fallback={<div className="mt-auto h-32 bg-[var(--color-primary)]" aria-hidden="true" />}>
        <JournalFooter params={params} />
      </Suspense>
    </div>
  );
}
