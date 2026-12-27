import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";
import { CmsDashboard } from "@/components/cms/cms-dashboard";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { cmsSidebarLabels } from "@/lib/cms/labels";

async function CmsContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const canViewAuditLog = session.role === "ADMIN" || session.role === "SUPER_ADMIN";
  const [journals, activeArticles, publishedArticles, users, recentArticles, pendingInvoices, recentAuditEvents, c] = await Promise.all([
    db.journal.findMany({
      orderBy: { sortOrder: "asc" },
      include: { _count: { select: { articles: true } } },
    }),
    db.article.count({ where: { status: { not: "PUBLISHED" } } }),
    db.article.count({ where: { status: "PUBLISHED" } }),
    db.user.count(),
    db.article.findMany({
      take: 12,
      orderBy: [{ updatedAt: "desc" }],
      include: { journal: true },
    }),
    canViewAuditLog
      ? db.invoice.aggregate({
          where: { status: "PENDING" },
          _sum: { netAmountCents: true },
          _count: { _all: true },
        })
      : Promise.resolve(null),
    canViewAuditLog
      ? db.auditEvent.findMany({
          take: 3,
          orderBy: { sequence: "desc" },
          select: {
            id: true,
            occurredAt: true,
            category: true,
            action: true,
            description: true,
            actorName: true,
          },
        })
      : Promise.resolve([]),
    getSiteContentMap(),
  ]);

  return (
    <CmsDashboard
      user={{ name: session.name, role: session.role }}
      journals={journals.map((journal) => ({
        id: journal.id,
        slug: journal.slug,
        code: journal.code,
        name: journal.name,
        issn: journal.issn,
        accentHex: JOURNAL_ACCENTS_BY_SLUG[journal.slug as JournalSlug] ?? journal.accentHex,
        activeCount: journal._count.articles,
      }))}
      manuscripts={recentArticles.map((article) => ({
        id: article.id,
        title: article.title,
        status: article.status,
        articleType: article.articleType,
        authors: (JSON.parse(article.authors) as string[]).join(", "),
        journalCode: article.journal.code,
        journalName: article.journal.name,
        accentHex: JOURNAL_ACCENTS_BY_SLUG[article.journal.slug as JournalSlug] ?? article.journal.accentHex,
      }))}
      metrics={{ active: activeArticles, published: publishedArticles, users }}
      billing={{
        pendingCents: pendingInvoices?._sum.netAmountCents ?? null,
        pendingCount: pendingInvoices?._count._all ?? null,
      }}
      auditEvents={recentAuditEvents.map((event) => ({
        ...event,
        occurredAt: event.occurredAt.toISOString(),
      }))}
      sidebarLabels={cmsSidebarLabels(c)}
    />
  );
}

export default function CmsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" aria-label="Loading CMS" />}>
      <CmsContent />
    </Suspense>
  );
}
