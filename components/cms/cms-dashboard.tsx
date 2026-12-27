"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  Archive,
  CheckCircle2,
  CreditCard,
  Download,
  Group,
  Search,
  ArrowUpRight,
} from "lucide-react";
import { CmsSidebar } from "@/components/cms/cms-sidebar";

type CmsArticle = {
  id: string;
  title: string;
  status: string;
  articleType: string;
  authors: string;
  journalCode: string;
  journalName: string;
  accentHex: string;
};

type CmsJournal = {
  id: string;
  slug: string;
  code: string;
  name: string;
  issn: string | null;
  accentHex: string;
  activeCount: number;
};

type CmsAuditEvent = {
  id: string;
  occurredAt: string;
  category: string;
  action: string;
  description: string;
  actorName: string;
};

function formatMoney(cents: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);
}

export function CmsDashboard({
  user,
  journals,
  manuscripts,
  metrics,
  billing,
  auditEvents,
  sidebarLabels,
}: {
  user: { name: string; role: string };
  journals: CmsJournal[];
  manuscripts: CmsArticle[];
  metrics: { active: number; published: number; users: number };
  billing: { pendingCents: number | null; pendingCount: number | null };
  auditEvents: CmsAuditEvent[];
  sidebarLabels?: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [journal, setJournal] = useState("ALL");
  const [stage, setStage] = useState("ALL");

  const filtered = useMemo(() => manuscripts.filter((article) => {
    const matchesJournal = journal === "ALL" || article.journalCode === journal;
    const matchesStage =
      stage === "ALL" ||
      (stage === "Desk Check" && article.status === "SUBMITTED") ||
      (stage === "Under Review" && article.status === "UNDER_REVIEW") ||
      (stage === "APC Pending" && (article.status === "ACCEPTED" || article.status === "READY_FOR_PRODUCTION"));
    const text = `${article.id} ${article.title} ${article.authors} ${article.journalCode}`.toLowerCase();
    return matchesJournal && matchesStage && (!query || text.includes(query.toLowerCase()));
  }), [manuscripts, journal, stage, query]);

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)] lg:flex">
      <CmsSidebar user={user} active="overview" manuscriptCount={metrics.active} journalCount={journals.length} labels={sidebarLabels} />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-4 md:px-6">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-on-surface-muted)]" />
              <input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search manuscripts, titles, authors..."
                className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-10 pr-3 text-sm"
              />
            </div>
            <select
              value={journal}
              onChange={(event) => setJournal(event.target.value)}
              className="h-10 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-3 text-sm"
            >
              <option value="ALL">All 9 Journals</option>
              {journals.map((item) => <option key={item.code} value={item.code}>{item.code}</option>)}
            </select>
          </div>
          <button type="button" className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 text-sm font-semibold">
            <Download className="h-4 w-4" /> Export
          </button>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6 lg:p-8">
          <section>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Publisher Operations &amp; CMS Overview</h1>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Unified control plane across all nine journals, peer review, billing, and audit trails.</p>
          </section>

          <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Operational metrics">
            {[
              { label: "Active Manuscripts", value: metrics.active, icon: Archive, detail: "In pipeline" },
              { label: "Published Articles", value: metrics.published, icon: CheckCircle2, detail: "All time" },
              { label: "Registered Users", value: metrics.users, icon: Group, detail: "Kavora accounts" },
              {
                label: "Pending APC",
                value: billing.pendingCents === null ? "Restricted" : formatMoney(billing.pendingCents),
                icon: CreditCard,
                detail: billing.pendingCount === null ? "Admin access only" : `${billing.pendingCount} open`,
              },
            ].map((item) => (
              <article key={item.label} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[var(--color-on-surface-muted)]">
                  {item.label}<item.icon className="h-5 w-5 text-[var(--color-primary)]" />
                </div>
                <div className="mt-3 flex items-end justify-between">
                  <span className="font-serif text-3xl font-bold text-[var(--color-primary)]">{item.value}</span>
                  <span className="rounded-[var(--radius-badge)] bg-[var(--color-success-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-success-container)]">{item.detail}</span>
                </div>
              </article>
            ))}
          </section>

          <section id="manuscripts" className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
            <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-outline-variant)] px-5 py-4">
              <div>
                <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Manuscript Pipeline</h2>
                <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Recent submissions across the editorial pipeline.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                {["ALL", "Desk Check", "Under Review", "APC Pending"].map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setStage(item)}
                    className={`rounded-[var(--radius-button)] px-3 py-1.5 text-xs font-semibold ${
                      stage === item
                        ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                        : "bg-[var(--color-surface-subtle)] text-[var(--color-on-surface)]"
                    }`}
                  >
                    {item === "ALL" ? "All Active" : item}
                  </button>
                ))}
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] text-xs uppercase text-[var(--color-on-surface-muted)]">
                    <th className="px-5 py-3">ID &amp; Journal</th>
                    <th className="px-5 py-3">Manuscript</th>
                    <th className="px-5 py-3">Stage</th>
                    <th className="px-5 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-outline-variant)]">
                  {filtered.map((article) => (
                    <tr key={article.id} className="text-sm">
                      <td className="px-5 py-4 align-top">
                        <div className="font-mono text-xs text-[var(--color-primary)]">{article.id.slice(0, 12).toUpperCase()}</div>
                        <div className="mt-1 flex items-center gap-2 text-xs text-[var(--color-on-surface-muted)]">
                          <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: article.accentHex }} />
                          {article.journalCode}
                        </div>
                      </td>
                      <td className="max-w-md px-5 py-4 align-top">
                        <div className="font-semibold text-[var(--color-on-surface)]">{article.title}</div>
                        <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{article.authors}</div>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <span className="rounded-[var(--radius-badge)] bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">
                          {article.status.replaceAll("_", " ")}
                        </span>
                      </td>
                      <td className="px-5 py-4 align-top">
                        <Link href={`/article/${article.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline">
                          Inspect <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={4} className="px-5 py-10 text-center text-sm text-[var(--color-on-surface-muted)]">No manuscripts match the current filters.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section id="journals" className="grid grid-cols-1 gap-6 xl:grid-cols-12">
            <div className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] xl:col-span-7">
              <div className="border-b border-[var(--color-outline-variant)] px-5 py-4">
                <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Journal Portfolio</h2>
              </div>
              <div className="divide-y divide-[var(--color-outline-variant)]">
                {journals.map((item) => (
                  <Link key={item.id} href={`/${item.slug}`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-[var(--color-surface)]">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: item.accentHex }} />
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold">{item.name}</div>
                        <div className="font-mono text-xs text-[var(--color-on-surface-muted)]">{item.code}{item.issn ? ` · ISSN ${item.issn}` : ""}</div>
                      </div>
                    </div>
                    <span className="shrink-0 text-xs font-semibold text-[var(--color-primary)]">{item.activeCount} active</span>
                  </Link>
                ))}
              </div>
            </div>
            <div id="audit" className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] xl:col-span-5">
              <div className="flex items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] px-5 py-4">
                <h2 className="inline-flex items-center gap-2 font-serif text-xl font-semibold text-[var(--color-primary)]"><Activity className="h-5 w-5" /> System Audit Log</h2>
                {(user.role === "ADMIN" || user.role === "SUPER_ADMIN") && (
                  <Link href="/cms/audit-log" className="text-xs font-semibold text-[var(--color-primary)] hover:underline">View all</Link>
                )}
              </div>
              <div className="divide-y divide-[var(--color-outline-variant)]">
                {user.role !== "ADMIN" && user.role !== "SUPER_ADMIN" ? (
                  <p className="px-5 py-6 text-sm text-[var(--color-on-surface-muted)]">Audit history is available to administrators.</p>
                ) : auditEvents.length ? auditEvents.map((event) => (
                  <div key={event.id} className="px-5 py-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="rounded-[var(--radius-badge)] bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">{event.category} · {event.action}</span>
                      <time dateTime={event.occurredAt} className="text-xs text-[var(--color-on-surface-muted)]">{event.occurredAt.slice(0, 16).replace("T", " ")} UTC</time>
                    </div>
                    <p className="mt-2 text-sm text-[var(--color-on-surface-muted)]">{event.description}</p>
                    <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Actor: {event.actorName}</p>
                  </div>
                )) : <p className="px-5 py-6 text-sm text-[var(--color-on-surface-muted)]">No audit events recorded yet.</p>}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
