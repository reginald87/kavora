"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";

export function SectionTabs({
  tabs,
  param = "tab",
}: {
  tabs: { key: string; label: string; count?: number }[];
  param?: string;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get(param) ?? tabs[0]?.key;

  return (
    <div className="mb-6 overflow-x-auto border-b border-[var(--color-outline-variant)]">
      <nav aria-label="Sections" className="flex min-w-max gap-1">
        {tabs.map((tab) => {
          const href = `${pathname}?${param}=${encodeURIComponent(tab.key)}`;
          const isActive = tab.key === active;
          return (
            <Link
              key={tab.key}
              href={href}
              aria-current={isActive ? "page" : undefined}
              className={`inline-flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold ${isActive ? "border-[var(--color-accent)] text-[var(--color-primary)]" : "border-transparent text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)]"}`}
            >
              {tab.label}
              {typeof tab.count === "number" ? <span className={`rounded-full px-2 py-0.5 text-[10px] ${isActive ? "bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]" : "bg-[var(--color-surface-subtle)]"}`}>{tab.count}</span> : null}
            </Link>
          );
        })}
      </nav>
    </div>
  );
}
