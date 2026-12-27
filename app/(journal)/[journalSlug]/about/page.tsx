import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/lib/queries/journals";
import { getSiteContentMap } from "@/lib/queries/site-content";

async function AboutJournalContent({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const [journal, c] = await Promise.all([getJournalBySlug(journalSlug), getSiteContentMap()]);
  if (!journal) notFound();

  const journalFacts = [
    { label: c.journalAboutIssn, value: journal.issn },
    { label: c.journalAboutFrequency, value: journal.frequency },
    { label: c.journalAboutAccessModel, value: journal.accessModel },
    { label: c.journalAboutCiteScore, value: journal.citeScore },
    { label: c.journalAboutImpactFactor, value: journal.impactFactor },
    {
      label: c.journalAboutApc,
      value:
        journal.apcAmountCents === null
          ? null
          : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(journal.apcAmountCents / 100),
    },
  ].filter((fact): fact is { label: string; value: string } => Boolean(fact.value));
  const policyCards = [
    { title: c.journalAboutEditorialPolicy, value: journal.editorialPolicy },
    { title: c.journalHomePeerReview, value: journal.peerReviewPolicy },
    { title: c.journalHomeResearchEthics, value: journal.ethicsPolicy },
    { title: c.journalAboutCopyright, value: journal.copyrightPolicy },
    { title: c.journalAboutLicense, value: journal.licensePolicy },
    { title: c.journalAboutWaivers, value: journal.waiverPolicy },
    { title: c.journalAboutDataAvailability, value: journal.dataAvailabilityPolicy },
  ].filter((item) => item.value);

  return (
    <>
      <section className="container-page py-12 md:py-16">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="flex flex-col gap-4 lg:col-span-8">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{c.journalAboutMissionTitle}</h2>
            {journal.aboutAims ? (
              <p className="max-w-prose whitespace-pre-wrap text-base leading-7 text-[var(--color-on-surface)]">{journal.aboutAims}</p>
            ) : (
              <p className="max-w-prose text-base leading-7 text-[var(--color-on-surface-muted)]">{c.journalAboutNoMission}</p>
            )}
          </div>

          {journalFacts.length > 0 && (
            <aside className="grid grid-cols-2 gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] lg:col-span-4 lg:p-6">
              {journalFacts.map((fact) => (
                <div key={fact.label} className="flex min-w-0 flex-col gap-1">
                  <span className="font-serif text-xl font-semibold tabular-nums text-[var(--color-primary)]">{fact.value}</span>
                  <span className="text-xs font-semibold text-[var(--color-on-surface-muted)]">{fact.label}</span>
                </div>
              ))}
            </aside>
          )}
        </div>
      </section>

      <section className="border-y border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12 md:py-16">
        <div className="container-page">
          <div className="mb-6">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{c.journalAboutScopeTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.journalAboutScopeSubtitle}</p>
          </div>
          <article className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6 md:p-8">
            {journal.aboutScope ? (
              <p className="max-w-4xl whitespace-pre-wrap text-base leading-7 text-[var(--color-on-surface)]">{journal.aboutScope}</p>
            ) : (
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.journalAboutNoScope}</p>
            )}
          </article>
        </div>
      </section>

      {journal.researchAreas.length > 0 && (
        <section className="border-y border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12 md:py-16">
          <div className="container-page">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{c.journalAboutResearchAreas}</h2>
            <ul className="mt-6 grid gap-4 md:grid-cols-2">
              {journal.researchAreas.map((area) => (
                <li key={area.id} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-5">
                  <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)]">{area.title}</h3>
                  {area.description && <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{area.description}</p>}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {journal.metrics.length > 0 && (
        <section className="container-page py-12">
          <h2 className="font-serif text-2xl font-bold tracking-tight text-[var(--color-primary)]">{c.journalAboutMetrics}</h2>
          <dl className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {journal.metrics.map((metric) => (
              <div key={metric.id} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
                <dt className="text-sm font-semibold text-[var(--color-on-surface-muted)]">{metric.label}</dt>
                <dd className="mt-1 font-serif text-2xl font-semibold tabular-nums text-[var(--color-primary)]">{metric.value}</dd>
                {(metric.source || metric.asOf) && (
                  <dd className="mt-2 text-xs leading-5 text-[var(--color-on-surface-muted)]">
                    {[metric.source, metric.asOf ? `${c.journalAboutAsOf} ${metric.asOf}` : null].filter(Boolean).join(" • ")}
                  </dd>
                )}
              </div>
            ))}
          </dl>
        </section>
      )}

      <section className="container-page py-12 md:py-16">
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{c.journalAboutPoliciesTitle}</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.journalAboutPoliciesSubtitle}</p>
          </div>
          <Link href={`/${journal.slug}/editorial-board`} className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-primary)] hover:underline">
            {c.journalAboutMeetBoard} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="grid items-stretch gap-5 md:grid-cols-2">
          {policyCards.length > 0 ? policyCards.map((item) => (
            <article key={item.title} className="flex h-full flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
              <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{item.title}</h3>
              <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{item.value}</p>
            </article>
          )) : (
            <article className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 md:col-span-2">
              <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.journalAboutNoPoliciesTitle}</h3>
              <p className="mt-2 text-sm leading-6 text-[var(--color-on-surface-muted)]">{c.journalAboutNoPoliciesBody}</p>
            </article>
          )}

          <article className="flex h-full flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
            <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.journalAboutAccessApc}</h3>
            <dl className="grid grid-cols-2 gap-4 border-y border-[var(--color-outline-variant)] py-4">
              <div>
                <dt className="text-xs font-semibold text-[var(--color-on-surface-muted)]">{c.journalAboutAccessModel}</dt>
                <dd className="mt-1 text-sm font-medium text-[var(--color-on-surface)]">{journal.accessModel ?? c.journalAboutNotSpecified}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold text-[var(--color-on-surface-muted)]">{c.journalAboutStandardApc}</dt>
                <dd className="mt-1 text-sm font-medium text-[var(--color-on-surface)]">
                  {journal.apcAmountCents === null
                    ? c.journalAboutNotConfigured
                    : new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(journal.apcAmountCents / 100)}
                </dd>
              </div>
            </dl>
            <Link href={`/${journal.slug}/contact`} className="mt-auto pt-2 text-sm font-semibold text-[var(--color-primary)] hover:underline">
              {c.journalAboutContactOffice} →
            </Link>
          </article>
        </div>
      </section>

      {journal.indexingServices.length > 0 && (
        <section className="border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12 md:py-16">
          <div className="container-page">
            <h2 className="font-serif text-2xl font-bold tracking-tight text-[var(--color-primary)]">{c.journalAboutIndexing}</h2>
            <ul className="mt-4 flex flex-wrap gap-3">
              {journal.indexingServices.map((service) => (
                <li key={service.id} className="rounded-[var(--radius-badge)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 py-2 text-sm font-medium">
                  {service.url ? <a href={service.url} target="_blank" rel="noreferrer" className="text-[var(--color-primary)] hover:underline">{service.name}</a> : service.name}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}

export default function AboutJournalPage({ params }: { params: Promise<{ journalSlug: string }> }) {
  return (
    <Suspense
      fallback={
        <div className="container-page space-y-8 py-12" aria-hidden="true">
          <div className="h-10 max-w-sm animate-pulse rounded bg-[var(--color-surface-subtle)]" />
          <div className="h-32 w-full animate-pulse rounded bg-[var(--color-surface-subtle)]" />
        </div>
      }
    >
      <AboutJournalContent params={params} />
    </Suspense>
  );
}
