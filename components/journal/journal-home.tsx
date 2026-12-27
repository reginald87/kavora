import Link from "next/link";
import { getHomepageArticlesByJournal } from "@/lib/queries/articles";
import { getCurrentIssue } from "@/lib/queries/issues";
import { getPublicSpecialIssuesByJournal } from "@/lib/queries/special-issues";
import type { PublicJournal } from "@/lib/queries/journals";
import { JournalCarousels } from "@/components/journal/journal-carousels";
import { JournalSubHeader } from "@/components/journal/journal-subheader";
import { getSiteContentMap } from "@/lib/queries/site-content";

type JournalHomeProps = { journal: PublicJournal };

function roleLabel(role: string) {
  return role.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export async function JournalHome({ journal }: JournalHomeProps) {
  const c = await getSiteContentMap();
  const [articles, currentIssue, specialIssues] = await Promise.all([
    getHomepageArticlesByJournal(journal.id),
    getCurrentIssue(journal.id),
    getPublicSpecialIssuesByJournal(journal.id),
  ]);
  const editorInChiefMember = journal.editorialBoard.find(
    (member) => member.role === "EDITOR_IN_CHIEF" || member.userId === journal.editorId,
  );
  const editorInChiefName = journal.editor?.name ?? editorInChiefMember?.name;
  const managingEditorName = journal.homeManagingEditorName;
  const boardMembers = journal.editorialBoard.filter(
    (member) => member.userId !== journal.editorId && member.id !== editorInChiefMember?.id,
  );
  const publicBoardCount = boardMembers.length + (editorInChiefName ? 1 : 0);
  const homepageMetrics = [
    ...(journal.citeScore ? [{ label: "CiteScore", value: journal.citeScore, source: null, asOf: null }] : []),
    ...(journal.impactFactor ? [{ label: "Impact Factor", value: journal.impactFactor, source: null, asOf: null }] : []),
    ...journal.metrics.map((metric) => ({ label: metric.label, value: metric.value, source: metric.source, asOf: metric.asOf })),
  ];

  return (
    <>
      <div className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-4 py-2 text-sm text-[var(--color-on-surface-muted)] md:px-6 lg:px-8">
          <Link href="/" className="hover:text-[var(--color-primary)] hover:underline">{c.journalBreadcrumbHome}</Link>
          <span aria-hidden="true">/</span>
          <Link href="/journals" className="hover:text-[var(--color-primary)] hover:underline">{c.journalBreadcrumbJournals}</Link>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[var(--color-primary)]">{journal.name}</span>
        </div>
      </div>

      <section className="border-b border-[var(--color-outline-variant)] bg-[var(--journal-accent)] py-8 text-[var(--color-on-primary)] lg:py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="hidden sm:flex lg:col-span-2">
              <div
                className={`flex h-48 w-36 shrink-0 flex-col justify-between rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] p-4 shadow-md ${journal.coverImageUrl ? "bg-cover bg-center text-white" : "bg-[var(--color-surface-card)] text-[var(--color-on-surface)]"}`}
                style={journal.coverImageUrl ? {
                  backgroundImage: `linear-gradient(180deg, rgb(0 0 0 / 0.15), rgb(0 0 0 / 0.72)), url("${journal.coverImageUrl}")`,
                } : undefined}
              >
                <div className="flex flex-col gap-1">
                  <div className="h-2 w-full rounded-[var(--radius-sm)] bg-[var(--journal-accent)]" />
                  <span className={`text-xs font-semibold uppercase ${journal.coverImageUrl ? "text-white" : "text-[var(--journal-accent)]"}`}>Kavora · {journal.code}</span>
                  <span className={`font-serif text-base font-semibold leading-tight ${journal.coverImageUrl ? "text-white" : "text-[var(--color-primary)]"}`}>
                    {journal.shortName ?? journal.name}
                  </span>
                </div>
                <div className={`flex flex-col border-t pt-1 font-mono text-xs tabular-nums ${journal.coverImageUrl ? "border-white/50 text-white" : "border-[var(--color-outline-variant)] text-[var(--color-on-surface-muted)]"}`}>
                  {currentIssue ? (
                    <>
                      <span>{c.journalVolumeAbbrev} {currentIssue.volume} · {c.journalNumberAbbrev} {currentIssue.number}</span>
                      <span>{currentIssue.year}</span>
                    </>
                  ) : (
                    <span>{c.journalHomeIssueNotPublished}</span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--color-success-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-success-container)]">
                  {journal.accessModel ?? c.journalHomeAccessNotSpecified}
                </span>
                {journal.issn && (
                  <span className="rounded-[var(--radius-badge)] bg-[var(--color-surface-card)] px-2 py-1 font-mono text-xs font-medium tabular-nums text-[var(--color-on-surface)]">
                    {journal.code} · ISSN {journal.issn}
                  </span>
                )}
                {journal.frequency && <span className="text-xs font-semibold text-[var(--color-on-primary)]">{journal.frequency}</span>}
                {journal.peerReviewPolicy && <span className="text-xs font-semibold text-[var(--color-on-primary)]">{journal.peerReviewPolicy}</span>}
              </div>

              <h1 className="text-balance font-serif text-[30px] font-bold leading-[38px] tracking-tight text-[var(--color-on-primary)] md:text-[44px] md:leading-[52px]">
                {journal.name}
              </h1>

              {journal.tagline && (
                <p className="max-w-prose text-lg font-semibold leading-7 text-[var(--color-on-primary)]">{journal.tagline}</p>
              )}
              <p className="max-w-prose text-pretty text-base leading-7 text-[var(--color-on-primary)]">
                {journal.description ?? c.journalAboutNoMission}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Link
                  href="/submit"
                  className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-accent)] px-6 py-2 text-sm font-semibold text-[var(--color-on-accent)] transition-colors hover:bg-[var(--color-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-on-primary)]"
                >
                  {c.journalHomeSubmitPaper}
                </Link>
                <Link
                  href={`/${journal.slug}/for-authors`}
                  className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-6 py-2 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-surface-subtle)]"
                >
                  {c.journalHomeGuideForAuthors}
                </Link>
              </div>
            </div>

            <div className="lg:col-span-3">
              {homepageMetrics.length > 0 && (
                <dl className="grid grid-cols-2 gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 text-[var(--color-on-surface)]">
                  {homepageMetrics.slice(0, 4).map((metric) => (
                    <div key={metric.label} className="flex flex-col">
                      <dt className="text-xs font-semibold text-[var(--color-on-surface-muted)]">{metric.label}</dt>
                      <dd className="font-serif text-2xl font-semibold tabular-nums text-[var(--color-primary)]">{metric.value}</dd>
                      {(metric.source || metric.asOf) && <dd className="mt-1 text-[10px] leading-4 text-[var(--color-on-surface-muted)]">{[metric.source, metric.asOf].filter(Boolean).join(" · ")}</dd>}
                    </div>
                  ))}
                </dl>
              )}
            </div>
          </div>
        </div>
      </section>

      <JournalSubHeader journal={{ slug: journal.slug, code: journal.code, name: journal.name }} />

      <JournalCarousels
        featuredHeading={journal.homeFeaturedHeading}
        featuredSubtitle={journal.homeFeaturedSubtitle}
        articles={articles.map((article) => ({
          id: article.id,
          title: article.title,
          summary: article.abstract,
          articleType: article.articleType,
          authors: article.authorDetails.length > 0
            ? article.authorDetails.map((author) => author.name)
            : JSON.parse(article.authors) as string[],
          publishedAt: article.publishedAt,
          doi: article.doi,
        }))}
        specialIssueHeading={journal.homeSpecialIssuesHeading}
        specialIssueSubtitle={journal.homeSpecialIssuesSubtitle}
        specialIssues={specialIssues.map((specialIssue) => ({
          slug: specialIssue.slug,
          title: specialIssue.title,
          summary: specialIssue.summary,
          status: specialIssue.status,
          submissionDeadline: specialIssue.submissionDeadline,
          guestEditors: specialIssue.guestEditors.map((editor) => ({
            name: editor.name,
            institution: editor.institution,
          })),
        }))}
        journalSlug={journal.slug}
        labels={{ prev: c.journalPrev, next: c.journalNext, featuredArticles: c.journalFeaturedArticles, readArticle: c.journalReadArticle, noArticles: c.journalNoArticles, specialIssues: c.journalSpecialIssuesTitle, guestEditors: c.journalGuestEditors, viewCall: c.journalViewCall, viewCollection: c.journalViewCollection, noSpecialIssues: c.journalNoSpecialIssues }}
      />

      <section id="aims-scope" className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-7">
            <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{c.journalHomeAimsScope}</h2>
            {journal.aboutAims && <p className="text-pretty text-base leading-7 text-[var(--color-on-surface-muted)]">{journal.aboutAims}</p>}
            {journal.aboutScope && (
              <div>
                <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.journalHomeScope}</h3>
                <p className="mt-2 whitespace-pre-wrap text-pretty text-base leading-7 text-[var(--color-on-surface-muted)]">{journal.aboutScope}</p>
              </div>
            )}
            {journal.researchAreas.length > 0 && (
              <div>
                <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.journalHomeResearchAreas}</h3>
                <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                  {journal.researchAreas.map((area) => (
                    <li key={area.id} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4">
                      <h4 className="font-semibold text-[var(--color-primary)]">{area.title}</h4>
                      {area.description && <p className="mt-1 text-sm leading-6 text-[var(--color-on-surface-muted)]">{area.description}</p>}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {(journal.peerReviewPolicy || journal.ethicsPolicy) && (
              <div className="grid grid-cols-1 gap-4 pt-2 sm:grid-cols-2">
                {journal.peerReviewPolicy && (
                  <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4">
                    <span className="text-sm font-semibold text-[var(--color-primary)]">{c.journalHomePeerReview}</span>
                    <p className="mt-1 text-sm leading-6 text-[var(--color-on-surface-muted)]">{journal.peerReviewPolicy}</p>
                  </div>
                )}
                {journal.ethicsPolicy && (
                  <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4">
                    <span className="text-sm font-semibold text-[var(--color-primary)]">{c.journalHomeResearchEthics}</span>
                    <p className="mt-1 text-sm leading-6 text-[var(--color-on-surface-muted)]">{journal.ethicsPolicy}</p>
                  </div>
                )}
              </div>
            )}
            {!journal.aboutAims && !journal.aboutScope && journal.researchAreas.length === 0 && (
              <p className="text-sm text-[var(--color-on-surface-muted)]">{c.journalHomeAimsNotPublished}</p>
            )}
          </div>

          <aside id="editorial-board" className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6 lg:col-span-5">
            <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{c.journalHomeEditorialLeadership}</h2>
            <div className="flex flex-col gap-1 border-b border-[var(--color-outline-variant)] pb-4">
              <span className="text-xs font-semibold uppercase text-[var(--journal-accent)]">{c.journalHomeEditorInChief}</span>
              <span className="text-base font-semibold text-[var(--color-primary)]">{editorInChiefName ?? "Not listed"}</span>
              {editorInChiefMember?.institution && <span className="text-sm text-[var(--color-on-surface-muted)]">{editorInChiefMember.institution}</span>}
            </div>
            <div className="flex flex-col gap-1">
              <span className="text-xs font-semibold uppercase text-[var(--color-on-surface-muted)]">{c.journalHomeEditorialBoardLabel}</span>
              {boardMembers.slice(0, 3).map((member) => (
                <span key={member.id} className="text-sm text-[var(--color-on-surface)]">
                  {member.name} · {roleLabel(member.role)}
                </span>
              ))}
              {boardMembers.length === 0 && <span className="text-sm text-[var(--color-on-surface-muted)]">{c.journalHomeNoBoardProfiles}</span>}
            </div>
            <Link href={`/${journal.slug}/editorial-board`} className="pt-1 text-sm font-semibold text-[var(--color-primary)] hover:underline">
              View Editorial Board ({publicBoardCount} {publicBoardCount === 1 ? "profile" : "profiles"}) →
            </Link>
          </aside>
        </div>
      </section>

      <section id="journal-contact" className="border-t border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-12">
        <div className="mx-auto max-w-7xl px-4 md:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">{c.journalContactTitle}</h2>
              <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{journal.homeContactSubtitle}</p>
            </div>
            <Link href="/contact" className="text-sm font-semibold text-[var(--color-primary)] hover:underline">← All Publisher Contacts</Link>
          </div>

          <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-3">
            {journal.editorialEmail && (
              <div className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6">
                <span className="text-xs font-semibold text-[var(--journal-accent)]">{c.journalContactEditorialOffice}</span>
                <a href={`mailto:${journal.editorialEmail}`} className="break-all text-base font-semibold text-[var(--color-primary)] hover:underline">{journal.editorialEmail}</a>
                {journal.contactResponseTime && <span className="text-sm text-[var(--color-on-surface-muted)]">{journal.contactResponseTime}</span>}
                {journal.editorialContactDescription && <span className="text-sm text-[var(--color-on-surface-muted)]">{journal.editorialContactDescription}</span>}
              </div>
            )}
            {(managingEditorName || journal.productionEmail) && (
              <div className="flex flex-col gap-1 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6">
                <span className="text-xs font-semibold text-[var(--journal-accent)]">{c.journalHomeManagingEditor}</span>
                {managingEditorName && <span className="text-base font-semibold text-[var(--color-primary)]">{managingEditorName}</span>}
                {journal.productionEmail && <a href={`mailto:${journal.productionEmail}`} className="break-all text-sm text-[var(--color-primary)] hover:underline">{journal.productionEmail}</a>}
                {journal.productionContactDescription && <span className="text-sm text-[var(--color-on-surface-muted)]">{journal.productionContactDescription}</span>}
              </div>
            )}
            <div className="flex flex-col justify-between gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6">
              <div>
                <span className="text-xs font-semibold text-[var(--journal-accent)]">{c.journalHomeDirectSubmission}</span>
                <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{journal.homeSubmissionPrompt}</p>
              </div>
              <Link
                href={`/${journal.slug}/contact`}
                className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-primary-hover)]"
              >
                Message Editorial Office
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
