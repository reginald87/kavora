import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { cmsSidebarLabels } from "@/lib/cms/labels";
import { CmsArticlesWorkflow } from "@/components/cms/articles-workflow";

async function ArticlesContent({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const { page: pageParam, q = "" } = await searchParams;
  const page = Math.max(1, Number(pageParam || "1") || 1);
  const pageSize = 20;
  const where = { status: "PUBLISHED" as const, ...(q.trim() ? { OR: [{ title: { contains: q.trim() } }, { doi: { contains: q.trim() } }] } : {}) };

  const [journals, total, articles, c] = await Promise.all([
    db.journal.findMany({ orderBy: { sortOrder: "asc" }, select: { id: true, slug: true, code: true, name: true } }),
    db.article.count({ where }),
    db.article.findMany({
      where,
      orderBy: [{ publishedAt: "desc" }, { updatedAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
      include: { journal: { select: { slug: true, code: true, name: true } } },
    }),
    getSiteContentMap(),
  ]);

  return (
    <CmsArticlesWorkflow
      user={{ name: session.name, role: session.role }}
      journals={journals.map((journal) => ({ id: journal.id, code: journal.code, name: journal.name, accentHex: JOURNAL_ACCENTS_BY_SLUG[journal.slug as JournalSlug] ?? "#1B3A5C" }))}
      articles={articles.map((article) => ({
        id: article.id,
        title: article.title,
        authors: (JSON.parse(article.authors) as string[]).join(", "),
        doi: article.doi,
        publishedAt: article.publishedAt?.toISOString().slice(0, 10) ?? "",
        journalCode: article.journal.code,
        journalName: article.journal.name,
        accentHex: JOURNAL_ACCENTS_BY_SLUG[article.journal.slug as JournalSlug] ?? "#1B3A5C",
      }))}
      sidebarLabels={cmsSidebarLabels(c)}
      pagination={{ page, pageSize, total }}
      query={q}
    />
  );
}

export default function CmsArticlesPage({ searchParams }: { searchParams: Promise<{ page?: string; q?: string }> }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" />}>
      <ArticlesContent searchParams={searchParams} />
    </Suspense>
  );
}
