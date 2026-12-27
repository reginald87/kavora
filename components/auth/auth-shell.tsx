import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export function AuthShell({ children, brandLabel = "Scientific Publishing", backLabel = "Back to Publisher Home", homeAriaLabel = "Kavora home" }: { children: React.ReactNode; brandLabel?: string; backLabel?: string; homeAriaLabel?: string }) {
  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-surface)] text-[var(--color-on-surface)]">
      <header className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]" aria-label={homeAriaLabel}>
            <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
              <rect width="32" height="32" rx="6" fill="#1B3A5C" />
              <path d="M9 8H13V24H9V8Z" fill="#FFFFFF" />
              <path d="M14.5 16L21.5 8H25L17.8 16L25 24H21.5L14.5 16Z" fill="#C9A227" />
            </svg>
            <div className="flex flex-col">
              <span className="font-serif text-xl font-bold leading-none text-[var(--color-primary)]">Kavora</span>
              <span className="text-xs font-semibold text-[var(--color-on-surface-muted)]">{brandLabel}</span>
            </div>
          </Link>
          <Link href="/" className="inline-flex items-center gap-1 rounded-sm text-sm font-semibold text-[var(--color-primary)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{backLabel}</span>
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center p-4 md:p-8">
        <div className="flex w-full max-w-md flex-col gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 md:p-8">
          {children}
        </div>
      </main>
    </div>
  );
}
