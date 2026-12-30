"use client";

import Link from "next/link";
import {
  Activity,
  Archive,
  CreditCard,
  FileText,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  Users,
} from "lucide-react";
import { logoutAction } from "@/app/actions/auth";

export type CmsSection = "overview" | "manuscripts" | "articles" | "journals" | "content" | "messages" | "users" | "billing" | "audit";

const linkClass =
  "flex shrink-0 items-center gap-2 rounded-[var(--radius-button)] px-4 py-2 text-sm font-semibold hover:bg-[var(--color-primary-hover)]";

type CmsSidebarLabels = {
  workspace: string; websiteContent: string; administration: string;
  overview: string; manuscripts: string; articles: string; publisherPages: string; contactMessages: string; journalPages: string;
  people: string; finance: string; systemLog: string; viewPublicPortal: string; signOut: string;
  brandTitle: string; brandSubtitle: string; navLabel: string;
};

const defaultLabels: CmsSidebarLabels = {
  workspace: "Workspace", websiteContent: "Website content", administration: "Administration",
  overview: "Overview", manuscripts: "Manuscripts", articles: "Published articles", publisherPages: "Publisher pages", contactMessages: "Contact messages", journalPages: "Journal pages",
  people: "People", finance: "Finance", systemLog: "System log", viewPublicPortal: "View Public Portal", signOut: "Sign out",
  brandTitle: "Kavora CMS", brandSubtitle: "Editorial & Ops", navLabel: "CMS navigation",
};

export function CmsSidebar({
  user,
  active,
  manuscriptCount,
  journalCount,
  labels: labelsProp,
}: {
  user: { name: string; role: string };
  active: CmsSection;
  manuscriptCount?: number;
  journalCount?: number;
  labels?: Partial<CmsSidebarLabels>;
}) {
  const labels = { ...defaultLabels, ...labelsProp };
  const initials = user.name.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();
  const canManageUsers = user.role === "ADMIN" || user.role === "SUPER_ADMIN";

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-r border-[var(--color-primary-hover)] bg-[var(--color-primary)] text-[var(--color-on-primary)] lg:w-64 lg:min-h-screen">
      <div>
        <div className="flex items-center gap-2 border-b border-white/15 px-6 py-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-[var(--radius-sm)] bg-[var(--color-accent)] font-serif text-xl font-bold text-[var(--color-on-accent)]">K</div>
          <div>
            <div className="font-serif text-base font-semibold leading-tight">{labels.brandTitle}</div>
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">{labels.brandSubtitle}</div>
          </div>
        </div>
        <nav aria-label={labels.navLabel} className="flex gap-1 overflow-x-auto p-4 lg:flex-col lg:overflow-visible">
          <div className="flex gap-1 lg:flex-col">
            <p className="hidden px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60 lg:block">{labels.workspace}</p>
            <Link href="/cms" aria-current={active === "overview" ? "page" : undefined} className={`${linkClass} ${active === "overview" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
              <LayoutDashboard className={`h-5 w-5 ${active === "overview" ? "text-[var(--color-accent)]" : ""}`} /> {labels.overview}
            </Link>
            <Link href="/cms/manuscripts" aria-current={active === "manuscripts" ? "page" : undefined} className={`${linkClass} ${active === "manuscripts" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
              <Archive className={`h-5 w-5 ${active === "manuscripts" ? "text-[var(--color-accent)]" : ""}`} /> {labels.manuscripts}
              {manuscriptCount !== undefined && <span className="ml-auto rounded-full bg-[var(--color-accent)] px-2 py-0.5 font-mono text-xs text-[var(--color-on-accent)]">{manuscriptCount}</span>}
            </Link>
            <Link href="/cms/articles" aria-current={active === "articles" ? "page" : undefined} className={`${linkClass} ${active === "articles" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
              <FileText className={`h-5 w-5 ${active === "articles" ? "text-[var(--color-accent)]" : ""}`} /> {labels.articles}
            </Link>
          </div>
          <div className="flex gap-1 lg:mt-3 lg:flex-col">
            <p className="hidden px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60 lg:block">{labels.websiteContent}</p>
            {canManageUsers && (
              <Link href="/cms/content" aria-current={active === "content" ? "page" : undefined} className={`${linkClass} ${active === "content" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
                <Globe className={`h-5 w-5 ${active === "content" ? "text-[var(--color-accent)]" : ""}`} /> {labels.publisherPages}
              </Link>
            )}
            {canManageUsers && (
              <Link href="/cms/messages" aria-current={active === "messages" ? "page" : undefined} className={`${linkClass} ${active === "messages" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
                <Inbox className={`h-5 w-5 ${active === "messages" ? "text-[var(--color-accent)]" : ""}`} /> {labels.contactMessages}
              </Link>
            )}
            <Link href="/cms/journals" aria-current={active === "journals" ? "page" : undefined} className={`${linkClass} ${active === "journals" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
              <FileText className={`h-5 w-5 ${active === "journals" ? "text-[var(--color-accent)]" : ""}`} /> {labels.journalPages}
              {journalCount !== undefined && <span className="ml-auto font-mono text-xs text-[var(--color-accent)]">{journalCount}</span>}
            </Link>
          </div>
          {canManageUsers && (
            <div className="flex gap-1 lg:mt-3 lg:flex-col">
              <p className="hidden px-4 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/60 lg:block">{labels.administration}</p>
              <Link href="/cms/users" aria-current={active === "users" ? "page" : undefined} className={`${linkClass} ${active === "users" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
                <Users className={`h-5 w-5 ${active === "users" ? "text-[var(--color-accent)]" : ""}`} /> {labels.people}
              </Link>
              <Link href="/cms/apc-billing" aria-current={active === "billing" ? "page" : undefined} className={`${linkClass} ${active === "billing" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
                <CreditCard className={`h-5 w-5 ${active === "billing" ? "text-[var(--color-accent)]" : ""}`} /> {labels.finance}
              </Link>
              <Link href="/cms/audit-log" aria-current={active === "audit" ? "page" : undefined} className={`${linkClass} ${active === "audit" ? "border-l-2 border-[var(--color-accent)] bg-[var(--color-primary-hover)]" : ""}`}>
                <Activity className={`h-5 w-5 ${active === "audit" ? "text-[var(--color-accent)]" : ""}`} /> {labels.systemLog}
              </Link>
            </div>
          )}
        </nav>
      </div>
      <div className="border-t border-white/15 p-4">
        <div className="mb-3 flex items-center gap-2 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-primary-container)] text-xs font-bold text-[var(--color-on-primary-container)]">{initials}</div>
          <div className="min-w-0">
            <div className="truncate text-sm font-semibold">{user.name}</div>
            <div className="text-xs text-[var(--color-accent)]">{user.role}</div>
          </div>
        </div>
        <Link href="/" className="block rounded-[var(--radius-button)] bg-[var(--color-primary-hover)] px-4 py-2 text-xs font-semibold">{labels.viewPublicPortal}</Link>
        <form action={logoutAction} className="mt-2">
          <button type="submit" className="flex w-full items-center gap-2 rounded-[var(--radius-button)] px-4 py-2 text-xs font-semibold hover:bg-[var(--color-primary-hover)]">
            <LogOut className="h-4 w-4" /> {labels.signOut}
          </button>
        </form>
      </div>
    </aside>
  );
}
