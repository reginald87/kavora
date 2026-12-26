import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, Database, FileText, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "For Authors",
  description:
    "Everything you need to prepare, submit, and publish your research with Kavora Scientific Publishing Ltd—from manuscript formatting to open-access licensing.",
};

const steps = [
  {
    step: "STEP 1",
    title: "Prepare Manuscript",
    body: "Format your paper using our LaTeX or Word templates, anonymize for double-blind review, and deposit underlying datasets in a FAIR repository.",
  },
  {
    step: "STEP 2",
    title: "Editorial Screening",
    body: "Managing editors verify scope alignment, COPE ethical compliance, and technical completeness within 5 business days of submission.",
  },
  {
    step: "STEP 3",
    title: "Double-Blind Peer Review",
    body: "At least two independent domain experts evaluate methodology, reproducibility, and statistical rigor. Median first decision: 28 days.",
  },
  {
    step: "STEP 4",
    title: "Production & Indexing",
    body: "Accepted articles receive DOI registration, XML/PDF typesetting, and automatic indexing across Crossref, DOAJ, Scopus, and PubMed Central.",
  },
];

const resources = [
  {
    icon: FileText,
    title: "LaTeX & Word Templates",
    body: "Official Kavora class files, BibTeX styles, and Microsoft Word templates.",
  },
  {
    icon: ShieldCheck,
    title: "Research Ethics & Disclosures",
    body: "COPE guidelines, IRB approval checklists, and conflict-of-interest forms.",
  },
  {
    icon: Database,
    title: "Open Data & Code Policy",
    body: "Requirements for Zenodo, Dryad, and GitHub archival citations.",
  },
];

const faqs = [
  {
    question: "What is the typical timeline for initial peer review?",
    answer:
      "Initial editorial screening takes 5 business days, and double-blind peer review decisions are returned within 28 days on average across all nine journals.",
  },
  {
    question: "Are Article Processing Charges (APCs) waived for low-income regions?",
    answer:
      "Waivers or discounts are assessed by the editorial office and recorded on the individual invoice. Automatic country- or consortium-based eligibility is not currently configured; contact the journal before submission to discuss your circumstances.",
  },
  {
    question: "Can I submit a manuscript previously posted on a preprint server?",
    answer:
      "Yes. All nine Kavora journals welcome manuscripts previously deposited on arXiv, bioRxiv, medRxiv, or OSF Preprints, provided the preprint DOI is disclosed at submission.",
  },
];

export default function ForAuthorsPage() {
  return (
    <>
      <section className="border-b border-[var(--color-outline-variant)] bg-[var(--color-primary)] py-12 text-[var(--color-on-primary)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 md:px-6 lg:px-8">
          <h1 className="font-serif text-[30px] font-bold leading-[38px] tracking-tight text-[var(--color-on-primary)] md:text-[44px] md:leading-[52px]">
            For Authors
          </h1>
          <p className="max-w-prose text-base leading-7 text-[var(--color-on-primary)]/90">
            Everything you need to prepare, submit, and publish your research with Kavora Scientific Publishing Ltd—from manuscript formatting to open-access licensing.
          </p>
          <Link href="/submit" className="mt-1 inline-flex min-h-10 w-fit items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-[var(--color-on-accent)] hover:bg-[var(--color-accent-hover)]">
            Start a submission
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <h2 className="mb-8 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Publication Workflow</h2>
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s) => (
            <article
              key={s.step}
              className="flex h-full flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6"
            >
              <span className="w-fit rounded-[var(--radius-badge)] bg-[var(--color-accent-container)] px-2 py-1 font-mono text-xs font-medium text-[var(--color-on-accent-container)]">
                {s.step}
              </span>
              <h3 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{s.title}</h3>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <h2 className="mb-8 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Author Resources &amp; Templates</h2>
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((r) => {
              const Icon = r.icon;
              return (
                <Link
                  key={r.title}
                  href="/contact"
                  className="flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6 transition-colors hover:border-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
                >
                  <Icon className="h-6 w-6 text-[var(--color-primary)]" aria-hidden="true" />
                  <h3 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{r.title}</h3>
                  <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{r.body}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-12 md:px-6 lg:px-8">
        <h2 className="mb-8 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Frequently Asked Questions</h2>
        <div className="flex flex-col gap-2">
          {faqs.map((faq, i) => (
            <details
              key={faq.question}
              open={i === 0}
              className="group overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]"
            >
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-6 text-base font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
                <span>{faq.question}</span>
                <ChevronDown className="h-5 w-5 shrink-0 text-[var(--color-on-surface-muted)] transition-transform group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="border-t border-[var(--color-outline-variant)] px-6 pb-6 pt-3 text-sm leading-6 text-[var(--color-on-surface-muted)]">
                <p>{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
}
