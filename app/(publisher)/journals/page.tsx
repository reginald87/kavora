import type { Metadata } from "next";
import { getJournalsForDirectory } from "@/lib/queries/journals";
import { getPublicSpecialIssuesAcrossJournals } from "@/lib/queries/special-issues";
import { getSiteContentMap } from "@/lib/queries/site-content";
import type { JournalDirectoryItem } from "@/lib/directory";
import { FeaturedJournalsCarousel } from "@/components/publisher/featured-journals-carousel";
import { JournalsDirectory } from "@/components/publisher/journals-directory";
import { JOURNAL_ACCENTS_BY_SLUG, type JournalSlug } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Journals Directory",
  description: "Browse Kavora journals and view their publication details and editorial information.",
};

export default async function JournalsDirectoryPage() {
  const [journals, specialIssues, c] = await Promise.all([
    getJournalsForDirectory(),
    getPublicSpecialIssuesAcrossJournals(),
    getSiteContentMap(),
  ]);
  const items: JournalDirectoryItem[] = journals.map((j) => ({
    slug: j.slug,
    code: j.code,
    name: j.name,
    description: j.description,
    issn: j.issn,
    frequency: j.frequency,
    accessModel: j.accessModel,
    citeScore: j.citeScore,
    impactFactor: j.impactFactor,
    accentHex: JOURNAL_ACCENTS_BY_SLUG[j.slug as JournalSlug] ?? j.accentHex,
    subjectArea: j.discipline,
    editorInChief: j.editorialBoard[0]?.name ?? j.editor?.name ?? null,
    indexedIn: j.indexingServices.map((service) => service.name),
  }));

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-6 lg:px-8">
      <div className="mb-8 flex flex-col gap-2">
        <h1 className="font-serif text-[30px] font-bold leading-[38px] tracking-tight text-[var(--color-primary)] md:text-[44px] md:leading-[52px]">
          {c.journalsDirectoryTitle}
        </h1>
        <p className="max-w-prose text-base leading-7 text-[var(--color-on-surface-muted)]">
          {c.journalsDirectoryIntro}
        </p>
      </div>

      <FeaturedJournalsCarousel
        specialIssues={specialIssues.map((item) => ({
          id: item.id,
          slug: item.slug,
          title: item.title,
          summary: item.summary,
          status: item.status,
          submissionDeadline: item.submissionDeadline?.toISOString() ?? null,
          journal: item.journal,
        }))}
        title={c.journalsCallsTitle}
        subtitle={c.journalsCallsSubtitle}
        emptyLabel={c.journalsCallsEmpty}
      />
      <JournalsDirectory journals={items} labels={{ allSubjects: c.journalsFilterAllSubjects, allModels: c.journalsFilterAllModels, allFrequencies: c.journalsFilterAllFrequencies, showing: c.journalsShowingLabel, filters: c.journalsFiltersLabel, reset: c.journalsResetLabel, apply: c.journalsApplyFiltersLabel, submitPaper: c.journalsSubmitPaperLabel, visitJournal: c.journalsVisitJournalLabel, previous: c.journalsPreviousLabel, next: c.journalsNextLabel, subjectArea: c.journalsSubjectArea, accessModel: c.journalsAccessModel, frequency: c.journalsFrequency, editorInChief: c.journalHomeEditorInChief, indexedIn: c.footerIndexedIn }} />
    </div>
  );
}