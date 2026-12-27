"use client";

import { useMemo, useState } from "react";
import { Activity, Download, Search, ShieldAlert, ShieldCheck } from "lucide-react";
import { CmsSidebar } from "@/components/cms/cms-sidebar";

export type AuditLogEntry = {
  id: string;
  sequence: number;
  occurredAt: string;
  category: string;
  action: string;
  description: string;
  targetType: string;
  targetId: string | null;
  doi: string | null;
  actorId: string | null;
  actorName: string;
  sourceIp: string | null;
  previousHash: string;
  eventHash: string;
};

const categories = ["ALL", "Editorial", "Billing", "Security", "Production"] as const;

const categoryClass: Record<string, string> = {
  Editorial: "bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]",
  Billing: "bg-[var(--color-success-container)] text-[var(--color-on-success-container)]",
  Security: "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]",
  Production: "bg-[var(--color-surface-subtle)] text-[var(--color-on-surface-subtle)]",
};

function formatUtc(value: string) {
  return `${value.slice(0, 19).replace("T", " ")} UTC`;
}

export function CmsAuditLog({
  user,
  events,
  verified,
  sidebarLabels,
}: {
  user: { name: string; role: string };
  events: AuditLogEntry[];
  verified: boolean;
  sidebarLabels?: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<(typeof categories)[number]>("ALL");
  const filteredEvents = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return events.filter((event) => {
      const matchesCategory = category === "ALL" || event.category === category;
      const searchable = [
        event.actorName,
        event.actorId ?? "",
        event.targetType,
        event.targetId ?? "",
        event.doi ?? "",
        event.description,
        event.action,
        event.sourceIp ?? "",
      ].join(" ").toLowerCase();
      return matchesCategory && (!normalizedQuery || searchable.includes(normalizedQuery));
    });
  }, [category, events, query]);

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)] lg:flex">
      <CmsSidebar user={user} active="audit" labels={sidebarLabels} />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-4 md:px-6">
          <div className="flex min-w-[240px] flex-1 flex-wrap items-center gap-3">
            <label className="relative min-w-[220px] flex-1">
              <span className="sr-only">Search audit events</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-on-surface-muted)]" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search actor, target, DOI, or IP..." className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-10 pr-3 text-sm" />
            </label>
            <label>
              <span className="sr-only">Filter audit category</span>
              <select value={category} onChange={(event) => {
                const selectedCategory = categories.find((item) => item === event.target.value);
                setCategory(selectedCategory ?? "ALL");
              }} className="h-10 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 text-sm">
                {categories.map((item) => <option key={item} value={item}>{item === "ALL" ? "All categories" : item}</option>)}
              </select>
            </label>
          </div>
          <form action="/cms/audit-log/export" method="get">
            <button type="submit" className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-3 text-sm font-semibold text-[var(--color-on-primary)]">
              <Download className="h-4 w-4" /> Export signed CSV
            </button>
          </form>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6 lg:p-8">
          <section className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">System Audit Log</h1>
              <p className="mt-1 max-w-3xl text-sm text-[var(--color-on-surface-muted)]">Review recorded editorial, billing, security, and production changes. Timestamps are UTC; source IP is only shown when explicitly captured from a trusted source.</p>
            </div>
            <span className="rounded-sm bg-[var(--color-surface-subtle)] px-3 py-1 text-xs font-semibold">{events.length} recorded events</span>
          </section>

          <section aria-live="polite" className={`flex items-start gap-3 rounded-[var(--radius-card)] border p-4 ${verified ? "border-[var(--color-success)] bg-[var(--color-success-container)] text-[var(--color-on-success-container)]" : "border-[var(--color-error)] bg-[var(--color-error-container)] text-[var(--color-on-error-container)]"}`}>
            {verified ? <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" /> : <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" />}
            <div>
              <h2 className="font-semibold">{verified ? "SHA-256 Hash Chain Verified" : "Audit chain verification failed"}</h2>
              <p className="mt-1 text-sm">{verified ? "All stored events match their sequence, previous hashes, and the current chain head." : "The event history does not match its stored hashes or chain head. Do not rely on this log until an administrator investigates."}</p>
            </div>
          </section>

          <section className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] px-5 py-4">
              <h2 className="inline-flex items-center gap-2 font-serif text-xl font-semibold text-[var(--color-primary)]"><Activity className="h-5 w-5" /> Event history</h2>
              <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">Showing {filteredEvents.length} of {events.length}</span>
            </div>
            {filteredEvents.length ? (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] text-xs uppercase text-[var(--color-on-surface-muted)]">
                      <th className="px-5 py-3">Event / Target</th>
                      <th className="px-5 py-3">Actor / Source</th>
                      <th className="px-5 py-3">Timestamp (UTC)</th>
                      <th className="px-5 py-3">Integrity</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--color-outline-variant)]">
                    {filteredEvents.map((event) => (
                      <tr key={event.id} className="align-top">
                        <td className="min-w-[280px] px-5 py-4">
                          <span className={`inline-flex rounded-sm px-2 py-1 text-[10px] font-bold uppercase ${categoryClass[event.category] ?? "bg-[var(--color-surface-subtle)] text-[var(--color-on-surface-subtle)]"}`}>{event.category}</span>
                          <p className="mt-2 font-semibold">{event.action}</p>
                          <p className="mt-1 max-w-xl text-sm text-[var(--color-on-surface-muted)]">{event.description}</p>
                          <p className="mt-2 text-xs text-[var(--color-on-surface-muted)]">{event.targetType}{event.targetId ? ` · ${event.targetId}` : ""}{event.doi ? ` · DOI ${event.doi}` : ""}</p>
                        </td>
                        <td className="min-w-[180px] px-5 py-4">
                          <p className="text-sm font-semibold">{event.actorName}</p>
                          <p className="mt-1 font-mono text-xs text-[var(--color-on-surface-muted)]">{event.actorId ?? "System"}</p>
                          <p className="mt-2 text-xs text-[var(--color-on-surface-muted)]">Source IP: {event.sourceIp ?? "Not captured"}</p>
                        </td>
                        <td className="whitespace-nowrap px-5 py-4 font-mono text-xs">{formatUtc(event.occurredAt)}</td>
                        <td className="min-w-[180px] px-5 py-4">
                          <p className="font-mono text-[10px] text-[var(--color-on-surface-muted)]">#{event.sequence} · SHA-256</p>
                          <details className="mt-2">
                            <summary className="cursor-pointer text-xs font-semibold text-[var(--color-primary)]">View hashes</summary>
                            <dl className="mt-2 space-y-2 break-all font-mono text-[10px]">
                              <div><dt className="font-sans font-semibold">Event hash</dt><dd>{event.eventHash}</dd></div>
                              <div><dt className="font-sans font-semibold">Previous hash</dt><dd>{event.previousHash}</dd></div>
                            </dl>
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="px-5 py-12 text-center text-sm text-[var(--color-on-surface-muted)]">{events.length ? "No events match these filters." : "No audit events have been recorded yet."}</p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
