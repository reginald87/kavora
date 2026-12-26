"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

type JournalLink = { slug: string; name: string; accentHex: string };

export function JournalSwitcher({ journals }: { journals: JournalLink[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onPointerDown(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 rounded-[var(--radius-button)] px-2 py-1 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
      >
        <span>Journals ({journals.length})</span>
        <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </button>

      {open && (
        <div className="absolute left-0 z-50 mt-2 w-80 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-2 shadow-[var(--shadow-card-hover)]">
          <div className="flex items-center justify-between border-b border-[var(--color-outline-variant)] px-4 py-2">
            <span className="text-xs font-semibold text-[var(--color-on-surface-muted)]">All {journals.length} Peer-Reviewed Journals</span>
            <Link href="/journals" className="text-xs font-semibold text-[var(--color-primary)] hover:underline" onClick={() => setOpen(false)}>
              Directory
            </Link>
          </div>
          <ul className="max-h-80 overflow-y-auto py-1">
            {journals.map((j) => (
              <li key={j.slug}>
                <Link
                  href={`/${j.slug}`}
                  className="flex items-center gap-2 px-4 py-2 text-sm text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)]"
                  onClick={() => setOpen(false)}
                >
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ backgroundColor: j.accentHex }} aria-hidden="true" />
                  {j.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
