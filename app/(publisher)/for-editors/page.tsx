import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, LayoutDashboard, Scale, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "For Editors",
  description:
    "Editorial governance, peer-review workflow tools, and COPE-aligned ethical standards supporting Editors-in-Chief and Associate Editors across all nine Kavora journals.",
};

const stages = [
  {
    stage: "STAGE 1",
    title: "Triage & Similarity Check",
    body: "Review automated iThenticate similarity reports, scope fit, and statistical reporting checklists before assigning reviewers.",
  },
  {
    stage: "STAGE 2",
    title: "Reviewer Assignment",
    body: "Use conflict-of-interest screening and ORCID expertise matching to invite two or more independent referees.",
  },
  {
    stage: "STAGE 3",
    title: "Decision Synthesis",
    body: "Synthesize referee reports into actionable revision letters or reasoned rejections with clear methodological feedback.",
  },
  {
    stage: "STAGE 4",
    title: "Special Issues & Ethics",
    body: "Coordinate thematic collections with guest editors and escalate integrity concerns to the Kavora Ethics Committee.",
  },
];

const resources = [
  {
    icon: Scale,
    title: "COPE Core Practices Handbook",
    body: "Step-by-step protocols for authorship disputes, retractions, and corrections.",
    href: "/contact",
  },
  {
    icon: Users,
    title: "Special Issue Proposal Guide",
    body: "Criteria and timelines for proposing interdisciplinary thematic collections.",
    href: "/contact",
  },
  {
    icon: LayoutDashboard,
    title: "Editorial Manager Portal",
    body: "Sign in with your Editor or ORCID credentials to manage active submissions.",
    href: "/login",
  },
];

const faqs = [
  {
    question: "How does Kavora handle editorial independence?",
    answer:
      "Editorial decisions rest solely with the Editor-in-Chief and assigned Associate Editors. Commercial and publishing operations have zero influence over acceptance or rejection.",
  },
  {
    question: "What administrative support is provided to Editors-in-Chief?",
    answer:
      "Each journal is paired with a dedicated Kavora Managing Editor who handles technical checks, reviewer reminders, plagiarism screening, and production handoff.",
  },
  {
    question: "How do I apply to join an Editorial Board?",
    answer:
      "Researchers with an established publication record and prior peer-review experience can submit their CV and ORCID iD to the relevant journal's Editor-in-Chief.",
  },
];

export default function ForEditorsPage() {
  return (
    <>
      <section className="border-b border-[var(--color-outline-variant)] bg-[var(--color-primary)] py-12 text-[var(--color-on-primary)]">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 md:px-6 lg:px-8">
          <h1 className="font-serif text-[30px] font-bold leading-[38px] tracking-tight text-[var(--color-on-primary)] md:text-[44px] md:leading-[52px]">
            For Editors
          </h1>
          <p className="max-w-prose text-base leading-7 text-[var(--color-on-primary)]/90">
            Editorial governance, peer-review workflow tools, and COPE-aligned ethical standards supporting Editors-in-Chief and Associate Editors across all nine Kavora journals.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <h2 className="mb-8 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Editorial Handling Workflow</h2>
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-4">
          {stages.map((s) => (
            <article
              key={s.stage}
              className="flex h-full flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6"
            >
              <span className="w-fit rounded-[var(--radius-badge)] bg-[var(--color-primary-container)] px-2 py-1 font-mono text-xs font-medium text-[var(--color-on-primary-container)]">
                {s.stage}
              </span>
              <h3 className="font-serif text-xl font-semibold leading-7 text-[var(--color-primary)]">{s.title}</h3>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{s.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="border-y border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <h2 className="mb-8 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Editorial Resources &amp; Governance</h2>
          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2 lg:grid-cols-3">
            {resources.map((r) => {
              const Icon = r.icon;
              return (
                <Link
                  key={r.title}
                  href={r.href}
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
        <h2 className="mb-8 font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Editorial Board FAQ</h2>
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
