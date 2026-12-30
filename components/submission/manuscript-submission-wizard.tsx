"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from "lucide-react";
import { submitManuscriptAction, type SubmitManuscriptState } from "@/app/actions/submission";

type JournalOption = {
  id: string;
  code: string;
  name: string;
  issn: string | null;
  accentHex: string;
  apcAmountCents: number | null;
  peerReviewPolicy: string | null;
};

type CoauthorRow = { id: string };

const stepLabels = ["Journal & Type", "Authors & ORCID", "Files & Data", "Ethics & Submit"];
const inputClass = "mt-1 h-11 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]";
const textareaClass = "mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--color-primary)]";

function formatApc(amount: number | null) {
  if (amount === null) return "Not configured";
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(amount / 100);
}

function shortPolicy(policy: string | null) {
  if (!policy?.trim()) return "Follow the journal's editorial policy";
  const normalized = policy.trim().replace(/\s+/g, " ");
  return normalized.length > 110 ? `${normalized.slice(0, 107)}…` : normalized;
}

export function ManuscriptSubmissionWizard({
  journals,
  user,
}: {
  journals: JournalOption[];
  user: { name: string; email: string };
}) {
  const [step, setStep] = useState(1);
  const [furthestStep, setFurthestStep] = useState(1);
  const [state, formAction, pending] = useActionState<SubmitManuscriptState, FormData>(
    async (previousState, formData) => {
      const result = await submitManuscriptAction(previousState, formData);
      if (!result.ok && result.step) {
        setStep(result.step);
        setFurthestStep((current) => Math.max(current, result.step ?? 1));
      }
      return result;
    },
    { ok: false, message: "" },
  );
  const [journalId, setJournalId] = useState(journals[0]?.id ?? "");
  const [coauthors, setCoauthors] = useState<CoauthorRow[]>([]);
  const [fileName, setFileName] = useState("");
  const formRef = useRef<HTMLFormElement>(null);
  const journal = journals.find((item) => item.id === journalId) ?? journals[0];

  if (state.ok && state.articleId) {
    return (
      <section className="mx-auto max-w-3xl rounded-[var(--radius-card)] border border-[var(--color-success)] bg-[var(--color-success-container)] p-6 text-[var(--color-on-success-container)] md:p-10" role="status">
        <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
        <h2 className="mt-4 font-serif text-2xl font-semibold">Submission received</h2>
        <p className="mt-2 text-sm leading-6">{state.message} Your tracking number is <span className="font-mono font-semibold">{state.articleId}</span>.</p>
        <p className="mt-2 text-sm leading-6">The submitted PDF is stored privately. Your editorial team will review the manuscript and contact you through your account email.</p>
        <Link href="/author" className="mt-6 inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
          Go to author dashboard
        </Link>
      </section>
    );
  }

  function validateCurrentStep() {
    const panel = formRef.current?.querySelector<HTMLElement>(`[data-step-panel="${step}"]`);
    if (!panel) return false;

    const fields = panel.querySelectorAll<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
      "input, select, textarea",
    );
    for (const field of fields) {
      if (!field.checkValidity()) {
        field.reportValidity();
        return false;
      }
    }
    return true;
  }

  function goForward() {
    if (!validateCurrentStep() || step >= stepLabels.length) return;
    const nextStep = step + 1;
    setStep(nextStep);
    setFurthestStep((current) => Math.max(current, nextStep));
  }

  function goToStep(nextStep: number) {
    if (nextStep <= furthestStep) setStep(nextStep);
  }

  function addCoauthor() {
    setCoauthors((current) => current.length >= 10 ? current : [...current, { id: crypto.randomUUID() }]);
  }

  function removeCoauthor(id: string) {
    setCoauthors((current) => current.filter((row) => row.id !== id));
  }

  return (
    <div className="grid items-start gap-6 xl:grid-cols-12">
      <section className="min-w-0 space-y-5 xl:col-span-8" aria-label="Manuscript submission wizard">
        <nav aria-label="Submission steps" className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {stepLabels.map((label, index) => {
            const stepNumber = index + 1;
            const isCurrent = stepNumber === step;
            const isVisited = stepNumber <= furthestStep;
            return (
              <button
                key={label}
                type="button"
                aria-current={isCurrent ? "step" : undefined}
                disabled={!isVisited}
                onClick={() => goToStep(stepNumber)}
                className={`flex min-h-12 items-center gap-2 rounded-[var(--radius-button)] border px-3 py-2 text-left text-xs font-semibold transition-colors sm:text-sm ${
                  isCurrent
                    ? "border-[var(--color-primary)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]"
                    : isVisited
                      ? "border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]"
                      : "cursor-not-allowed border-[var(--color-outline-variant)] bg-[var(--color-surface)] text-[var(--color-on-surface-muted)] opacity-70"
                }`}
              >
                <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs ${
                  isCurrent ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]" : "bg-[var(--color-surface-subtle)] text-[var(--color-primary)]"
                }`}>{stepNumber}</span>
                <span className="truncate">{label}</span>
              </button>
            );
          })}
        </nav>

        <form ref={formRef} action={formAction} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] sm:p-7">
          <section data-step-panel="1" hidden={step !== 1} className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Step 1 of 4</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--color-primary)]">Journal &amp; manuscript details</h2>
                <p className="mt-2 text-sm text-[var(--color-on-surface-muted)]">Choose the journal that best fits your manuscript and enter its submission metadata.</p>
              </div>
              <label className="block text-sm font-semibold">
                Target Kavora journal
                <select name="journalId" required value={journalId} onChange={(event) => setJournalId(event.target.value)} className={inputClass}>
                  {journals.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.code} · {option.name}{option.issn ? ` (ISSN ${option.issn})` : ""}
                    </option>
                  ))}
                </select>
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold">
                  Article type
                  <select name="articleType" required defaultValue="RESEARCH" className={inputClass}>
                    <option value="RESEARCH">Original research</option>
                    <option value="REVIEW">Review article</option>
                    <option value="METHODS">Methods &amp; benchmarks</option>
                    <option value="SHORT_COMMUNICATION">Short communication</option>
                  </select>
                </label>
                <div className="text-sm font-semibold">
                  Peer-review policy
                  <p className="mt-1 flex min-h-11 items-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] px-3 text-sm font-normal text-[var(--color-on-surface-muted)]">
                    {shortPolicy(journal?.peerReviewPolicy ?? null)}
                  </p>
                </div>
              </div>
              <label className="block text-sm font-semibold">
                Manuscript title
                <input name="title" required minLength={5} maxLength={300} className={inputClass} placeholder="Enter the full title of your manuscript" />
              </label>
              <label className="block text-sm font-semibold">
                Abstract <span className="font-normal text-[var(--color-on-surface-muted)]">(maximum 300 words)</span>
                <textarea name="abstract" required minLength={20} maxLength={20000} rows={7} className={textareaClass} placeholder="Provide the manuscript abstract" />
              </label>
              <div className="flex justify-end border-t border-[var(--color-outline-variant)] pt-5">
                <button type="button" onClick={goForward} className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
                  Continue to authors <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
          </section>

          <section data-step-panel="2" hidden={step !== 2} className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Step 2 of 4</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--color-primary)]">Authors &amp; affiliations</h2>
                <p className="mt-2 text-sm text-[var(--color-on-surface-muted)]">Your signed-in account is the corresponding author. Add co-authors in the order they should appear.</p>
              </div>
              <div className="rounded-[var(--radius-card)] border border-[var(--color-primary-container)] bg-[var(--color-primary-container)] p-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-primary-container)]">Corresponding author · Your account</p>
                <p className="mt-2 text-sm font-semibold text-[var(--color-on-primary-container)]">{user.name}</p>
                <p className="mt-0.5 text-sm text-[var(--color-on-primary-container)]">{user.email}</p>
                <label className="mt-3 block text-sm font-semibold text-[var(--color-on-primary-container)]">
                  Affiliation
                  <input name="correspondingAffiliation" maxLength={200} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-3 text-sm font-normal text-[var(--color-on-surface)]" />
                </label>
                <label className="mt-3 block text-sm font-semibold text-[var(--color-on-primary-container)]">
                  ORCID iD <span className="font-normal">(optional; not verified by Kavora)</span>
                  <input name="correspondingOrcid" maxLength={19} pattern="[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9Xx]{4}" placeholder="0000-0000-0000-0000" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-3 font-mono text-sm font-normal text-[var(--color-on-surface)]" />
                </label>
              </div>

              <div className="space-y-4">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Additional authors</h3>
                    <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Names are required; email, affiliation, and ORCID are optional.</p>
                  </div>
                  <button type="button" onClick={addCoauthor} disabled={coauthors.length >= 10} className="inline-flex items-center gap-1 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)] disabled:opacity-50">
                    <Plus className="h-4 w-4" aria-hidden="true" /> Add author
                  </button>
                </div>
                {coauthors.map((author, index) => (
                  <fieldset key={author.id} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] p-4">
                    <legend className="px-1 text-xs font-semibold text-[var(--color-on-surface-muted)]">Author {index + 2}</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="text-sm font-semibold">
                        Full name
                        <input name="coauthorName" required minLength={2} maxLength={160} className={inputClass} />
                      </label>
                      <label className="text-sm font-semibold">
                        Email
                        <input name="coauthorEmail" type="email" maxLength={190} className={inputClass} />
                      </label>
                      <label className="text-sm font-semibold">
                        Affiliation
                        <input name="coauthorAffiliation" maxLength={200} className={inputClass} />
                      </label>
                      <label className="text-sm font-semibold">
                        ORCID iD <span className="font-normal text-[var(--color-on-surface-muted)]">(optional)</span>
                        <input name="coauthorOrcid" maxLength={19} pattern="[0-9]{4}-[0-9]{4}-[0-9]{4}-[0-9Xx]{4}" placeholder="0000-0000-0000-0000" className={`${inputClass} font-mono`} />
                      </label>
                    </div>
                    <button type="button" onClick={() => removeCoauthor(author.id)} className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-error)] hover:underline">
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Remove author
                    </button>
                  </fieldset>
                ))}
              </div>

              <div className="flex justify-between border-t border-[var(--color-outline-variant)] pt-5">
                <button type="button" onClick={() => goToStep(1)} className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                </button>
                <button type="button" onClick={goForward} className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
                  Continue to files <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
          </section>

          <section data-step-panel="3" hidden={step !== 3} className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Step 3 of 4</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--color-primary)]">Manuscript file &amp; data</h2>
                <p className="mt-2 text-sm text-[var(--color-on-surface-muted)]">Upload one PDF manuscript. Supplementary file uploads are not available yet.</p>
              </div>
              <label className="flex min-h-48 cursor-pointer flex-col items-center justify-center gap-3 rounded-[var(--radius-card)] border-2 border-dashed border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-6 text-center hover:border-[var(--color-primary)]">
                <Upload className="h-8 w-8 text-[var(--color-primary)]" aria-hidden="true" />
                <span className="text-sm font-semibold">{fileName || "Choose manuscript PDF"}</span>
                <span className="text-xs text-[var(--color-on-surface-muted)]">PDF only · maximum 20 MB</span>
                <input
                  name="manuscriptPdf"
                  type="file"
                  accept="application/pdf,.pdf"
                  required
                  className="sr-only"
                  onChange={(event) => setFileName(event.target.files?.[0]?.name ?? "")}
                />
              </label>
              <p className="flex items-start gap-2 rounded-[var(--radius-card)] bg-[var(--color-success-container)] p-3 text-xs leading-5 text-[var(--color-on-success-container)]">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                The file is kept outside the public web directory and is available only to you, authorized editorial staff, and assigned reviewers during review.
              </p>
              <label className="block text-sm font-semibold">
                Data or code repository URL <span className="font-normal text-[var(--color-on-surface-muted)]">(optional)</span>
                <input name="dataRepositoryUrl" type="url" maxLength={2048} placeholder="https://doi.org/..." className={`${inputClass} font-mono`} />
              </label>
              <div className="flex justify-between border-t border-[var(--color-outline-variant)] pt-5">
                <button type="button" onClick={() => goToStep(2)} className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                </button>
                <button type="button" onClick={goForward} className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-5 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)]">
                  Continue to ethics <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
          </section>

          <section data-step-panel="4" hidden={step !== 4} className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Step 4 of 4</p>
                <h2 className="mt-1 font-serif text-2xl font-semibold text-[var(--color-primary)]">Ethics &amp; final submission</h2>
                <p className="mt-2 text-sm text-[var(--color-on-surface-muted)]">Review your declarations before sending the manuscript to the journal.</p>
              </div>
              <label className="flex cursor-pointer items-start gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4 text-sm leading-6">
                <input name="ethicsDeclaration" type="checkbox" required className="mt-1 h-4 w-4 accent-[var(--color-primary)]" />
                <span>I confirm that this manuscript is original, is not under consideration elsewhere, and complies with the selected journal’s research ethics and disclosure requirements.</span>
              </label>
              <div className="flex items-start gap-3 rounded-[var(--radius-card)] bg-[var(--color-primary-container)] p-4 text-sm leading-6 text-[var(--color-on-primary-container)]">
                <FileText className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                <p>The publishing license is confirmed at acceptance according to the journal’s policy. No specific license is assumed during submission.</p>
              </div>
              {state.message && <p role="alert" className="rounded-[var(--radius-card)] bg-[var(--color-error-container)] p-3 text-sm text-[var(--color-on-error-container)]">{state.message}</p>}
              <div className="flex justify-between border-t border-[var(--color-outline-variant)] pt-5">
                <button type="button" onClick={() => goToStep(3)} className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]">
                  <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
                </button>
                <button type="submit" formNoValidate disabled={pending || journals.length === 0} className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-accent)] px-5 py-2 text-sm font-semibold text-[var(--color-on-accent)] hover:bg-[var(--color-accent-hover)] disabled:cursor-wait disabled:opacity-60">
                  {pending ? "Submitting..." : "Submit manuscript"}
                </button>
              </div>
          </section>
        </form>
      </section>

      <aside className="space-y-5 xl:sticky xl:top-24 xl:col-span-4">
        <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Submission summary</h2>
          <dl className="mt-3 divide-y divide-[var(--color-outline-variant)]">
            <div className="flex justify-between gap-3 py-3 text-sm">
              <dt className="text-[var(--color-on-surface-muted)]">Journal</dt>
              <dd className="text-right font-mono font-semibold" style={{ color: journal?.accentHex }}>{journal?.code ?? "Select a journal"}</dd>
            </div>
            <div className="flex justify-between gap-3 py-3 text-sm">
              <dt className="text-[var(--color-on-surface-muted)]">Standard APC</dt>
              <dd className="text-right font-mono font-semibold text-[var(--color-primary)]">{formatApc(journal?.apcAmountCents ?? null)}</dd>
            </div>
            <div className="flex justify-between gap-3 py-3 text-sm">
              <dt className="text-[var(--color-on-surface-muted)]">Authors</dt>
              <dd className="font-mono font-semibold text-[var(--color-primary)]">{1 + coauthors.length}</dd>
            </div>
            <div className="flex justify-between gap-3 py-3 text-sm">
              <dt className="text-[var(--color-on-surface-muted)]">File</dt>
              <dd className="max-w-40 truncate text-right text-xs font-semibold text-[var(--color-primary)]">{fileName || "Not selected"}</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-[var(--color-on-surface-muted)]">Invoice waivers, if applicable, are assessed separately by the editorial office.</p>
          <Link href="/for-authors" className="mt-4 inline-flex text-sm font-semibold text-[var(--color-primary)] hover:underline">
            Review author guidelines
          </Link>
        </section>

        <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
          <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">What happens next?</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--color-on-surface-muted)]">Your submission enters editorial screening. The assigned journal’s published policies govern review; case-specific timing estimates are not currently available here.</p>
        </section>
      </aside>
    </div>
  );
}
