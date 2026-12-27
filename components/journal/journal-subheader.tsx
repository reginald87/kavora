"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

interface JournalSubHeaderProps {
  journal: { slug: string; code: string; name: string };
  labels?: { articles: string; specialIssues: string; aimsScope: string; editorialBoard: string; contact: string };
}

export function JournalSubHeader({ journal, labels }: JournalSubHeaderProps) {
  const l = labels ?? { articles: "Articles & Issues", specialIssues: "Special Issues", aimsScope: "Aims & Scope", editorialBoard: "Editorial Board", contact: "Contact Office" };
  const pathname = usePathname();
  const base = `/${journal.slug}`;
  const tabs = [
    { label: l.articles, segment: "/archives" },
    { label: l.specialIssues, segment: "/special-issues" },
    { label: l.aimsScope, segment: "/about" },
    { label: l.editorialBoard, segment: "/editorial-board" },
    { label: l.contact, segment: "/contact" },
  ];
  return (
    <div className="sticky top-16 z-30 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
      <div className="container-page">
        <nav className="flex gap-6 overflow-x-auto" aria-label={journal.name}>
          {tabs.map((tab) => (
            <Link
              key={tab.segment}
              href={`${base}${tab.segment}`}
              aria-current={pathname === `${base}${tab.segment}` ? "page" : undefined}
              className={`whitespace-nowrap border-b-2 py-4 text-sm font-semibold transition-colors ${
                pathname === `${base}${tab.segment}`
                  ? "border-[var(--journal-accent)] text-[var(--journal-accent)]"
                  : "border-transparent text-[var(--color-on-surface-muted)] hover:text-[var(--journal-accent)]"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
      </div>
    </div>
  );
}
