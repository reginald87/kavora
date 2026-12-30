"use client";

import { useActionState, useState } from "react";
import {
  approveArticleForProductionAction,
  markApcInvoicePaidAction,
  type ArticleProductionActionState,
  type InvoiceActionState,
} from "@/app/actions/cms";

export function ArticleProductionApproval({
  articleId,
  status,
  hasOpenReviews,
}: {
  articleId: string;
  status: string;
  hasOpenReviews: boolean;
}) {
  const [state, formAction, pending] = useActionState<ArticleProductionActionState, FormData>(
    approveArticleForProductionAction.bind(null, articleId),
    { ok: false, message: "" },
  );

  if (status === "READY_FOR_PRODUCTION") {
    return <span className="rounded-sm bg-[var(--color-accent-container)] px-3 py-2 text-xs font-semibold text-[var(--color-on-accent-container)]">Approved for production</span>;
  }
  if (status !== "ACCEPTED") return null;

  return (
    <div className="flex flex-col items-start gap-2">
      <form action={formAction}>
        <button
          type="submit"
          disabled={pending || hasOpenReviews}
          className="rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] hover:bg-[var(--color-accent-hover)] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending ? "Approving..." : "Approve for production"}
        </button>
      </form>
      {hasOpenReviews && <p className="max-w-64 text-xs text-[var(--color-on-surface-muted)]">Close outstanding reviewer assignments before production approval.</p>}
      {state.message && <p role={state.ok ? "status" : "alert"} className={`max-w-64 text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
    </div>
  );
}

export function ManuscriptInvoicePayment({
  invoiceId,
  canManageBilling,
}: {
  invoiceId: string;
  canManageBilling: boolean;
}) {
  const [state, formAction, pending] = useActionState<InvoiceActionState, FormData>(
    markApcInvoicePaidAction.bind(null, invoiceId),
    { ok: false, message: "" },
  );

  if (!canManageBilling) {
    return <p className="mt-3 text-xs text-[var(--color-on-surface-muted)]">A billing administrator must record payment.</p>;
  }

  return (
    <form action={formAction} className="mt-4 border-t border-[var(--color-outline-variant)] pt-4">
      <label className="block text-xs font-semibold">
        Payment reference (optional)
        <input name="paymentReference" maxLength={120} className="mt-1 h-9 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
      </label>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`mt-2 text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <button type="submit" disabled={pending} className="mt-3 w-full rounded-[var(--radius-button)] bg-[var(--color-primary)] px-3 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
        {pending ? "Recording..." : "Mark invoice paid"}
      </button>
      <p className="mt-2 text-xs text-[var(--color-on-surface-muted)]">Only record payment after confirming receipt outside Kavora.</p>
    </form>
  );
}


import { useRouter } from "next/navigation";
import { deleteArticleAction, updateArticleAction, uploadManuscriptFileAction, type ArticleUpdateActionState } from "@/app/actions/cms";

const statuses = ["DRAFT","SUBMITTED","UNDER_REVIEW","ACCEPTED","READY_FOR_PRODUCTION","PUBLISHED"] as const;
const articleTypes = ["RESEARCH","REVIEW","CASE_STUDY","SHORT_COMMUNICATION","EDITORIAL"] as const;

export function ManuscriptEditForm({
  article,
}: {
  article: {
    id: string;
    title: string;
    abstract: string;
    articleType: string;
    status: string;
    doi: string | null;
    pages: string | null;
    keywords: string;
    publishedAt: string | null;
    pdfUrl: string | null;
    pdfFileName: string | null;
    authorsText: string;
  };
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ArticleUpdateActionState, FormData>(updateArticleAction, { ok: false, message: "" });
  const [deleteState, deleteAction, deleting] = useActionState<ArticleUpdateActionState, FormData>(deleteArticleAction, { ok: false, message: "" });
  return (
    <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 sm:p-7">
      <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Manage manuscript</h2>
      <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Update metadata, change workflow status, or remove this record.</p>
      <form action={async (fd)=>{ await formAction(fd); router.refresh(); }} className="mt-5 grid gap-4">
        <input type="hidden" name="articleId" value={article.id} />
        <label className="text-sm font-semibold">Title<input name="title" defaultValue={article.title} required className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
        <label className="text-sm font-semibold">Abstract<textarea name="abstract" defaultValue={article.abstract} rows={6} required className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Status<select name="status" defaultValue={article.status} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal">{statuses.map(s=><option key={s} value={s}>{s.replaceAll("_"," ")}</option>)}</select></label>
          <label className="text-sm font-semibold">Article type<select name="articleType" defaultValue={article.articleType} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal">{articleTypes.map(s=><option key={s} value={s}>{s.replaceAll("_"," ")}</option>)}</select></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">DOI<input name="doi" defaultValue={article.doi ?? ""} placeholder="10.xxxx/..." className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
          <label className="text-sm font-semibold">Pages<input name="pages" defaultValue={article.pages ?? ""} placeholder="e.g. 12-28" className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">Published date<input name="publishedAt" type="date" defaultValue={article.publishedAt ?? ""} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
          <label className="text-sm font-semibold">Keywords (comma-separated)<input name="keywords" defaultValue={article.keywords} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
        </div>
        <label className="text-sm font-semibold">Authors (one per line)<textarea name="authorsText" defaultValue={article.authorsText} rows={3} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold">PDF URL<input name="pdfUrl" defaultValue={article.pdfUrl ?? ""} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
          <label className="text-sm font-semibold">PDF file name<input name="pdfFileName" defaultValue={article.pdfFileName ?? ""} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" /></label>
        </div>
        {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
        <div className="flex flex-wrap gap-3">
          <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">{pending ? "Saving..." : "Save changes"}</button>
        </div>
      </form>
      <form action={deleteAction} className="mt-6 border-t border-[var(--color-outline-variant)] pt-4" onSubmit={(e)=>{ if(!confirm("Delete this manuscript permanently?")) e.preventDefault(); }}>
        <input type="hidden" name="articleId" value={article.id} />
        {deleteState.message && !deleteState.ok && <p role="alert" className="mb-2 text-sm text-[var(--color-error)]">{deleteState.message}</p>}
        <button type="submit" disabled={deleting} className="rounded-[var(--radius-button)] border border-[var(--color-error)] px-4 py-2 text-sm font-semibold text-[var(--color-error)] disabled:opacity-60">{deleting ? "Deleting..." : "Delete manuscript"}</button>
      </form>
    </section>
  );
}


export function ManuscriptFileManager({
  articleId,
  fileName,
  hasFile,
}: {
  articleId: string;
  fileName: string | null;
  hasFile: boolean;
}) {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<ArticleUpdateActionState, FormData>(uploadManuscriptFileAction, { ok: false, message: "" });
  const [preview, setPreview] = useState<{ kind: "pdf" | "html" | "unsupported" | "error"; url?: string; html?: string; message?: string } | null>(null);
  const [loadingPreview, setLoadingPreview] = useState(false);

  async function loadPreview() {
    setLoadingPreview(true);
    try {
      const res = await fetch(`/api/manuscripts/${articleId}/preview`, { cache: "no-store" });
      if (!res.ok) {
        setPreview({ kind: "error", message: "Could not load manuscript preview." });
        return;
      }
      const data = await res.json();
      setPreview(data);
    } catch {
      setPreview({ kind: "error", message: "Could not load manuscript preview." });
    } finally {
      setLoadingPreview(false);
    }
  }

  return (
    <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Manuscript file</h2>
          <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{hasFile ? (fileName || "Manuscript file available") : "No manuscript file uploaded yet."}</p>
        </div>
        {hasFile && (
          <div className="flex flex-wrap gap-2">
            <button type="button" onClick={loadPreview} disabled={loadingPreview} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-sm font-semibold text-[var(--color-primary)] disabled:opacity-60">
              {loadingPreview ? "Loading..." : "View manuscript"}
            </button>
            <a href={`/api/manuscripts/${articleId}/file`} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-sm font-semibold text-[var(--color-primary)]">Download</a>
          </div>
        )}
      </div>

      {preview?.kind === "pdf" && preview.url && (
        <div className="mt-4 overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)]">
          <iframe title="Manuscript PDF preview" src={preview.url} className="h-[75vh] w-full bg-white" />
        </div>
      )}
      {preview?.kind === "html" && (
        <div className="mt-4 overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-white">
          <iframe title="Manuscript document preview" sandbox="" srcDoc={`<!doctype html><html><head><meta charset="utf-8"><style>body{font-family:Georgia,serif;line-height:1.6;padding:24px;max-width:900px;margin:0 auto;color:#1a1a1a}table{border-collapse:collapse}td,th{border:1px solid #ccc;padding:6px}</style></head><body>${preview.html ?? ""}</body></html>`} className="h-[75vh] w-full bg-white" />
        </div>
      )}
      {preview?.kind === "unsupported" && (
        <p className="mt-4 rounded-[var(--radius-card)] bg-[var(--color-surface-subtle)] p-4 text-sm text-[var(--color-on-surface-muted)]">{preview.message || "Preview is not available for this file type. Use Download."}</p>
      )}
      {preview?.kind === "error" && (
        <p role="alert" className="mt-4 text-sm text-[var(--color-error)]">{preview.message}</p>
      )}

      <form action={async (fd) => { await formAction(fd); router.refresh(); }} className="mt-5 border-t border-[var(--color-outline-variant)] pt-4">
        <input type="hidden" name="articleId" value={articleId} />
        <label className="block text-sm font-semibold">
          {hasFile ? "Replace manuscript file" : "Upload manuscript file"}
          <input name="manuscriptFile" type="file" accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required className="mt-2 block w-full text-sm text-[var(--color-on-surface-muted)] file:mr-3 file:rounded-[var(--radius-button)] file:border file:border-[var(--color-outline-variant)] file:bg-[var(--color-surface)] file:px-3 file:py-2 file:text-sm file:font-semibold file:text-[var(--color-primary)]" />
        </label>
        <p className="mt-2 text-xs text-[var(--color-on-surface-muted)]">Accepted formats: PDF, DOC, DOCX. Maximum 20 MB.</p>
        {state.message && <p role={state.ok ? "status" : "alert"} className={`mt-2 text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
        <button type="submit" disabled={pending} className="mt-3 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
          {pending ? "Uploading..." : hasFile ? "Replace file" : "Upload file"}
        </button>
      </form>
    </section>
  );
}
