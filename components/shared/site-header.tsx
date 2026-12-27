import Link from "next/link";
import { Search, User } from "lucide-react";
import { getJournals } from "@/lib/queries/journals";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { Button } from "@/components/ui/button";
import { JournalSwitcher } from "@/components/publisher/journal-switcher";
import { MobileNav } from "@/components/publisher/mobile-nav";

export async function SiteHeader() {
  const [journals, siteContent] = await Promise.all([getJournals(), getSiteContentMap()]);
  const journalLinks = journals.map((j) => ({ slug: j.slug, name: j.name, accentHex: j.accentHex }));
  const c = siteContent;

  return (
    <>
      <div className="border-b border-white/15 bg-[var(--color-primary)] text-[var(--color-on-primary)]">
        <div className="mx-auto flex h-9 max-w-7xl items-center justify-between gap-4 px-4 text-xs font-semibold md:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <span className="text-[var(--color-on-primary)]/90">{c.headerTitle}</span>
            <span className="hidden text-[var(--color-on-primary)]/40 sm:inline" aria-hidden="true">|</span>
            <Link href="/journals" className="hidden text-[var(--color-on-primary)]/85 hover:text-[var(--color-on-primary)] hover:underline sm:inline">{c.headerDescription}</Link>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/for-authors" className="text-[var(--color-on-primary)]/85 hover:text-[var(--color-on-primary)] hover:underline">{c.headerPublishWithUs}</Link>
            <Link href="/contact" className="text-[var(--color-on-primary)]/85 hover:text-[var(--color-on-primary)] hover:underline">{c.headerHelpContact}</Link>
          </div>
        </div>
      </div>

      <header className="sticky top-0 z-40 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <MobileNav journals={journalLinks} labels={{ menu: c.headerMenu, directory: c.journalsDirectoryTitle, search: c.searchTitle, authors: c.headerForAuthors, editors: c.headerForEditors, contact: c.headerContact, account: c.headerAccount, allJournals: c.footerJournals, openMenu: c.headerOpenMenu, closeMenu: c.headerCloseMenu, navLabel: c.headerMobileNav }} />
            <Link href="/" className="flex items-center gap-2 rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]" aria-label={c.headerTitle}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true" className="shrink-0">
                <rect width="32" height="32" rx="6" fill="#1B3A5C" />
                <path d="M9 8H13V24H9V8Z" fill="#FFFFFF" />
                <path d="M14.5 16L21.5 8H25L17.8 16L25 24H21.5L14.5 16Z" fill="#C9A227" />
              </svg>
              <div className="flex flex-col">
                <span className="font-serif text-xl font-bold leading-none text-[var(--color-primary)]">Kavora</span>
                <span className="hidden text-xs font-semibold text-[var(--color-on-surface-muted)] sm:block">{c.headerDescription}</span>
              </div>
            </Link>
          </div>

          <nav aria-label="Primary navigation" className="hidden items-center gap-6 lg:flex">
            <JournalSwitcher journals={journalLinks} />
            <Link href="/for-authors" className="px-1 py-1 text-sm font-semibold text-[var(--color-on-surface)] hover:text-[var(--color-primary)]">{c.headerForAuthors}</Link>
            <Link href="/for-editors" className="px-1 py-1 text-sm font-semibold text-[var(--color-on-surface)] hover:text-[var(--color-primary)]">{c.headerForEditors}</Link>
            <Link href="/contact" className="px-1 py-1 text-sm font-semibold text-[var(--color-on-surface)] hover:text-[var(--color-primary)]">{c.headerContact}</Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link href="/search" aria-label={c.headerSearchLabel} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
              <Search className="h-5 w-5" aria-hidden="true" />
            </Link>
            <Link href="/login" className="hidden min-h-10 items-center gap-1 rounded-[var(--radius-button)] px-2 py-1 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] sm:inline-flex">
              <User className="h-4 w-4" aria-hidden="true" />
              <span>{c.headerAccount}</span>
            </Link>
            <Button asChild variant="accent" size="sm" className="sm:h-10 sm:px-4">
              <Link href="/submit">{c.headerSubmit}</Link>
            </Button>
          </div>
        </div>
      </header>
    </>
  );
}