import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft, ArrowUpRight, BookOpen, Check } from "lucide-react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";
import { JournalConfigurationForm } from "@/components/cms/journal-configuration-form";
import { CmsSidebar } from "@/components/cms/cms-sidebar";
import { JournalIssues } from "@/components/cms/journal-issues";
import { JournalEditorialBoardManager } from "@/components/cms/journal-editorial-board";
import { JournalContactInbox, JournalHomepageArticleManager, JournalSpecialIssueManager } from "@/components/cms/journal-front-content";
import { SectionTabs } from "@/components/cms/section-tabs";

type JournalTab = "settings" | "homepage" | "issues" | "board" | "special-issues" | "messages";

async function JournalConfiguration({
  params,
  searchParams,
}: {
  params: Promise<{ journalId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const { journalId } = await params;
  const { tab: tabParam } = await searchParams;
  const tab = (["settings", "homepage", "issues", "board", "special-issues", "messages"] as JournalTab[]).includes(tabParam as JournalTab)
    ? (tabParam as JournalTab)
    : "settings";
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms/journals");

  const [journal, editors, issues, publishedIssueArticles, assignableArticles, boardMembers, boardAccounts, activeQueue, openReviews, auditEvents, homepageArticles, specialIssues, contactMessages] = await Promise.all([
    db.journal.findUnique({ where: { id: journalId } }),
    db.user.findMany({
      where: { role: { in: ["EDITOR", "ADMIN", "SUPER_ADMIN"] } },
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
    db.issue.findMany({
      where: { journalId },
      orderBy: [{ year: "desc" }, { volume: "desc" }, { number: "desc" }],
      include: { _count: { select: { articles: true } } },
    }),
    db.article.groupBy({
      by: ["issueId"],
      where: { journalId, status: "PUBLISHED", issueId: { not: null } },
      _count: { _all: true },
    }),
    db.article.findMany({
      where: {
        journalId,
        OR: [
          { status: { in: ["ACCEPTED", "READY_FOR_PRODUCTION", "PUBLISHED"] } },
          { issueId: { not: null } },
        ],
      },
      orderBy: { updatedAt: "desc" },
      select: { id: true, title: true, status: true, issueId: true },
    }),
    db.journalBoardMember.findMany({
      where: { journalId },
      orderBy: [{ isActive: "desc" }, { sortOrder: "asc" }, { name: "asc" }],
    }),
    db.user.findMany({
      where: { role: { in: ["REVIEWER", "EDITOR", "ADMIN", "SUPER_ADMIN"] } },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true, role: true },
    }),
    db.article.count({
      where: { journalId, status: { notIn: ["PUBLISHED", "REJECTED", "WITHDRAWN"] } },
    }),
    db.reviewerAssignment.count({
      where: { article: { journalId }, status: { in: ["INVITED", "ACCEPTED"] } },
    }),
    db.auditEvent.findMany({
      where: { targetType: "Journal", targetId: journalId },
      orderBy: { sequence: "desc" },
      take: 4,
      select: { id: true, action: true, description: true, actorName: true, occurredAt: true },
    }),
    db.article.findMany({
      where: { journalId, status: "PUBLISHED" },
      orderBy: [{ isHomepageFeatured: "desc" }, { homepageSortOrder: "asc" }, { publishedAt: "desc" }],
      select: { id: true, title: true, publishedAt: true, isHomepageFeatured: true, homepageSortOrder: true },
    }),
    db.journalSpecialIssue.findMany({
      where: { journalId },
      orderBy: [{ sortOrder: "asc" }, { updatedAt: "desc" }],
      include: { guestEditors: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] } },
    }),
    db.journalContactMessage.findMany({
      where: { journalId },
      orderBy: { createdAt: "desc" },
    }),
  ]);
  if (!journal) notFound();
  const publishedArticleCounts = new Map(
    publishedIssueArticles.flatMap((issue) => issue.issueId ? [[issue.issueId, issue._count._all] as const] : []),
  );

  const accentHex =
    JOURNAL_ACCENTS_BY_SLUG[journal.slug as JournalSlug] ?? journal.accentHex;
  const currentIssue = issues[0];

  return (
    <div className="min-h-screen bg-[var(--color-surface)] lg:flex">
      <CmsSidebar user={{ name: session.name, role: session.role }} active="journals" />
      <main className="mx-auto w-full max-w-7xl min-w-0 p-4 md:p-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-outline-variant)] pb-5">
          <div className="flex min-w-0 items-center gap-4">
            <Link
              href="/cms/journals"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-outline-variant)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
              aria-label="Back to journals"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-sm bg-[var(--color-surface-subtle)] px-2 py-1 font-mono text-xs font-semibold text-[var(--color-primary)]">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: accentHex }} />
                  {journal.code}{journal.issn ? ` · ISSN ${journal.issn}` : ""}
                </span>
                {journal.accessModel && <span className="rounded-sm bg-[var(--color-success-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-success-container)]">{journal.accessModel}</span>}
              </div>
              <h1 className="mt-2 truncate font-serif text-2xl font-semibold text-[var(--color-primary)]">{journal.name}</h1>
              <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Journal configuration · {journal.slug}</p>
            </div>
          </div>
          <Link
            href={`/${journal.slug}`}
            className="inline-flex items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
          >
            <BookOpen className="h-4 w-4" /> Preview public page <ArrowUpRight className="h-4 w-4" />
          </Link>
        </header>
        <div className="mb-5 flex items-center gap-2 text-sm text-[var(--color-on-surface-muted)]">
          <Check className="h-4 w-4 text-[var(--color-success)]" />
          Changes save directly to the journal record and public catalog.
        </div>
        <SectionTabs
          tabs={[
            { key: "settings", label: "Settings" },
            { key: "homepage", label: "Homepage" },
            { key: "issues", label: "Issues", count: issues.length },
            { key: "board", label: "Editorial board", count: boardMembers.filter((m) => m.isActive).length },
            { key: "special-issues", label: "Special issues", count: specialIssues.length },
            { key: "messages", label: "Messages", count: contactMessages.filter((m) => m.status === "NEW").length },
          ]}
        />

        {tab === "settings" && (
          <JournalConfigurationForm
            editors={editors}
            snapshot={{
              activeQueue,
              openReviews,
              activeBoardMembers: boardMembers.filter((member) => member.isActive).length,
              currentIssue: currentIssue ? `Vol. ${currentIssue.volume} · No. ${currentIssue.number} (${currentIssue.year})` : "No issue recorded",
            }}
            auditEvents={auditEvents.map((event) => ({
              ...event,
              occurredAt: event.occurredAt.toISOString(),
            }))}
            journal={{
              id: journal.id,
              code: journal.code,
              slug: journal.slug,
              name: journal.name,
              shortName: journal.shortName,
              tagline: journal.tagline,
              issn: journal.issn,
              discipline: journal.discipline,
              frequency: journal.frequency,
              accessModel: journal.accessModel,
              apcAmountCents: journal.apcAmountCents,
              description: journal.description,
              aboutAims: journal.aboutAims,
              aboutScope: journal.aboutScope,
              editorialPolicy: journal.editorialPolicy,
              peerReviewPolicy: journal.peerReviewPolicy,
              ethicsPolicy: journal.ethicsPolicy,
              copyrightPolicy: journal.copyrightPolicy,
              licensePolicy: journal.licensePolicy,
              waiverPolicy: journal.waiverPolicy,
              dataAvailabilityPolicy: journal.dataAvailabilityPolicy,
              authorGuidelines: journal.authorGuidelines,
              reviewerGuidelines: journal.reviewerGuidelines,
              coverImageUrl: journal.coverImageUrl,
              editorialEmail: journal.editorialEmail,
              productionEmail: journal.productionEmail,
              contactPhone: journal.contactPhone,
              contactAddress: journal.contactAddress,
              contactResponseTime: journal.contactResponseTime,
              contactIntroduction: journal.contactIntroduction,
              editorialContactDescription: journal.editorialContactDescription,
              productionContactDescription: journal.productionContactDescription,
              homeFeaturedHeading: journal.homeFeaturedHeading,
              homeFeaturedSubtitle: journal.homeFeaturedSubtitle,
              homeSpecialIssuesHeading: journal.homeSpecialIssuesHeading,
              homeSpecialIssuesSubtitle: journal.homeSpecialIssuesSubtitle,
              homeContactSubtitle: journal.homeContactSubtitle,
              homeManagingEditorName: journal.homeManagingEditorName,
              homeSubmissionPrompt: journal.homeSubmissionPrompt,
              citeScore: journal.citeScore,
              impactFactor: journal.impactFactor,
              indexingServices: await db.journalIndexingService.findMany({ where: { journalId }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
              researchAreas: await db.journalResearchArea.findMany({ where: { journalId }, orderBy: [{ sortOrder: "asc" }, { title: "asc" }] }),
              metrics: await db.journalMetric.findMany({ where: { journalId }, orderBy: [{ sortOrder: "asc" }, { label: "asc" }] }),
              editorId: journal.editorId,
              accentHex,
            }}
          />
        )}

        {tab === "homepage" && (
          <JournalHomepageArticleManager
            journalId={journal.id}
            articles={homepageArticles.map((article) => ({
              ...article,
              publishedAt: article.publishedAt?.toISOString() ?? null,
            }))}
          />
        )}

        {tab === "issues" && (
          <JournalIssues
            journalId={journal.id}
            articles={assignableArticles}
            issues={issues.map((issue) => ({
              id: issue.id,
              volume: issue.volume,
              number: issue.number,
              year: issue.year,
              title: issue.title,
              status: issue.status,
              publishedAt: issue.publishedAt?.toISOString().slice(0, 10) ?? null,
              articleCount: issue._count.articles,
              publishedArticleCount: publishedArticleCounts.get(issue.id) ?? 0,
            }))}
          />
        )}

        {tab === "board" && (
          <JournalEditorialBoardManager
            journalId={journal.id}
            members={boardMembers}
            accounts={boardAccounts}
          />
        )}

        {tab === "special-issues" && (
          <JournalSpecialIssueManager
            journalId={journal.id}
            issues={issues.map((issue) => ({
              id: issue.id,
              title: issue.title || `Volume ${issue.volume}, Issue ${issue.number} (${issue.year})`,
            }))}
            items={specialIssues.map((item) => ({
              ...item,
              submissionDeadline: item.submissionDeadline?.toISOString() ?? null,
              guestEditors: item.guestEditors.map((editor) => ({
                name: editor.name,
                institution: editor.institution,
                biography: editor.biography,
              })),
            }))}
          />
        )}

        {tab === "messages" && (
          <JournalContactInbox
            journalId={journal.id}
            messages={contactMessages.map((message) => ({
              ...message,
              createdAt: message.createdAt.toISOString(),
            }))}
          />
        )}
      </main>
    </div>
  );
}

export default function CmsJournalConfigurationPage({
  params,
  searchParams,
}: {
  params: Promise<{ journalId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense fallback={<div className="mx-auto min-h-64 max-w-5xl p-8" aria-label="Loading journal configuration" />}>
      <JournalConfiguration params={params} searchParams={searchParams} />
    </Suspense>
  );
}
