"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowUpRight, Download, Plus, Search } from "lucide-react";
import { CmsSidebar } from "@/components/cms/cms-sidebar";

type Journal = { id: string; code: string; name: string; accentHex: string };
type Article = { id: string; title: string; authors: string; doi: string | null; publishedAt: string; journalCode: string; journalName: string; accentHex: string };

function csvCell(value: string) {
  const safeValue = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return `"${safeValue.replaceAll('"', '""')}"`;
}

export function CmsArticlesWorkflow({
  user,
  journals,
  articles,
  sidebarLabels,
  pagination,
  query,
}: {
  user: { name: string; role: string };
  journals: Journal[];
  articles: Article[];
  sidebarLabels?: Record<string, string>;
  pagination: { page: number; pageSize: number; total: number };
  query: string;
}) {
  const [q, setQ] = useState(query);
  const filtered = useMemo(() => {
    const needle = q.trim().toLowerCase();
    if (!needle) return articles;
    return articles.filter((a) => `${a.title} ${a.authors} ${a.doi ?? ""} ${a.journalCode}`.toLowerCase().includes(needle));
  }, [articles, q]);

  function exportCsv() {
    const rows = [["ID", "Journal", "Title", "Authors", "DOI", "Published"], ...filtered.map((a) => [a.id, a.journalCode, a.title, a.authors, a.doi ?? "", a.publishedAt])];
    const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "kavora-published-articles.csv";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
  }

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)] lg:flex">
      <CmsSidebar user={user} active="articles" labels={sidebarLabels} />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-4 md:px-6">
          <label className="relative min-w-[220px] flex-1">
            <span className="sr-only">Search published articles</span>
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-on-surface-muted)]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search title, author, DOI, or journal..." className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-10 pr-3 text-sm" />
          </label>
          <div className="flex items-center gap-2">
            <button type="button" onClick={exportCsv} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 text-sm font-semibold"><Download className="h-4 w-4" /> Export</button>
            <Link href="/cms/manuscripts" className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-accent)] px-3 text-sm font-semibold text-[var(--color-on-accent)]"><Plus className="h-4 w-4" /> Manage manuscripts</Link>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6 lg:p-8">
          <section>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Published Articles</h1>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">View and manage published articles. Open an article to edit metadata, status, files, or delete the record.</p>
          </section>

          <section className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-[var(--color-surface-subtle)] text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">
                  <tr>
                    <th className="px-4 py-3">Article</th>
                    <th className="px-4 py-3">Journal</th>
                    <th className="px-4 py-3">DOI</th>
                    <th className="px-4 py-3">Published</th>
                    <th className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-outline-variant)]">
                  {filtered.map((article) => (
                    <tr key={article.id} className="hover:bg-[var(--color-surface-subtle)]/60">
                      <td className="px-4 py-3">
                        <p className="font-semibold text-[var(--color-primary)]">{article.title}</p>
                        <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{article.authors || "No authors recorded"}</p>
                      </td>
                      <td className="px-4 py-3"><span className="inline-flex items-center gap-2"><span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: article.accentHex }} />{article.journalCode}</span></td>
                      <td className="px-4 py-3 font-mono text-xs">{article.doi || "—"}</td>
                      <td className="px-4 py-3 font-mono text-xs">{article.publishedAt || "—"}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Link href={`/cms/manuscripts/${article.id}`} className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:underline">Manage <ArrowUpRight className="h-4 w-4" /></Link>
                          <Link href={`/article/${article.id}`} className="text-xs font-semibold text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)]">Public view</Link>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filtered.length === 0 && (
                    <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-[var(--color-on-surface-muted)]">No published articles found.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-3 text-sm">
            <p className="text-[var(--color-on-surface-muted)]">Showing {Math.min((pagination.page - 1) * pagination.pageSize + 1, pagination.total)}-{Math.min(pagination.page * pagination.pageSize, pagination.total)} of {pagination.total}</p>
            <div className="flex items-center gap-2">
              <Link href={`/cms/articles?page=${Math.max(1, pagination.page - 1)}`} aria-disabled={pagination.page <= 1} className={`rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-semibold ${pagination.page <= 1 ? "pointer-events-none opacity-50" : "text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"}`}>Previous</Link>
              <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">Page {pagination.page} / {Math.max(1, Math.ceil(pagination.total / pagination.pageSize))}</span>
              <Link href={`/cms/articles?page=${pagination.page + 1}`} aria-disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)} className={`rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-semibold ${pagination.page >= Math.ceil(pagination.total / pagination.pageSize) ? "pointer-events-none opacity-50" : "text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"}`}>Next</Link>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
