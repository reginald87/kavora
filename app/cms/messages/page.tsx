import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CmsSidebar } from "@/components/cms/cms-sidebar";
import { SectionTabs } from "@/components/cms/section-tabs";
import { JournalMessageCard, PublisherMessageCard } from "@/components/cms/contact-message-manager";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSiteContentMap } from "@/lib/queries/site-content";

function formatDate(value: Date) {
  return value.toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

async function MessagesContent({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; journal?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");

  const { tab = "publisher", journal: journalFilter } = await searchParams;
  const activeTab = tab === "journals" ? "journals" : "publisher";

  const [publisherMessages, journalMessages, journals, c] = await Promise.all([
    db.publisherContactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    db.journalContactMessage.findMany({
      where: journalFilter ? { journalId: journalFilter } : undefined,
      include: { journal: { select: { id: true, name: true, code: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    db.journal.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, code: true } }),
    getSiteContentMap(),
  ]);

  const publisherNew = publisherMessages.filter((m) => m.status === "NEW").length;
  const journalNew = journalMessages.filter((m) => m.status === "NEW").length;

  return (
    <div className="min-h-screen bg-[var(--color-surface)] lg:flex">
      <CmsSidebar user={{ name: session.name, role: session.role }} active="messages" labels={{ workspace: c.cmsWorkspaceLabel, websiteContent: c.cmsWebsiteContentLabel, administration: c.cmsAdministrationLabel, overview: c.cmsOverviewLabel, manuscripts: c.cmsManuscriptsLabel, publisherPages: c.cmsPublisherPagesLabel, contactMessages: c.cmsContactMessagesLabel, journalPages: c.cmsJournalPagesLabel, people: c.cmsPeopleLabel, finance: c.cmsFinanceLabel, systemLog: c.cmsSystemLogLabel, viewPublicPortal: c.cmsViewPublicPortalLabel, signOut: c.cmsSignOutLabel, brandTitle: c.cmsBrandTitle, brandSubtitle: c.cmsBrandSubtitle, navLabel: c.cmsNavLabel }} />
      <main className="mx-auto w-full max-w-7xl min-w-0 p-4 md:p-8">
        <header className="mb-6 border-b border-[var(--color-outline-variant)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">{c.cmsMessagesEyebrow}</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[var(--color-primary)]">{c.cmsMessagesTitle}</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.cmsMessagesIntro}</p>
        </header>

        <SectionTabs
          tabs={[
            { key: "publisher", label: c.cmsMessagesPublisherTab, count: publisherNew },
            { key: "journals", label: c.cmsMessagesJournalsTab, count: journalNew },
          ]}
        />

        {activeTab === "publisher" ? (
          <section className="space-y-4">
            <p className="text-sm text-[var(--color-on-surface-muted)]">{publisherMessages.length} {c.cmsMessagesPublisherCount}</p>
            {publisherMessages.length === 0 ? (
              <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8 text-center text-sm text-[var(--color-on-surface-muted)] shadow-[var(--shadow-card)]">{c.cmsMessagesNoPublisher}</div>
            ) : (
              <div className="grid gap-4">{publisherMessages.map((message) => (
                <PublisherMessageCard
                  key={message.id}
                  message={{
                    id: message.id,
                    name: message.name,
                    email: message.email,
                    subject: message.subject,
                    category: message.category,
                    message: message.message,
                    status: message.status,
                    replyMessage: message.replyMessage,
                    createdAt: formatDate(message.createdAt),
                  }}
                />
              ))}</div>
            )}
          </section>
        ) : (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-[var(--color-on-surface-muted)]">{journalMessages.length} {c.cmsMessagesJournalCount}</p>
              <form method="get" className="flex flex-wrap items-center gap-2">
                <input type="hidden" name="tab" value="journals" />
                <label className="sr-only" htmlFor="journal-filter">{c.cmsMessagesFilterJournal}</label>
                <select id="journal-filter" name="journal" defaultValue={journalFilter ?? ""} className="h-10 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 text-sm text-[var(--color-on-surface)]">
                  <option value="">{c.cmsMessagesAllJournals}</option>
                  {journals.map((j) => <option key={j.id} value={j.id}>{j.code} - {j.name}</option>)}
                </select>
                <button type="submit" className="inline-flex h-10 items-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]">{c.journalsApplyFiltersLabel}</button>
              </form>
            </div>
            {journalMessages.length === 0 ? (
              <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8 text-center text-sm text-[var(--color-on-surface-muted)] shadow-[var(--shadow-card)]">{c.cmsMessagesNoJournal}</div>
            ) : (
              <div className="space-y-6">
                {journals
                  .filter((j) => !journalFilter || j.id === journalFilter)
                  .map((j) => {
                    const msgs = journalMessages.filter((m) => m.journalId === j.id);
                    if (msgs.length === 0) return null;
                    return (
                      <div key={j.id} className="space-y-3">
                        <div className="flex flex-wrap items-center gap-3">
                          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{j.name}</h2>
                          <span className="font-mono text-xs font-semibold text-[var(--color-on-surface-muted)]">{j.code}</span>
                          <span className="rounded-sm bg-[var(--color-primary-container)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--color-on-primary-container)]">{msgs.filter((m)=>m.status==="NEW").length} new</span>
                        </div>
                        <div className="grid gap-4">{msgs.map((message) => (
                          <JournalMessageCard
                            key={message.id}
                            journalId={j.id}
                            message={{
                              id: message.id,
                              name: message.name,
                              email: message.email,
                              subject: message.subject,
                              role: message.role,
                              message: message.message,
                              status: message.status,
                              replyMessage: message.replyMessage,
                              createdAt: formatDate(message.createdAt),
                            }}
                          />
                        ))}</div>
                      </div>
                    );
                  })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default function CmsMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; journal?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" />}>
      <MessagesContent searchParams={searchParams} />
    </Suspense>
  );
}