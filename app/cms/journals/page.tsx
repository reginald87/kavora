import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";
import { CmsJournalsDirectory } from "@/components/cms/journals-directory";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { cmsSidebarLabels } from "@/lib/cms/labels";

async function JournalsContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const canManage = session.role === "ADMIN" || session.role === "SUPER_ADMIN";
  const [journals, activeCounts, editors, c] = await Promise.all([
    db.journal.findMany({
      orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
      include: { editor: { select: { name: true } } },
    }),
    db.article.groupBy({
      by: ["journalId"],
      where: { status: { not: "PUBLISHED" } },
      _count: { _all: true },
    }),
    canManage
      ? db.user.findMany({
          where: { role: { in: ["EDITOR", "ADMIN", "SUPER_ADMIN"] } },
          orderBy: { name: "asc" },
          select: { id: true, name: true },
        })
      : Promise.resolve([]),
    getSiteContentMap(),
  ]);
  const activeCountsByJournal = new Map(activeCounts.map((item) => [item.journalId, item._count._all]));

  return (
    <CmsJournalsDirectory
      user={{ name: session.name, role: session.role }}
      canManage={canManage}
      editors={editors}
      journals={journals.map((journal) => ({
        id: journal.id,
        slug: journal.slug,
        code: journal.code,
        name: journal.name,
        shortName: journal.shortName,
        issn: journal.issn,
        discipline: journal.discipline,
        frequency: journal.frequency,
        accessModel: journal.accessModel,
        apcAmountCents: journal.apcAmountCents,
        accentHex: JOURNAL_ACCENTS_BY_SLUG[journal.slug as JournalSlug] ?? journal.accentHex,
        editorName: journal.editor?.name ?? null,
        hasPeerReviewPolicy: Boolean(journal.peerReviewPolicy),
        activeCount: activeCountsByJournal.get(journal.id) ?? 0,
      }))}
      sidebarLabels={cmsSidebarLabels(c)}
    />
  );
}

export default function CmsJournalsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" aria-label="Loading journals" />}>
      <JournalsContent />
    </Suspense>
  );
}
