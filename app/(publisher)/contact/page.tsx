import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, Clock, FilePenLine, Gavel, Mail, MapPin } from "lucide-react";
import { getJournals } from "@/lib/queries/journals";
import { ContactForm } from "@/components/publisher/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "General enquiries, editorial offices, and author support for Kavora Scientific Publishing Ltd.",
};

const faqs = [
  {
    question: "How do I submit a manuscript?",
    answer: (
      <>
        Review formatting templates and submission steps on our{" "}
        <Link href="/for-authors" className="text-sm font-semibold text-[var(--color-primary)] underline">For Authors</Link>{" "}
        page before uploading your manuscript.
      </>
    ),
  },
  {
    question: "How do I contact a specific journal?",
    answer: (
      <>
        Jump to the{" "}
        <a href="#journal-editorial-directory" className="text-sm font-semibold text-[var(--color-primary)] underline">Contact a Journal Editorial Office</a>{" "}
        directory above to find the direct email and contact page for each of our nine journals.
      </>
    ),
  },
  {
    question: "How do I report an error in a published article?",
    answer: (
      <>
        Include the article DOI and a summary of the issue in the form above, or consult our{" "}
        <Link href="/for-editors" className="text-sm font-semibold text-[var(--color-primary)] underline">Corrections &amp; Retractions Policy</Link>.
      </>
    ),
  },
  {
    question: "How do I request permissions?",
    answer: (
      <>
        Reuse rights depend on the license shown on each published article. For permissions questions, email{" "}
        <a href="mailto:permissions@kavora-publishing.com" className="text-sm font-semibold text-[var(--color-primary)] underline">permissions@kavora-publishing.com</a>.
      </>
    ),
  },
];

export default async function ContactPage() {
  const journals = await getJournals();

  return (
    <>
      <section className="border-b border-[var(--color-outline-variant)] bg-[var(--color-primary)] py-12 text-[var(--color-on-primary)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 md:px-6 lg:px-8">
          <h1 className="text-balance font-serif text-[30px] font-bold leading-[38px] tracking-tight text-[var(--color-on-primary)] md:text-[44px] md:leading-[52px]">
            Contact Kavora Scientific Publishing Ltd
          </h1>
          <p className="max-w-prose text-base leading-7 text-[var(--color-on-primary)]/90">
            General enquiries, editorial offices, and author support.
          </p>
        </div>
      </section>

      <section aria-label="Quick contact channels" className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          <article className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]">
                <Mail className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">General Enquiries</h2>
              <a href="mailto:info@kavora-publishing.com" className="break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">info@kavora-publishing.com</a>
              <p className="text-sm leading-6 tabular-nums text-[var(--color-on-surface-muted)]">+44 (0)20 7946 0821</p>
            </div>
            <p className="border-t border-[var(--color-outline-variant)] pt-2 text-sm text-[var(--color-on-surface-muted)]">Mon–Fri, 09:00–17:30 GMT</p>
          </article>

          <article className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-accent-container)] text-[var(--color-on-accent-container)]">
                <FilePenLine className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">Author Support</h2>
              <a href="mailto:authors@kavora-publishing.com" className="break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">authors@kavora-publishing.com</a>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">Manuscript formatting, APC waivers, and submission status.</p>
            </div>
            <Link href="/for-authors" className="inline-flex items-center gap-1 border-t border-[var(--color-outline-variant)] pt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline">
              <span>Go to For Authors</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>

          <article className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]">
                <Gavel className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">Editorial Office</h2>
              <a href="mailto:editorial@kavora-publishing.com" className="break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">editorial@kavora-publishing.com</a>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">Board governance, COPE ethics escalations, and special issues.</p>
            </div>
            <Link href="/for-editors" className="inline-flex items-center gap-1 border-t border-[var(--color-outline-variant)] pt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline">
              <span>Go to For Editors</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </article>
        </div>
      </section>

      <section id="journal-editorial-directory" className="border-y border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-1">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Contact a Journal Editorial Office</h2>
            <p className="max-w-prose text-sm leading-6 text-[var(--color-on-surface-muted)]">
              For manuscript-specific queries, peer review status, or corrections, contact the dedicated editorial office for your target journal.
            </p>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
            {journals.map((journal) => (
              <article
                key={journal.id}
                className="flex h-full flex-col justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4"
              >
                <div className="flex items-start gap-2">
                  <span
                    className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: journal.accentHex }}
                    aria-hidden="true"
                  />
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{journal.name}</h3>
                    <a
                      href={`mailto:${journal.slug}.editorial@kavora-publishing.com`}
                      className="break-all font-mono text-xs font-medium text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)] hover:underline"
                    >
                      {journal.slug}.editorial@kavora-publishing.com
                    </a>
                  </div>
                </div>
                <Link
                  href={`/${journal.slug}`}
                  className="inline-flex items-center gap-1 border-t border-[var(--color-outline-variant)] pt-1 text-sm font-semibold text-[var(--color-primary)] hover:underline"
                >
                  <span>Journal homepage</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 md:p-8 lg:col-span-7">
            <h2 className="mb-1 font-serif text-2xl font-semibold text-[var(--color-primary)]">Send a Message</h2>
            <p className="mb-8 text-sm text-[var(--color-on-surface-muted)]">
              Complete the form below and our team will route your enquiry to the appropriate office.
            </p>
            <ContactForm journals={journals.map((j) => ({ name: j.name }))} />
          </div>

          <aside className="flex flex-col gap-6 lg:col-span-5">
            <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
              <div className="flex items-center gap-2 text-[var(--color-primary)]">
                <Clock className="h-5 w-5" aria-hidden="true" />
                <h3 className="font-serif text-xl font-semibold">Response Time</h3>
              </div>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">
                We aim to respond within <strong className="text-[var(--color-on-surface)]">2 business days</strong>. Urgent corrections or integrity reports are prioritized by our COPE ethics team.
              </p>
            </div>

            <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
              <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Publisher Registered Office</h3>
              <address className="flex flex-col gap-1 text-sm leading-6 not-italic text-[var(--color-on-surface)]">
                <span><strong>Kavora Scientific Publishing Ltd</strong></span>
                <span>42 Bloomsbury Square, Suite 4B</span>
                <span>London WC1A 2RL, United Kingdom</span>
              </address>
              <div className="flex flex-col gap-1 border-t border-[var(--color-outline-variant)] pt-2 font-mono text-xs tabular-nums text-[var(--color-on-surface-muted)]">
                <span>Company Reg. No. 11482904 (England &amp; Wales)</span>
                <span>Crossref Prefix: 10.5555 · CODEN Prefix: KAVS</span>
              </div>
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-1 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] p-4 text-[var(--color-on-surface-muted)]">
                <MapPin className="h-8 w-8 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[var(--color-primary)]">Bloomsbury, London WC1A 2RL</span>
                <span className="text-sm">Interactive map embed placeholder (16:9)</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
        <div className="mx-auto max-w-4xl px-4 md:px-6 lg:px-8">
          <h2 className="mb-8 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Common Contact Questions</h2>
          <div className="flex flex-col gap-2">
            {faqs.map((faq, i) => (
              <details
                key={faq.question}
                open={i === 0}
                className="group overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)]"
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
        </div>
      </section>
    </>
  );
}
