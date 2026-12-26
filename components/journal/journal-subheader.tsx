"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";

interface JournalSubHeaderProps {
  journal: { slug: string; code: string; name: string };
}

const tabs = [
  { label: "Articles & Issues", segment: "/archives" },
  { label: "Special Issues", segment: "/special-issues" },
  { label: "Aims & Scope", segment: "/about" },
  { label: "Editorial Board", segment: "/editorial-board" },
  { label: "Contact Office", segment: "/contact" },
];

export function JournalSubHeader({ journal }: JournalSubHeaderProps) {
  const pathname = usePathname();
  const base = `/${journal.slug}`;
  return (
    <div className="sticky top-16 z-30 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
      <div className="container-page">
        <nav className="flex gap-6 overflow-x-auto" aria-label="Journal sections">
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
