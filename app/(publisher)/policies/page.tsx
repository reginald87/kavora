import type { Metadata } from "next";
import Link from "next/link";
import { Accessibility, ArrowRight, BookOpen, ChevronRight, Mail, Scale, ShieldCheck } from "lucide-react";
import { getSiteContentMap } from "@/lib/queries/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContentMap();
  return { title: c.policiesTitle, description: c.policiesIntro };
}

export default async function PoliciesPage() {
  const c = await getSiteContentMap();
  const policySections = [
    { id: "privacy-policy", label: c.footerPrivacyLabel, icon: ShieldCheck, body: c.policiesPrivacy },
    { id: "terms-of-use", label: c.policiesTermsLabel, icon: Scale, body: c.policiesTerms },
    { id: "cope-ethics", label: c.footerEthicsLabel, icon: BookOpen, body: c.policiesCOPE },
  ];

  return (
    <>
      <section className="border-b border-[var(--color-outline-variant)] bg-[var(--color-primary)] py-10 text-[var(--color-on-primary)] md:py-14">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-[var(--color-on-primary)]/75">
            <Link href="/" className="hover:text-[var(--color-on-primary)] hover:underline">{c.journalBreadcrumbHome}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[var(--color-on-primary)]">{c.policiesTitle}</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary-container)] px-3 py-1.5 text-xs font-semibold text-[var(--color-on-primary-container)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                {c.policiesTitle}
              </span>
              <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-balance md:text-5xl">{c.policiesTitle}</h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--color-on-primary)]/85">{c.policiesIntro}</p>
            </div>
            <div className="max-w-sm rounded-[var(--radius-card)] border border-white/20 bg-white/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-primary)]/70">{c.policiesReuseTitle}</p>
              <p className="mt-1 text-sm leading-6">{c.policiesReuseBody}</p>
            </div>
          </div>

          <nav aria-label={c.policiesJumpTo} className="mt-8 flex flex-wrap gap-2">
            {policySections.map(({ id, label, icon: Icon }) => (
              <a key={id} href={`#${id}`} className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] border border-white/25 bg-white/5 px-3 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]">
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </a>
            ))}
            <a href="#accessibility-statement" className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] border border-white/25 bg-white/5 px-3 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]">
              <Accessibility className="h-4 w-4" aria-hidden="true" />
              {c.footerAccessibilityLabel}
            </a>
          </nav>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 px-4 py-8 md:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-12">
        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.policiesSectionsTitle}</h2>
            <nav aria-label={c.policiesSectionsTitle} className="mt-4 flex flex-col gap-1">
              {[...policySections, { id: "accessibility-statement", label: c.footerAccessibilityLabel }].map(({ id, label }) => (
                <a key={id} href={`#${id}`} className="flex min-h-10 items-center justify-between gap-2 rounded-[var(--radius-button)] px-3 py-2 text-sm font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
                  <span>{label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--color-on-surface-muted)]" aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]"><Mail className="h-5 w-5" aria-hidden="true" /></span>
              <div>
                <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">{c.policiesQuestionsTitle}</h2>
                <p className="text-sm text-[var(--color-on-surface-muted)]">{c.policiesQuestionsSubtitle}</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.policiesQuestionsBody}</p>
            <a href={`mailto:${c.contactGeneralEmail}`} className="mt-3 inline-flex items-center gap-2 break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">{c.contactGeneralEmail}<ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" /></a>
            <Link href="/contact" className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">{c.policiesContactCta} <ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </div>
        </aside>

        <div className="space-y-6 lg:col-span-8">
          {policySections.map(({ id, label, icon: Icon, body }) => (
            <article key={id} id={id} className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] pb-4">
                <div className="flex items-center gap-3">
                  <Icon className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
                  <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{label}</h2>
                </div>
              </div>
              <div className="mt-5 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{body || c.policiesContentPending}</div>
            </article>
          ))}

          <article id="accessibility-statement" className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] pb-4">
              <div className="flex items-center gap-3">
                <Accessibility className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{c.footerAccessibilityLabel}</h2>
              </div>
            </div>
            <div className="mt-5 space-y-4 text-sm leading-6 text-[var(--color-on-surface-muted)]">
              <p>{c.policiesAccessibilityBody1}</p>
              <p>{c.policiesAccessibilityBody2Prefix} <a href={`mailto:${c.contactGeneralEmail}`} className="font-semibold text-[var(--color-primary)] underline">{c.contactGeneralEmail}</a> {c.policiesAccessibilityBody2Middle} <Link href="/contact" className="font-semibold text-[var(--color-primary)] underline">{c.headerContact.toLowerCase()}</Link>.</p>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
