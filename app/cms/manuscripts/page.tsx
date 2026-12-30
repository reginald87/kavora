import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";
import { CmsManuscriptsWorkflow } from "@/components/cms/manuscripts-workflow";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { cmsSidebarLabels } from "@/lib/cms/labels";

async function ManuscriptsContent({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const { page: pageParam } = await searchParams;
  const page = Math.max(1, Number(pageParam || "1") || 1);
  const pageSize = 20;
  const [journals, counts, total, articles, c] = await Promise.all([
    db.journal.findMany({
      orderBy: { sortOrder: "asc" },
      select: { id: true, slug: true, code: true, name: true },
    }),
    db.article.groupBy({ by: ["status"], _count: { _all: true } }),
    db.article.count({ where: { status: { not: "PUBLISHED" } } }),
    db.article.findMany({
      where: { status: { not: "PUBLISHED" } },
      orderBy: [{ submittedAt: "desc" }, { updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: {
        journal: { include: { editor: { select: { name: true } } } },
        _count: { select: { reviewerAssignments: true } },
      },
    }),
    getSiteContentMap(),
  ]);

  const countFor = (status: string) => counts.find((item) => item.status === status)?._count._all ?? 0;

  return (
    <CmsManuscriptsWorkflow
      user={{ name: session.name, role: session.role }}
      journals={journals.map((journal) => ({
        id: journal.id,
        slug: journal.slug,
        code: journal.code,
        name: journal.name,
        accentHex: JOURNAL_ACCENTS_BY_SLUG[journal.slug as JournalSlug] ?? "#1B3A5C",
      }))}
      manuscripts={articles.map((article) => ({
        id: article.id,
        title: article.title,
        authors: (JSON.parse(article.authors) as string[]).join(", "),
        status: article.status,
        submittedAt: (article.submittedAt ?? article.createdAt).toISOString().slice(0, 10),
        journalCode: article.journal.code,
        journalName: article.journal.name,
        accentHex: JOURNAL_ACCENTS_BY_SLUG[article.journal.slug as JournalSlug] ?? "#1B3A5C",
        editorName: article.journal.editor?.name ?? "Unassigned",
        reviewerCount: article._count.reviewerAssignments,
      }))}
      activeCount={total}
      metrics={{
        deskTriage: countFor("SUBMITTED"),
        inReview: countFor("UNDER_REVIEW"),
        revision: countFor("REVISION_REQUESTED") + countFor("REVISION"),
        production: countFor("READY_FOR_PRODUCTION"),
      }}
      sidebarLabels={cmsSidebarLabels(c)}
      pagination={{ page, pageSize, total }}
      basePath="/cms/manuscripts"
    />
  );
}

export default function CmsManuscriptsPage({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" aria-label="Loading manuscripts" />}>
      <ManuscriptsContent searchParams={searchParams} />
    </Suspense>
  );
}
