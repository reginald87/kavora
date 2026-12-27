"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, X } from "lucide-react";

type JournalLink = { slug: string; name: string };

export function MobileNav({ journals, labels }: { journals: JournalLink[]; labels: { menu: string; directory: string; search: string; authors: string; editors: string; contact: string; account: string; allJournals: string; openMenu?: string; closeMenu?: string; navLabel?: string } }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="lg:hidden">
      <button type="button" aria-label={labels.openMenu ?? labels.menu} aria-expanded={open} onClick={() => setOpen(true)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
        <Menu className="h-5 w-5" aria-hidden="true" />
      </button>

      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={labels.navLabel ?? labels.menu}>
          <div className="fixed inset-0 bg-[rgba(26,26,26,0.5)]" onClick={() => setOpen(false)} />
          <nav className="relative flex min-h-screen w-80 max-w-full flex-col gap-6 overflow-y-auto bg-[var(--color-surface-card)] p-6 shadow-[var(--shadow-card-hover)]">
            <div className="flex items-center justify-between border-b border-[var(--color-outline-variant)] pb-4">
              <span className="font-serif text-xl font-semibold text-[var(--color-primary)]">{labels.menu}</span>
              <button type="button" aria-label={labels.closeMenu ?? labels.menu} onClick={() => setOpen(false)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {[
                [`${labels.directory} (${journals.length})`, "/journals"],
                [labels.search, "/search"],
                [labels.authors, "/for-authors"],
                [labels.editors, "/for-editors"],
                [labels.contact, "/contact"],
                [labels.account, "/login"],
              ].map(([label, href]) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className="py-1 text-sm font-semibold text-[var(--color-on-surface)] hover:text-[var(--color-primary)]">
                  {label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-1 border-t border-[var(--color-outline-variant)] pt-4">
              <span className="mb-1 text-xs font-semibold text-[var(--color-on-surface-muted)]">{labels.allJournals}</span>
              {journals.map((j) => (
                <Link key={j.slug} href={`/${j.slug}`} onClick={() => setOpen(false)} className="py-1 text-sm text-[var(--color-on-surface)] hover:text-[var(--color-primary)]">
                  {j.name}
                </Link>
              ))}
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
