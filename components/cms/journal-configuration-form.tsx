"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Activity, Clock3, Receipt, ShieldCheck } from "lucide-react";
import { updateJournalAction, type JournalActionState } from "@/app/actions/cms";

type JournalConfiguration = {
  id: string;
  code: string;
  slug: string;
  name: string;
  shortName: string | null;
  tagline: string | null;
  coverImageUrl: string | null;
  issn: string | null;
  discipline: string | null;
  frequency: string | null;
  accessModel: string | null;
  apcAmountCents: number | null;
  description: string | null;
  aboutAims: string | null;
  aboutScope: string | null;
  editorialPolicy: string | null;
  peerReviewPolicy: string | null;
  ethicsPolicy: string | null;
  copyrightPolicy: string | null;
  licensePolicy: string | null;
  waiverPolicy: string | null;
  dataAvailabilityPolicy: string | null;
  authorGuidelines: string | null;
  reviewerGuidelines: string | null;
  editorialEmail: string | null;
  productionEmail: string | null;
  contactPhone: string | null;
  contactAddress: string | null;
  contactResponseTime: string | null;
  contactIntroduction: string | null;
  editorialContactDescription: string | null;
  productionContactDescription: string | null;
  homeFeaturedHeading: string | null;
  homeFeaturedSubtitle: string | null;
  homeSpecialIssuesHeading: string | null;
  homeSpecialIssuesSubtitle: string | null;
  homeContactSubtitle: string | null;
  homeManagingEditorName: string | null;
  homeSubmissionPrompt: string | null;
  citeScore: string | null;
  impactFactor: string | null;
  indexingServices: { name: string; url: string | null }[];
  researchAreas: { title: string; description: string | null }[];
  metrics: { label: string; value: string; source: string | null; asOf: string | null }[];
  editorId: string | null;
  accentHex: string;
};

type EditorialStaff = {
  id: string;
  name: string;
};

type JournalSnapshot = {
  activeQueue: number;
  openReviews: number;
  activeBoardMembers: number;
  currentIssue: string;
};

type JournalAuditEvent = {
  id: string;
  action: string;
  description: string;
  actorName: string;
  occurredAt: string;
};

const inputClass = "mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 text-sm";
const textareaClass = "mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 py-2 text-sm";

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", { dateStyle: "medium" }).format(new Date(value));
}

function SaveButton({ pending }: { pending: boolean }) {
  return (
    <button
      type="submit"
      disabled={pending}
      className="rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2.5 text-sm font-semibold text-[var(--color-on-accent)] hover:bg-[var(--color-accent-hover)] disabled:cursor-wait disabled:opacity-60"
    >
      {pending ? "Saving..." : "Save configuration"}
    </button>
  );
}

export function JournalConfigurationForm({
  journal,
  editors,
  snapshot,
  auditEvents,
}: {
  journal: JournalConfiguration;
  editors: EditorialStaff[];
  snapshot: JournalSnapshot;
  auditEvents: JournalAuditEvent[];
}) {
  const boundAction = updateJournalAction.bind(null, journal.id);
  const [state, formAction, pending] = useActionState<JournalActionState, FormData>(boundAction, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} encType="multipart/form-data" className="space-y-6">
      <div className="flex justify-end">
        <SaveButton pending={pending} />
      </div>
      <div className="grid items-start gap-6 xl:grid-cols-12">
        <div className="space-y-6 xl:col-span-8">
          <section className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]">
            <div className="h-2" style={{ backgroundColor: journal.accentHex }} />
            <div className="space-y-5 p-5 md:p-6">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Journal identity &amp; registry</p>
                <h2 className="mt-1 font-serif text-xl font-semibold text-[var(--color-primary)]">{journal.name}</h2>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  Journal name
                  <input name="name" required minLength={3} maxLength={200} defaultValue={journal.name} className={inputClass} />
                </label>
                <label className="text-sm font-semibold">
                  Short name
                  <input name="shortName" maxLength={200} defaultValue={journal.shortName ?? ""} className={inputClass} />
                </label>
                <label className="text-sm font-semibold">
                  Official short code
                  <input value={journal.code} readOnly className={`${inputClass} bg-[var(--color-surface-subtle)] font-mono`} />
                </label>
                <label className="text-sm font-semibold">
                  Catalog URL slug
                  <input value={journal.slug} readOnly className={`${inputClass} bg-[var(--color-surface-subtle)] font-mono`} />
                </label>
                <label className="text-sm font-semibold">
                  ISSN
                  <input name="issn" maxLength={20} defaultValue={journal.issn ?? ""} className={`${inputClass} font-mono`} />
                </label>
                <label className="text-sm font-semibold">
                  Discipline
                  <input name="discipline" maxLength={120} defaultValue={journal.discipline ?? ""} className={inputClass} />
                </label>
                <label className="text-sm font-semibold">
                  Publication cadence
                  <input name="frequency" maxLength={80} defaultValue={journal.frequency ?? ""} placeholder="e.g. Quarterly or continuous" className={inputClass} />
                </label>
                <label className="text-sm font-semibold">
                  Access model
                  <input name="accessModel" maxLength={80} defaultValue={journal.accessModel ?? ""} placeholder="e.g. Open access" className={inputClass} />
                </label>
                <label className="text-sm font-semibold">
                  CiteScore
                  <input name="citeScore" maxLength={40} defaultValue={journal.citeScore ?? ""} className={inputClass} />
                </label>
                <label className="text-sm font-semibold">
                  Impact Factor
                  <input name="impactFactor" maxLength={40} defaultValue={journal.impactFactor ?? ""} className={inputClass} />
                </label>
                <label className="text-sm font-semibold sm:col-span-2">
                  Tagline
                  <input name="tagline" maxLength={300} defaultValue={journal.tagline ?? ""} className={inputClass} />
                </label>
                                <div className="text-sm font-semibold sm:col-span-2">
                  <label htmlFor="coverImageUrl" className="block">Cover image URL or site path</label>
                  <input id="coverImageUrl" name="coverImageUrl" maxLength={1000} defaultValue={journal.coverImageUrl ?? ""} placeholder="https://... or /uploads/journal-covers/..." className={inputClass} />
                  <label className="mt-3 block text-xs font-semibold text-[var(--color-on-surface)]">
                    Or upload cover image
                    <input name="coverImageFile" type="file" accept="image/png,image/jpeg,image/webp,image/gif" className="mt-1 block w-full text-sm font-normal text-[var(--color-on-surface-muted)] file:mr-3 file:rounded-[var(--radius-button)] file:border file:border-[var(--color-outline-variant)] file:bg-[var(--color-surface)] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[var(--color-primary)]" />
                  </label>
                  <span className="mt-1 block text-xs font-normal text-[var(--color-on-surface-muted)]">Upload JPG/PNG/WEBP/GIF (max 5 MB), or paste a URL/path. Uploaded file takes priority.</span>
                </div>
                <label className="text-sm font-semibold sm:col-span-2">
                  Editor-in-Chief
                  <select name="editorId" defaultValue={journal.editorId ?? ""} className={`${inputClass} font-normal`}>
                    <option value="">Unassigned</option>
                    {editors.map((editor) => <option key={editor.id} value={editor.id}>{editor.name}</option>)}
                  </select>
                </label>
                <div className="text-sm font-semibold sm:col-span-2">
                  Journal accent
                  <div className="mt-1 flex items-center gap-3 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] px-3 py-2">
                    <span className="h-6 w-10 rounded-sm" style={{ backgroundColor: journal.accentHex }} />
                    <span className="font-mono text-xs font-normal">{journal.accentHex}</span>
                    <span className="text-xs font-normal text-[var(--color-on-surface-muted)]">The journal palette is managed centrally.</span>
                  </div>
                </div>
                <label className="text-sm font-semibold sm:col-span-2">
                  Description
                  <textarea name="description" maxLength={4000} rows={4} defaultValue={journal.description ?? ""} className={textareaClass} />
                </label>
                <label className="text-sm font-semibold sm:col-span-2">
                  Aims
                  <textarea name="aboutAims" maxLength={4000} rows={3} defaultValue={journal.aboutAims ?? ""} className={textareaClass} />
                </label>
                <label className="text-sm font-semibold sm:col-span-2">
                  Scope
                  <textarea name="aboutScope" maxLength={4000} rows={4} defaultValue={journal.aboutScope ?? ""} className={textareaClass} />
                </label>
              </div>
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
            <div className="mb-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Editorial policies</h2>
              <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">These policy texts appear on the journal’s public-facing information pages.</p>
            </div>
            <div className="grid gap-4">
              <label className="text-sm font-semibold">
                Editorial policy
                <textarea name="editorialPolicy" maxLength={4000} rows={4} defaultValue={journal.editorialPolicy ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                Peer-review policy
                <textarea name="peerReviewPolicy" maxLength={4000} rows={4} defaultValue={journal.peerReviewPolicy ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                Ethics policy
                <textarea name="ethicsPolicy" maxLength={4000} rows={4} defaultValue={journal.ethicsPolicy ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                Copyright policy
                <textarea name="copyrightPolicy" maxLength={4000} rows={3} defaultValue={journal.copyrightPolicy ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                License policy
                <textarea name="licensePolicy" maxLength={4000} rows={3} defaultValue={journal.licensePolicy ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                APC waiver policy
                <textarea name="waiverPolicy" maxLength={4000} rows={3} defaultValue={journal.waiverPolicy ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                Data availability policy
                <textarea name="dataAvailabilityPolicy" maxLength={4000} rows={3} defaultValue={journal.dataAvailabilityPolicy ?? ""} className={textareaClass} />
              </label>
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
            <div className="mb-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Homepage content</h2>
              <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Control the headings and supporting copy shown on this journal’s public homepage.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Featured articles heading
                <input name="homeFeaturedHeading" maxLength={120} defaultValue={journal.homeFeaturedHeading ?? ""} className={inputClass} />
              </label>
              <label className="text-sm font-semibold">
                Special issues heading
                <input name="homeSpecialIssuesHeading" maxLength={120} defaultValue={journal.homeSpecialIssuesHeading ?? ""} className={inputClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Featured articles introduction
                <textarea name="homeFeaturedSubtitle" maxLength={500} rows={2} defaultValue={journal.homeFeaturedSubtitle ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Special issues introduction
                <textarea name="homeSpecialIssuesSubtitle" maxLength={500} rows={2} defaultValue={journal.homeSpecialIssuesSubtitle ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Editorial office introduction
                <textarea name="homeContactSubtitle" maxLength={500} rows={2} defaultValue={journal.homeContactSubtitle ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                Managing editor name
                <input name="homeManagingEditorName" maxLength={160} defaultValue={journal.homeManagingEditorName ?? ""} className={inputClass} />
              </label>
              <label className="text-sm font-semibold">
                Submission prompt
                <input name="homeSubmissionPrompt" maxLength={500} defaultValue={journal.homeSubmissionPrompt ?? ""} className={inputClass} />
              </label>
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
            <div className="mb-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Contact details &amp; guidance</h2>
              <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">These values populate the public contact, For Authors, and For Reviewers pages.</p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm font-semibold">
                Editorial office email
                <input name="editorialEmail" type="email" maxLength={254} defaultValue={journal.editorialEmail ?? ""} className={inputClass} />
              </label>
              <label className="text-sm font-semibold">
                Production email
                <input name="productionEmail" type="email" maxLength={254} defaultValue={journal.productionEmail ?? ""} className={inputClass} />
              </label>
              <label className="text-sm font-semibold">
                Office phone
                <input name="contactPhone" maxLength={80} defaultValue={journal.contactPhone ?? ""} className={inputClass} />
              </label>
              <label className="text-sm font-semibold">
                Expected response time
                <input name="contactResponseTime" maxLength={120} defaultValue={journal.contactResponseTime ?? ""} placeholder="Only publish a verified expectation" className={inputClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Office address
                <textarea name="contactAddress" maxLength={1000} rows={2} defaultValue={journal.contactAddress ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Contact page introduction
                <textarea name="contactIntroduction" maxLength={2000} rows={3} defaultValue={journal.contactIntroduction ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Editorial email description
                <textarea name="editorialContactDescription" maxLength={1000} rows={2} defaultValue={journal.editorialContactDescription ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Production email description
                <textarea name="productionContactDescription" maxLength={1000} rows={2} defaultValue={journal.productionContactDescription ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Author instructions
                <textarea name="authorGuidelines" maxLength={10000} rows={10} defaultValue={journal.authorGuidelines ?? ""} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold sm:col-span-2">
                Reviewer instructions
                <textarea name="reviewerGuidelines" maxLength={10000} rows={10} defaultValue={journal.reviewerGuidelines ?? ""} className={textareaClass} />
              </label>
            </div>
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
            <div className="mb-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Metrics, indexing &amp; research areas</h2>
              <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">One record per line. Separate fields with |. Do not publish unverified claims.</p>
            </div>
            <div className="grid gap-4">
              <label className="text-sm font-semibold">
                Indexing services (name | URL)
                <textarea name="indexingServicesText" rows={4} defaultValue={journal.indexingServices.map((item) => `${item.name}${item.url ? ` | ${item.url}` : ""}`).join("\n")} placeholder={"DOAJ | https://doaj.org/\nCrossref | https://www.crossref.org/"} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                Research areas (title | description)
                <textarea name="researchAreasText" rows={5} defaultValue={journal.researchAreas.map((item) => `${item.title}${item.description ? ` | ${item.description}` : ""}`).join("\n")} placeholder={"Digital learning | Learning analytics and online pedagogy\nCurriculum studies | Curriculum design and assessment"} className={textareaClass} />
              </label>
              <label className="text-sm font-semibold">
                Additional metrics (label | value | source | as-of date)
                <textarea name="metricsText" rows={4} defaultValue={journal.metrics.map((item) => [item.label, item.value, item.source ?? "", item.asOf ?? ""].join(" | ")).join("\n")} placeholder={"Time to first decision | 30 days | Editorial system | 2026"} className={textareaClass} />
              </label>
            </div>
          </section>
        </div>

        <aside className="space-y-6 xl:col-span-4">
          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2">
              <Receipt className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">APC &amp; invoice waivers</h2>
            </div>
            <label className="mt-4 block text-sm font-semibold">
              Standard APC (USD)
              <div className="relative mt-1">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm font-normal text-[var(--color-on-surface-muted)]">$</span>
                <input
                  name="apcAmountCents"
                  type="number"
                  min="0.01"
                  max="1000000"
                  step="0.01"
                  defaultValue={journal.apcAmountCents === null ? "" : (journal.apcAmountCents / 100).toFixed(2)}
                  placeholder="Not configured"
                  className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-7 pr-3 text-sm"
                />
              </div>
              <span className="mt-1 block text-xs font-normal text-[var(--color-on-surface-muted)]">Used to prefill new invoices. Leave blank if no standard APC applies.</span>
            </label>
            <div className="mt-4 rounded-[var(--radius-card)] bg-[var(--color-surface-subtle)] p-3 text-xs leading-5 text-[var(--color-on-surface-muted)]">
              Invoice-specific waivers are recorded in the billing ledger. Publish the journal’s public eligibility terms in the waiver policy above.
            </div>
            <Link href="/cms/apc-billing" className="mt-3 inline-flex text-sm font-semibold text-[var(--color-primary)] hover:underline">
              Open APC billing ledger
            </Link>
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Operational snapshot</h2>
            </div>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Active queue</dt>
                <dd className="mt-1 font-mono text-xl font-semibold text-[var(--color-primary)]">{snapshot.activeQueue}</dd>
              </div>
              <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Open reviews</dt>
                <dd className="mt-1 font-mono text-xl font-semibold text-[var(--color-primary)]">{snapshot.openReviews}</dd>
              </div>
              <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Active profiles</dt>
                <dd className="mt-1 font-mono text-xl font-semibold text-[var(--color-primary)]">{snapshot.activeBoardMembers}</dd>
              </div>
              <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-3">
                <dt className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Current issue</dt>
                <dd className="mt-1 text-sm font-semibold text-[var(--color-primary)]">{snapshot.currentIssue}</dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-5 text-[var(--color-on-surface-muted)]">Publish verified decision-time or acceptance-rate values in the journal metrics above.</p>
          </section>

          <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <div className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-[var(--color-primary)]" aria-hidden="true" />
              <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Recent configuration audit</h2>
            </div>
            {auditEvents.length > 0 ? (
              <ol className="mt-4 divide-y divide-[var(--color-outline-variant)]">
                {auditEvents.map((event) => (
                  <li key={event.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[var(--color-primary)]">{event.action}</span>
                      <span className="shrink-0 font-mono text-[10px] text-[var(--color-on-surface-muted)]">{formatDate(event.occurredAt)}</span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-[var(--color-on-surface-muted)]">{event.description}</p>
                    <p className="mt-1 flex items-center gap-1 text-[10px] text-[var(--color-on-surface-muted)]">
                      <Clock3 className="h-3 w-3" aria-hidden="true" /> {event.actorName}
                    </p>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-[var(--color-on-surface-muted)]">No configuration changes are recorded for this journal yet.</p>
            )}
          </section>
        </aside>
      </div>

      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <div className="flex justify-end border-t border-[var(--color-outline-variant)] pt-5">
        <SaveButton pending={pending} />
      </div>
    </form>
  );
}
