import { redirect } from "next/navigation";
import { SectionTabs } from "@/components/cms/section-tabs";
import { JournalMessageCard, PublisherMessageCard } from "@/components/cms/contact-message-manager";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

function formatDate(value: Date) {
  return value.toLocaleString("en-US", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export default async function CmsMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string; journal?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");

  const { tab = "publisher", journal: journalFilter } = await searchParams;
  const activeTab = tab === "journals" ? "journals" : "publisher";

  const [publisherMessages, journalMessages, journals] = await Promise.all([
    db.publisherContactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
    db.journalContactMessage.findMany({
      where: journalFilter ? { journalId: journalFilter } : undefined,
      include: { journal: { select: { id: true, name: true, code: true } } },
      orderBy: { createdAt: "desc" },
      take: 200,
    }),
    db.journal.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { id: true, name: true, code: true } }),
  ]);

  const publisherNew = publisherMessages.filter((m) => m.status === "NEW").length;
  const journalNew = journalMessages.filter((m) => m.status === "NEW").length;

  return (
    <div className="space-y-6">
      <div>
        <p className="section-kicker">Website content</p>
        <h1 className="section-title">Contact messages</h1>
        <p className="section-copy mt-2">View messages sent from publisher and journal contact pages. Save a reply note and update status.</p>
      </div>

      <SectionTabs
        tabs={[
          { key: "publisher", label: "Publisher contact", count: publisherNew },
          { key: "journals", label: "Journal contact", count: journalNew },
        ]}
      />

      {activeTab === "publisher" ? (
        <section className="space-y-4">
          <p className="text-sm text-[var(--ink-muted)]">{publisherMessages.length} message(s) from the main Contact page.</p>
          {publisherMessages.length === 0 ? (
            <div className="editorial-card p-8 text-center text-[var(--ink-muted)]">No publisher contact messages yet.</div>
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
            <p className="text-sm text-[var(--ink-muted)]">{journalMessages.length} message(s) from journal contact pages.</p>
            <form method="get" className="flex items-center gap-2">
              <input type="hidden" name="tab" value="journals" />
              <select name="journal" defaultValue={journalFilter ?? ""} className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm">
                <option value="">All journals</option>
                {journals.map((j) => <option key={j.id} value={j.id}>{j.code} — {j.name}</option>)}
              </select>
              <button type="submit" className="secondary-button">Filter</button>
            </form>
          </div>
          {journalMessages.length === 0 ? (
            <div className="editorial-card p-8 text-center text-[var(--ink-muted)]">No journal contact messages yet.</div>
          ) : (
            <div className="space-y-6">
              {journals
                .filter((j) => !journalFilter || j.id === journalFilter)
                .map((j) => {
                  const msgs = journalMessages.filter((m) => m.journalId === j.id);
                  if (msgs.length === 0) return null;
                  return (
                    <div key={j.id} className="space-y-3">
                      <div className="flex items-center gap-3">
                        <h2 className="font-serif text-[1.35rem] text-[var(--ink)]">{j.name}</h2>
                        <span className="text-xs text-[var(--ink-muted)]">{j.code}</span>
                        <span className="rounded-md border border-[var(--border)] px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--ink-muted)]">{msgs.filter((m)=>m.status==="NEW").length} new</span>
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
    </div>
  );
}
