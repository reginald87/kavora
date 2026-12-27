import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { PublicJournal } from "@/lib/queries/journals";
import { JournalContactForm } from "@/components/journal/journal-contact-form";
import { getSiteContentMap } from "@/lib/queries/site-content";

export async function JournalContactBlock({ journal }: { journal: PublicJournal }) {
  const c = await getSiteContentMap();
  const editorInChief = journal.editor?.name
    ?? journal.editorialBoard.find((member) => member.role === "EDITOR_IN_CHIEF")?.name;

  return (
    <section
      aria-label={c.journalContactTitle}
      className="mx-auto max-w-7xl overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]"
    >
      <div className="h-2.5 w-full" style={{ backgroundColor: journal.accentHex }} />

      <div className="flex flex-col gap-8 p-5 md:p-8">
        <div className="flex flex-col gap-4 border-b border-[var(--color-outline-variant)] pb-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">{journal.code} · Contact</span>
            <h2 className="mt-2 font-serif text-2xl font-semibold leading-tight text-[var(--color-primary)]">{c.journalContactTitle}</h2>
            <p className="mt-2 text-base text-[var(--color-on-surface-muted)]">{journal.name}</p>
            {journal.contactIntroduction && <p className="mt-3 max-w-3xl whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{journal.contactIntroduction}</p>}
          </div>
          <Link href="/contact" className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>{c.journalContactPublisherPage}</span>
          </Link>
        </div>

        <div className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-3">
          {(journal.editorialEmail || journal.contactPhone || journal.contactAddress) && (
            <div className="flex h-full flex-col gap-1 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
              <span className="text-xs font-semibold text-[var(--color-on-surface-muted)]">{c.journalContactEditorialOffice}</span>
              {journal.editorialEmail && <a href={`mailto:${journal.editorialEmail}`} className="break-all font-mono text-xs font-medium text-[var(--color-primary)] hover:underline">{journal.editorialEmail}</a>}
              {journal.contactPhone && <a href={`tel:${journal.contactPhone}`} className="text-sm font-medium text-[var(--color-primary)] hover:underline">{journal.contactPhone}</a>}
              {journal.contactAddress && <p className="whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{journal.contactAddress}</p>}
              {journal.contactResponseTime && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{journal.contactResponseTime}</p>}
              {journal.editorialContactDescription && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{journal.editorialContactDescription}</p>}
            </div>
          )}

          {editorInChief && (
            <div className="flex h-full flex-col gap-1 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
              <span className="text-xs font-semibold text-[var(--color-on-surface-muted)]">{c.journalHomeEditorInChief}</span>
              <span className="text-base font-semibold text-[var(--color-primary)]">{editorInChief}</span>
              <span className="text-sm text-[var(--color-on-surface-muted)]">{c.journalContactEditorAppeals}</span>
            </div>
          )}

          {journal.productionEmail && (
            <div className="flex h-full flex-col gap-1 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
              <span className="text-xs font-semibold text-[var(--color-on-surface-muted)]">{c.journalContactManagingProduction}</span>
              <a href={`mailto:${journal.productionEmail}`} className="break-all font-mono text-xs font-medium text-[var(--color-primary)] hover:underline">{journal.productionEmail}</a>
              {journal.productionContactDescription && <span className="text-sm text-[var(--color-on-surface-muted)]">{journal.productionContactDescription}</span>}
            </div>
          )}
        </div>

        <JournalContactForm journalId={journal.id} journalName={journal.name} journalCode={journal.code} labels={{
          title:c.journalContactFormTitle, intro:c.journalContactFormIntro, fullName:c.journalContactFullName, email:c.journalContactEmail, role:c.journalContactRole, rolePlaceholder:c.journalContactRolePlaceholder, journal:c.journalContactJournal, subject:c.journalContactSubject, message:c.journalContactMessage,
          namePlaceholder:c.journalContactNamePlaceholder, emailPlaceholder:c.journalContactEmailPlaceholder, subjectPlaceholder:c.journalContactSubjectPlaceholder, messagePlaceholder:c.journalContactMessagePlaceholder, sending:c.journalContactSending, send:c.journalContactSend, publisherSupport:c.journalContactPublisherSupport,
          roleAuthor:c.authRoleAuthor, roleReviewer:c.authRoleReviewer, roleReader:c.authRoleReader, roleEditor:c.authRoleEditor, roleOther:c.contactFormRoleOther,
        }} />
      </div>
    </section>
  );
}
