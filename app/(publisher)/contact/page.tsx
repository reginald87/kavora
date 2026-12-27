import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ChevronDown, Clock, FilePenLine, Gavel, Mail, MapPin } from "lucide-react";
import { getJournals } from "@/lib/queries/journals";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { parseFaq } from "@/lib/site-content-utils";
import { ContactForm } from "@/components/publisher/contact-form";

export const metadata: Metadata = {
  title: "Contact",
  description: "General enquiries, editorial offices, and author support for Kavora Scientific Publishing Ltd.",
};

export default async function ContactPage() {
  const [journals, c] = await Promise.all([getJournals(), getSiteContentMap()]);
  const fallbackFaqs = [
    { question: "How do I submit a manuscript?", answer: "Review formatting templates and submission steps on our For Authors page before uploading your manuscript." },
    { question: "How do I contact a specific journal?", answer: "Use the journal editorial directory on this page to find the direct email and contact page for each journal." },
    { question: "How do I report an error in a published article?", answer: "Include the article DOI and a summary of the issue in the contact form, or consult the editorial policy pages." },
    { question: "How do I request permissions?", answer: "Reuse rights depend on the license shown on each published article. For permissions questions, contact the publisher." },
  ];
  const faqs = parseFaq([c.contactFAQ1, c.contactFAQ2, c.contactFAQ3].filter(Boolean).join("\n---\n"), fallbackFaqs);

  return (
    <>
      <section className="border-b border-[var(--color-outline-variant)] bg-[var(--color-primary)] py-12 text-[var(--color-on-primary)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-4 md:px-6 lg:px-8">
          <h1 className="text-balance font-serif text-[30px] font-bold leading-[38px] tracking-tight text-[var(--color-on-primary)] md:text-[44px] md:leading-[52px]">{c.contactTitle}</h1>
          <p className="max-w-prose text-base leading-7 text-[var(--color-on-primary)]/90">{c.contactIntro}</p>
        </div>
      </section>

      <section aria-label="Quick contact channels" className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
          <article className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]"><Mail className="h-5 w-5" aria-hidden="true" /></div>
              <h2 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{c.contactGeneralTitle}</h2>
              <a href={`mailto:${c.contactGeneralEmail}`} className="break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">{c.contactGeneralEmail}</a>
              <p className="text-sm leading-6 tabular-nums text-[var(--color-on-surface-muted)]">{c.contactGeneralPhone}</p>
            </div>
            <p className="border-t border-[var(--color-outline-variant)] pt-2 text-sm text-[var(--color-on-surface-muted)]">{c.contactGeneralHours}</p>
          </article>

          <article className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-accent-container)] text-[var(--color-on-accent-container)]"><FilePenLine className="h-5 w-5" aria-hidden="true" /></div>
              <h2 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{c.contactAuthorTitle}</h2>
              <a href={`mailto:${c.contactAuthorEmail}`} className="break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">{c.contactAuthorEmail}</a>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.contactAuthorBody}</p>
            </div>
            <Link href="/for-authors" className="inline-flex items-center gap-1 border-t border-[var(--color-outline-variant)] pt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline"><span>{c.headerForAuthors}</span><ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </article>

          <article className="flex h-full flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
            <div className="flex flex-col gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]"><Gavel className="h-5 w-5" aria-hidden="true" /></div>
              <h2 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{c.contactEditorialTitle}</h2>
              <a href={`mailto:${c.contactEditorialEmail}`} className="break-all text-sm font-semibold text-[var(--color-primary)] hover:underline">{c.contactEditorialEmail}</a>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.contactEditorialBody}</p>
            </div>
            <Link href="/for-editors" className="inline-flex items-center gap-1 border-t border-[var(--color-outline-variant)] pt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline"><span>{c.headerForEditors}</span><ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
          </article>
        </div>
      </section>

      <section id="journal-editorial-directory" className="border-y border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-1">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{c.contactDirectoryTitle}</h2>
            <p className="max-w-prose text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.contactDirectoryIntro}</p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 lg:grid-cols-3">
            {journals.map((journal) => (
              <article key={journal.id} className="flex h-full flex-col justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
                <div className="flex items-start gap-2">
                  <span className="mt-1.5 h-3 w-3 shrink-0 rounded-full" style={{ backgroundColor: journal.accentHex }} aria-hidden="true" />
                  <div className="flex min-w-0 flex-col gap-1">
                    <h3 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{journal.name}</h3>
                    <a href={`mailto:${journal.slug}.editorial@kavora-publishing.com`} className="break-all font-mono text-xs font-medium text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)] hover:underline">{journal.slug}.editorial@kavora-publishing.com</a>
                  </div>
                </div>
                <Link href={`/${journal.slug}`} className="inline-flex items-center gap-1 border-t border-[var(--color-outline-variant)] pt-1 text-sm font-semibold text-[var(--color-primary)] hover:underline"><span>{c.contactJournalHomepageLabel}</span><ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 md:p-8 lg:col-span-7">
            <h2 className="mb-1 font-serif text-2xl font-semibold text-[var(--color-primary)]">{c.contactFormTitle}</h2>
            <p className="mb-8 text-sm text-[var(--color-on-surface-muted)]">{c.contactFormIntro}</p>
            <ContactForm journals={journals.map((j) => ({ name: j.name }))} labels={{ name: c.contactFormNameLabel, email: c.contactFormEmailLabel, role: c.contactFormRoleLabel, journal: c.contactFormJournalLabel, subject: c.contactFormSubjectLabel, message: c.contactFormMessageLabel, attachment: c.contactFormAttachmentLabel, consent: c.contactFormConsentLabel, privacy: c.contactFormConsentLinkLabel, submit: c.contactFormSubmitLabel, directEmail: c.contactFormDirectEmailLabel, successTitle: c.contactFormSuccessTitle, successBody: c.contactFormSuccessBody, sendAnother: c.contactFormSendAnotherLabel, required: c.contactFormRequired, referenceLabel: c.contactFormReferenceLabel, generalOption: c.contactFormGeneralOption, roleReader: c.authRoleReader, roleAuthor: c.authRoleAuthor, roleReviewer: c.authRoleReviewer, roleEditor: c.authRoleEditor, roleOther: c.contactFormRoleOther }} />
          </div>

          <aside className="flex flex-col gap-6 lg:col-span-5">
            <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
              <div className="flex items-center gap-2 text-[var(--color-primary)]"><Clock className="h-5 w-5" aria-hidden="true" /><h3 className="font-serif text-xl font-semibold">{c.contactResponseTitle}</h3></div>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.contactResponseBody}</p>
            </div>
            <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
              <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.contactOfficeTitle}</h3>
              <address className="flex flex-col gap-1 whitespace-pre-line text-sm leading-6 not-italic text-[var(--color-on-surface)]">
                <span><strong>{c.footerCompany}</strong></span>
                <span>{c.contactOfficeAddress}</span>
              </address>
              <div className="whitespace-pre-line border-t border-[var(--color-outline-variant)] pt-2 font-mono text-xs tabular-nums text-[var(--color-on-surface-muted)]">{c.contactOfficeMeta}</div>
              <div className="flex aspect-video w-full flex-col items-center justify-center gap-1 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] p-4 text-[var(--color-on-surface-muted)]">
                <MapPin className="h-8 w-8 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="text-sm font-semibold text-[var(--color-primary)]">{c.footerLocation}</span>
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
        <div className="mx-auto max-w-4xl px-4 md:px-6 lg:px-8">
          <h2 className="mb-8 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{c.contactFaqTitle}</h2>
          <div className="flex flex-col gap-2">
            {faqs.map((faq, i) => (
              <details key={faq.question} open={i === 0} className="group overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)]">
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