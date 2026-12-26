import type { Metadata } from "next";
import Link from "next/link";
import { Accessibility, ArrowRight, BookOpen, ChevronRight, Mail, Scale, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Policies & Legal",
  description: "Privacy, terms of use, accessibility, and publication ethics policies for Kavora Scientific Publishing.",
};

const policySections = [
  { id: "privacy-policy", label: "Privacy Policy", icon: ShieldCheck },
  { id: "terms-of-use", label: "Terms of Use & Licensing", icon: Scale },
  { id: "accessibility-statement", label: "Accessibility Statement", icon: Accessibility },
  { id: "cope-ethics", label: "Publication Ethics (COPE)", icon: BookOpen },
];

export default function PoliciesPage() {
  return (
    <>
      <section className="border-b border-[var(--color-outline-variant)] bg-[var(--color-primary)] py-10 text-[var(--color-on-primary)] md:py-14">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-sm text-[var(--color-on-primary)]/75">
            <Link href="/" className="hover:text-[var(--color-on-primary)] hover:underline">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page" className="text-[var(--color-on-primary)]">Policies &amp; Legal</span>
          </nav>

          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--color-primary-container)] px-3 py-1.5 text-xs font-semibold text-[var(--color-on-primary-container)]">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Publisher policies
              </span>
              <h1 className="mt-4 font-serif text-3xl font-bold leading-tight text-balance md:text-5xl">
                Policies &amp; Legal
              </h1>
              <p className="mt-3 max-w-2xl text-base leading-7 text-[var(--color-on-primary)]/85">
                Information about privacy, responsible use, accessibility, and publication ethics across Kavora Scientific Publishing.
              </p>
            </div>
            <div className="max-w-sm rounded-[var(--radius-card)] border border-white/20 bg-white/10 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-primary)]/70">Article reuse</p>
              <p className="mt-1 text-sm leading-6">
                Check the license displayed on each published article. A license is confirmed during acceptance; no default license is assumed at submission.
              </p>
            </div>
          </div>

          <nav aria-label="Jump to a policy" className="mt-8 flex flex-wrap gap-2">
            {policySections.map(({ id, label, icon: Icon }) => (
              <a
                key={id}
                href={`#${id}`}
                className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] border border-white/25 bg-white/5 px-3 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-white/15 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]"
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                {label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-6 px-4 py-8 md:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8 lg:py-12">
        <aside className="space-y-5 lg:sticky lg:top-24 lg:col-span-4">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Document sections</h2>
            <nav aria-label="Policy sections" className="mt-4 flex flex-col gap-1">
              {policySections.map(({ id, label }) => (
                <a
                  key={id}
                  href={`#${id}`}
                  className="flex min-h-10 items-center justify-between gap-2 rounded-[var(--radius-button)] px-3 py-2 text-sm font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-subtle)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
                >
                  <span>{label}</span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-[var(--color-on-surface-muted)]" aria-hidden="true" />
                </a>
              ))}
            </nav>
          </div>

          <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Questions or requests?</h2>
                <p className="text-sm text-[var(--color-on-surface-muted)]">Contact the publisher</p>
              </div>
            </div>
            <p className="mt-3 text-sm leading-6 text-[var(--color-on-surface-muted)]">
              For privacy requests, accessibility barriers, or questions about a particular article license, contact our publishing team.
            </p>
            <a href="mailto:info@kavora-publishing.com" className="mt-3 inline-flex items-center gap-2 break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">
              info@kavora-publishing.com
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </a>
            <Link href="/contact" className="mt-4 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
              Open contact page <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </aside>

        <div className="space-y-6 lg:col-span-8">
          <article id="privacy-policy" className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] pb-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">1. Privacy Policy</h2>
              </div>
              <span className="rounded-full bg-[var(--color-primary-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">Personal information</span>
            </div>

            <div className="mt-5 space-y-5 text-sm leading-6">
              <p>
                Kavora Scientific Publishing Ltd uses personal information to operate its publishing portal, manage accounts and manuscripts, support peer review, and respond to enquiries.
              </p>

              <div className="grid gap-4 sm:grid-cols-2">
                <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
                  <h3 className="font-semibold text-[var(--color-primary)]">Information we handle</h3>
                  <p className="mt-2 text-[var(--color-on-surface-muted)]">
                    Account names, email addresses and roles; author names, affiliations and ORCID iDs supplied to us; manuscript metadata and files; reviewer assignments and decisions; invoice records; and messages sent to the publisher.
                  </p>
                </section>
                <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
                  <h3 className="font-semibold text-[var(--color-primary)]">How it is used</h3>
                  <p className="mt-2 text-[var(--color-on-surface-muted)]">
                    To authenticate users, administer editorial workflows, communicate about submissions, prepare accepted work for publication, manage billing, protect the service, and answer support requests.
                  </p>
                </section>
              </div>

              <ul className="list-disc space-y-2 pl-5 text-[var(--color-on-surface-muted)]">
                <li>Before publication, submission PDFs are restricted to the corresponding author, authorized editorial staff, and reviewers assigned to that manuscript. Published PDFs are available according to the article’s publication terms.</li>
                <li>Necessary session cookies are used to support sign-in and authenticated features.</li>
                <li>Information is retained for as long as needed to operate publishing workflows and meet applicable recordkeeping obligations.</li>
                <li>Where applicable, you may request access to, correction of, or deletion of your personal information by contacting the publisher. Some editorial or financial records may need to be retained.</li>
              </ul>
              <p className="text-xs text-[var(--color-on-surface-muted)]">
                For privacy questions or requests, email{" "}
                <a href="mailto:info@kavora-publishing.com" className="font-semibold text-[var(--color-primary)] underline">info@kavora-publishing.com</a>.
              </p>
            </div>
          </article>

          <article id="terms-of-use" className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] pb-4">
              <div className="flex items-center gap-3">
                <Scale className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">2. Terms of Use &amp; Licensing</h2>
              </div>
              <span className="rounded-full bg-[var(--color-accent-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-accent-container)]">Check each article license</span>
            </div>

            <div className="mt-5 space-y-5 text-sm leading-6">
              <p>
                Use the Kavora portal lawfully and in a way that does not attempt to bypass access controls, compromise accounts, or disrupt the service. Users are responsible for keeping their account credentials secure.
              </p>

              <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
                <h3 className="font-semibold text-[var(--color-primary)]">Copyright and reuse</h3>
                <p className="mt-2 text-[var(--color-on-surface-muted)]">
                  Reuse rights are specified by the license attached to each published article. The publication license is confirmed at acceptance; do not assume that an article is licensed under CC BY 4.0 unless that license is explicitly shown on its record.
                </p>
              </section>

              <ul className="list-disc space-y-2 pl-5 text-[var(--color-on-surface-muted)]">
                <li>Authors must have the rights needed to submit their work and must provide accurate authorship, funding, ethics, and conflict-of-interest information.</li>
                <li>When reusing published content, follow the article’s license and provide the attribution it requires.</li>
                <li>Third-party materials may have separate rights and conditions; check the credit line or contact the rights holder before reuse.</li>
              </ul>
              <p>
                For a specific reuse or permissions question, contact us through the{" "}
                <Link href="/contact" className="font-semibold text-[var(--color-primary)] underline">publisher contact page</Link>.
              </p>
            </div>
          </article>

          <article id="accessibility-statement" className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] pb-4">
              <div className="flex items-center gap-3">
                <Accessibility className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">3. Accessibility Statement</h2>
              </div>
              <span className="rounded-full bg-[var(--color-primary-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">Accessibility commitment</span>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-6">
              <p>
                Kavora aims to make its public website and publishing services usable by people with different access needs. We use semantic page structure, labeled form controls, keyboard-operable navigation, and visible focus styles where supported by the interface.
              </p>
              <p className="text-[var(--color-on-surface-muted)]">
                Some documents supplied by authors or third parties, including PDFs, may not yet be available in an accessible format. We do not claim that every page or document has undergone a formal accessibility conformance audit.
              </p>
              <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
                <h3 className="font-semibold text-[var(--color-primary)]">Request an accommodation or report a barrier</h3>
                <p className="mt-2 text-[var(--color-on-surface-muted)]">
                  Tell us which page or document presents a barrier and what format or assistance would help. Contact{" "}
                  <a href="mailto:info@kavora-publishing.com" className="font-semibold text-[var(--color-primary)] underline">info@kavora-publishing.com</a>{" "}
                  or use the <Link href="/contact" className="font-semibold text-[var(--color-primary)] underline">contact page</Link>.
                </p>
              </div>
            </div>
          </article>

          <article id="cope-ethics" className="scroll-mt-24 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] pb-4">
              <div className="flex items-center gap-3">
                <BookOpen className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
                <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">4. Publication Ethics &amp; COPE</h2>
              </div>
              <span className="rounded-full bg-[var(--color-success-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-success-container)]">Ethical publishing</span>
            </div>

            <div className="mt-5 space-y-4 text-sm leading-6">
              <p>
                Kavora’s editorial policies are guided by the Committee on Publication Ethics (COPE) Core Practices. Editors are responsible for independent, fair assessment of submissions and for addressing concerns about research and publication integrity.
              </p>
              <ul className="list-disc space-y-2 pl-5 text-[var(--color-on-surface-muted)]">
                <li>Authors should provide accurate authorship, funding, competing-interest, research-ethics, and consent disclosures relevant to their work.</li>
                <li>Reviewers must treat manuscripts confidentially and disclose conflicts that could affect their assessment.</li>
                <li>Concerns about plagiarism, data integrity, authorship, or other potential misconduct may be referred for editorial investigation.</li>
                <li>Corrections, expressions of concern, and retractions are considered when the reliability or integrity of the published record is affected.</li>
              </ul>
              <div className="flex flex-wrap gap-4 border-t border-[var(--color-outline-variant)] pt-4">
                <Link href="/for-authors" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:underline">
                  Author guidelines <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link href="/for-editors" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:underline">
                  Editorial governance <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>
    </>
  );
}
