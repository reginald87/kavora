import { Suspense } from "react";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CircleAlert,
  Clock3,
  Download,
  FileText,
  ShieldCheck,
} from "lucide-react";
import { CmsSidebar } from "@/components/cms/cms-sidebar";
import { ArticleProductionApproval, ManuscriptEditForm, ManuscriptFileManager, ManuscriptInvoicePayment } from "@/components/cms/manuscript-detail-actions";
import { ReviewerAssignments } from "@/components/cms/reviewer-assignments";
import { SectionTabs } from "@/components/cms/section-tabs";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

function formatMoney(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
}

function formatDate(date: Date | null, includeTime = true) {
  return date
    ? new Intl.DateTimeFormat("en", includeTime ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }).format(date)
    : "Not recorded";
}

function articleStatusLabel(status: string) {
  return status === "READY_FOR_PRODUCTION"
    ? "Ready for production"
    : status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function statusClass(status: string) {
  if (["PUBLISHED", "READY_FOR_PRODUCTION", "ACCEPTED"].includes(status)) {
    return "bg-[var(--color-success-container)] text-[var(--color-on-success-container)]";
  }
  if (["REJECTED", "WITHDRAWN"].includes(status)) {
    return "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]";
  }
  return "bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]";
}

function getDocumentUrl(value: string | null) {
  if (!value) return null;
  if (value.startsWith("/") && !value.startsWith("//")) return value;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

function ReadinessItem({ ready, label, detail }: { ready: boolean; label: string; detail: string }) {
  const Icon = ready ? Check : CircleAlert;
  return (
    <li className="flex gap-3 py-3">
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${ready ? "text-[var(--color-success)]" : "text-[var(--color-on-surface-muted)]"}`} aria-hidden="true" />
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="mt-0.5 text-xs text-[var(--color-on-surface-muted)]">{detail}</p>
      </div>
    </li>
  );
}

async function ManuscriptDetailContent({
  params,
  searchParams,
}: {
  params: Promise<{ articleId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "EDITOR" && session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    redirect(session.role === "REVIEWER" ? "/reviewer" : "/author");
  }

  const { articleId } = await params;
  const { tab: tabParam } = await searchParams;
  const tab = (["details", "review", "production", "activity"] as const).includes(tabParam as "details" | "review" | "production" | "activity")
    ? (tabParam as "details" | "review" | "production" | "activity")
    : "details";

  const article = await db.article.findUnique({
    where: { id: articleId },
    include: {
      journal: { select: { id: true, code: true, name: true, apcAmountCents: true, editor: { select: { name: true } } } },
      issue: { select: { id: true, volume: true, number: true, year: true, title: true, status: true } },
      correspondingAuthor: { select: { name: true, email: true } },
      reviewerAssignments: { orderBy: { createdAt: "asc" }, include: { reviewer: { select: { name: true, email: true, userId: true } } } },
      authorDetails: { orderBy: { displayOrder: "asc" } },
    },
  });
  if (!article) notFound();

  const [reviewers, invoices] = await Promise.all([
    db.journalBoardMember.findMany({ where: { journalId: article.journalId, isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true, userId: true } }),
    db.invoice.findMany({ where: { articleId: article.id }, orderBy: { createdAt: "desc" }, select: { id: true, invoiceNumber: true, baseAmountCents: true, waiverAmountCents: true, waiverPercent: true, netAmountCents: true, currency: true, status: true, dueAt: true, paidAt: true, paymentReference: true } }),
  ]);

  const relatedTargetIds = [article.id, ...article.reviewerAssignments.map((assignment) => assignment.id), ...invoices.map((invoice) => invoice.id)];
  const isAdmin = session.role === "ADMIN" || session.role === "SUPER_ADMIN";
  const auditEvents = await db.auditEvent.findMany({
    where: { AND: [{ OR: [{ targetId: { in: relatedTargetIds } }, ...(article.doi ? [{ doi: article.doi }] : [])] }, ...(!isAdmin ? [{ category: { not: "Billing" } }] : [])] },
    orderBy: { sequence: "desc" },
    take: 10,
    select: { id: true, action: true, description: true, actorName: true, occurredAt: true },
  });

  const canManageBilling = isAdmin;
  const openAssignments = article.reviewerAssignments.filter((assignment) => ["INVITED", "ACCEPTED"].includes(assignment.status)).length;
  const completedAssignments = article.reviewerAssignments.filter((assignment) => assignment.status === "COMPLETED").length;
  const apcCleared = invoices.length ? invoices.every((invoice) => ["PAID", "WAIVED"].includes(invoice.status)) : (article.journal.apcAmountCents ?? 0) === 0;
  const authors = JSON.parse(article.authors) as string[];
  const documentUrl = getDocumentUrl(article.pdfUrl);
  const isProductionStatus = ["READY_FOR_PRODUCTION", "PUBLISHED"].includes(article.status);
  const issueLabel = article.issue ? `${article.issue.title || `Volume ${article.issue.volume}, Issue ${article.issue.number}`} (${article.issue.year})` : "Not assigned";

  return (
    <div className="flex min-h-screen bg-[var(--color-surface)]">
      <CmsSidebar user={{ name: session.name, role: session.role }} active="manuscripts" />
      <div className="min-w-0 flex-1">
        <header className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-5 py-5 sm:px-8">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <Link href="/cms/manuscripts" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-outline-variant)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]" aria-label="Back to manuscripts">
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              </Link>
              <div className="min-w-0">
                <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-on-surface-muted)]">{article.journal.code} · Manuscript {article.id.slice(0, 12).toUpperCase()}</p>
                <h1 className="mt-1 truncate font-serif text-xl font-semibold text-[var(--color-primary)] sm:text-2xl">Manuscript details</h1>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className={`rounded-sm px-3 py-1.5 text-xs font-semibold ${statusClass(article.status)}`}>{articleStatusLabel(article.status)}</span>
              <ArticleProductionApproval articleId={article.id} status={article.status} hasOpenReviews={openAssignments > 0} />
              {article.status === "PUBLISHED" && <Link href={`/article/${article.id}`} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline">View published article <ArrowUpRight className="h-4 w-4" aria-hidden="true" /></Link>}
            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-5 py-7 sm:px-8">
          <SectionTabs tabs={[
            { key: "details", label: "Details" },
            { key: "review", label: "Review", count: article.reviewerAssignments.length },
            { key: "production", label: "Production & billing", count: invoices.length },
            { key: "activity", label: "Activity", count: auditEvents.length },
          ]} />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
            <div className="min-w-0 space-y-6">
              {tab === "details" && (
                <>
                <ManuscriptEditForm article={{ id: article.id, title: article.title, abstract: article.abstract ?? "", articleType: article.articleType, status: article.status, doi: article.doi, pages: article.pages, keywords: (()=>{ try { const v=JSON.parse(article.keywords||"[]"); return Array.isArray(v)?v.join(", "):String(article.keywords||""); } catch { return article.keywords||""; } })(), publishedAt: article.publishedAt ? article.publishedAt.toISOString().slice(0,10) : null, pdfUrl: article.pdfUrl, pdfFileName: article.pdfFileName, authorsText: authors.join("\n") }} />
                <ManuscriptFileManager articleId={article.id} fileName={article.pdfFileName} hasFile={Boolean(article.pdfUrl)} />
                <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 sm:p-7">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[var(--color-on-surface-muted)]">
                    <span>{article.journal.name}</span><span aria-hidden="true">·</span><span>{article.articleType.replaceAll("_", " ")}</span>
                    {article.doi && <><span aria-hidden="true">·</span><span className="font-mono">DOI {article.doi}</span></>}
                  </div>
                  <h2 className="mt-3 font-serif text-2xl font-semibold leading-tight text-[var(--color-on-surface)] sm:text-3xl">{article.title}</h2>
                  <p className="mt-3 text-sm leading-6 text-[var(--color-on-surface-muted)]">{authors.join(", ") || "Author details not recorded"}</p>
                  {article.authorDetails.length > 0 && (
                    <ul className="mt-3 space-y-1 text-xs text-[var(--color-on-surface-muted)]">
                      {article.authorDetails.map((author) => (
                        <li key={author.id}>{author.name}{author.isCorresponding ? " · Corresponding author" : ""}{author.affiliation ? ` · ${author.affiliation}` : ""}{author.orcid ? ` · ORCID ${author.orcid}` : ""}</li>
                      ))}
                    </ul>
                  )}
                  <div className="mt-6 grid gap-x-6 gap-y-4 border-y border-[var(--color-outline-variant)] py-5 sm:grid-cols-2">
                    <div><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Corresponding author</p><p className="mt-1 text-sm font-medium">{article.correspondingAuthor?.name ?? article.authors[0] ?? "Not recorded"}</p>{article.correspondingAuthor?.email && <p className="mt-0.5 text-xs text-[var(--color-on-surface-muted)]">{article.correspondingAuthor.email}</p>}</div>
                    <div><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Handling editor</p><p className="mt-1 text-sm font-medium">{article.journal.editor?.name ?? "Not assigned"}</p></div>
                    <div><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Submitted</p><p className="mt-1 text-sm font-medium">{formatDate(article.submittedAt)}</p></div>
                    <div><p className="text-[10px] font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Last updated</p><p className="mt-1 text-sm font-medium">{formatDate(article.updatedAt)}</p></div>
                  </div>
                  <div className="pt-5">
                    <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Abstract</h3>
                    <p className="mt-2 whitespace-pre-line text-sm leading-7 text-[var(--color-on-surface-muted)]">{article.abstract || "No abstract has been recorded for this manuscript."}</p>
                  </div>
                  <div className="mt-6 border-t border-[var(--color-outline-variant)] pt-5">
                    <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Submitted manuscript</h3>
                    {documentUrl ? (
                      <a href={documentUrl} target="_blank" rel="noopener noreferrer" className="mt-3 flex items-center gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4 hover:border-[var(--color-primary)]">
                        <FileText className="h-5 w-5 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                        <span className="min-w-0 flex-1"><span className="block text-sm font-semibold">{article.pdfFileName ?? "Manuscript PDF"}</span><span className="block truncate text-xs text-[var(--color-on-surface-muted)]">Private manuscript file</span></span>
                        <Download className="h-4 w-4 shrink-0 text-[var(--color-on-surface-muted)]" aria-hidden="true" />
                      </a>
                    ) : (
                      <p className="mt-3 rounded-[var(--radius-card)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-on-surface-muted)]">No manuscript PDF is attached to this record.</p>
                    )}
                    <p className="mt-2 text-xs text-[var(--color-on-surface-muted)]">Supplementary files are not currently recorded separately.</p>
                  </div>
                  {article.issue && (
                    <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--color-outline-variant)] pt-5 text-sm">
                      <span className="text-[var(--color-on-surface-muted)]">Assigned issue:</span>
                      <span className="font-semibold">{issueLabel}</span>
                      <span className={`rounded-sm px-2 py-1 text-[10px] font-semibold ${statusClass(article.issue.status)}`}>{article.issue.status.replaceAll("_", " ")}</span>
                    </div>
                  )}
                </section>
                </>
              )}

              {tab === "review" && (
                <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 sm:p-7">
                  <ReviewerAssignments
                    articleId={article.id}
                    reviewers={reviewers}
                    assignments={article.reviewerAssignments.map((assignment) => ({
                      id: assignment.id,
                      status: assignment.status,
                      dueAt: assignment.dueAt.toISOString(),
                      submittedAt: assignment.submittedAt?.toISOString() ?? null,
                      invitationEmailStatus: assignment.invitationEmailStatus,
                      invitationEmailSentAt: assignment.invitationEmailSentAt?.toISOString() ?? null,
                      recommendation: assignment.recommendation,
                      commentsToAuthor: assignment.commentsToAuthor,
                      confidentialComments: assignment.confidentialComments,
                      reviewerUserId: assignment.reviewerUserId,
                      reviewer: { name: assignment.reviewer.name, email: assignment.reviewer.email },
                    }))}
                  />
                </section>
              )}

              {tab === "production" && (
                <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 sm:p-7">
                  <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Production &amp; billing</h2>
                  <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Manage production readiness and APC invoices for this manuscript.</p>
                  <div className="mt-5">
                    <ArticleProductionApproval articleId={article.id} status={article.status} hasOpenReviews={openAssignments > 0} />
                  </div>
                </section>
              )}

              {tab === "activity" && (
                <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Decision &amp; activity</h2>
                      <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Recent recorded actions related to this manuscript.</p>
                    </div>
                    {isAdmin && <Link href="/cms/audit-log" className="shrink-0 text-xs font-semibold text-[var(--color-primary)] hover:underline">Full audit log</Link>}
                  </div>
                  {auditEvents.length > 0 ? (
                    <ol className="mt-5 divide-y divide-[var(--color-outline-variant)]">
                      {auditEvents.map((event) => (
                        <li key={event.id} className="flex gap-3 py-4 first:pt-0 last:pb-0">
                          <Clock3 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" aria-hidden="true" />
                          <div className="min-w-0">
                            <p className="text-sm font-semibold">{event.action}</p>
                            <p className="mt-1 text-sm leading-6 text-[var(--color-on-surface-muted)]">{event.description}</p>
                            <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{event.actorName} · {formatDate(event.occurredAt)}</p>
                          </div>
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <p className="mt-5 text-sm text-[var(--color-on-surface-muted)]">No audit events are recorded for this manuscript yet.</p>
                  )}
                </section>
              )}
            </div>

            <aside className="space-y-6">
              {(tab === "details" || tab === "production") && (
                <>
                  <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">APC invoice</h2>
                        <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{invoices.length} invoice{invoices.length === 1 ? "" : "s"} on record</p>
                      </div>
                      {isAdmin && <Link href="/cms/apc-billing" className="text-xs font-semibold text-[var(--color-primary)] hover:underline">Billing ledger</Link>}
                    </div>
                    {invoices.length === 0 ? (
                      <div className="mt-4 rounded-[var(--radius-card)] bg-[var(--color-surface)] p-4">
                        {(article.journal.apcAmountCents ?? 0) > 0 ? (
                          <><p className="text-sm font-semibold">No invoice issued</p><p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Journal APC rate: {formatMoney(article.journal.apcAmountCents ?? 0, "USD")}. Issue an invoice from the billing ledger when ready.</p></>
                        ) : (
                          <p className="text-sm text-[var(--color-on-surface-muted)]">No APC is configured for this journal, and no invoice is recorded.</p>
                        )}
                      </div>
                    ) : (
                      <div className="mt-4 space-y-4">
                        {invoices.map((invoice) => (
                          <article key={invoice.id} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-4">
                            <div className="flex items-start justify-between gap-3">
                              <div><p className="font-mono text-xs font-semibold">{invoice.invoiceNumber}</p><p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Due {formatDate(invoice.dueAt, false)}</p></div>
                              <span className={`rounded-sm px-2 py-1 text-[10px] font-semibold ${statusClass(invoice.status)}`}>{invoice.status}</span>
                            </div>
                            <dl className="mt-4 space-y-2 text-xs">
                              <div className="flex justify-between gap-2"><dt className="text-[var(--color-on-surface-muted)]">APC amount</dt><dd>{formatMoney(invoice.baseAmountCents, invoice.currency)}</dd></div>
                              <div className="flex justify-between gap-2"><dt className="text-[var(--color-on-surface-muted)]">Waiver ({invoice.waiverPercent}%)</dt><dd>−{formatMoney(invoice.waiverAmountCents, invoice.currency)}</dd></div>
                              <div className="flex justify-between gap-2 border-t border-[var(--color-outline-variant)] pt-2 font-semibold"><dt>Net due</dt><dd>{formatMoney(invoice.netAmountCents, invoice.currency)}</dd></div>
                            </dl>
                            {invoice.status === "PAID" && <p className="mt-3 text-xs text-[var(--color-success)]">Paid {formatDate(invoice.paidAt)}{canManageBilling && invoice.paymentReference && ` · Ref ${invoice.paymentReference}`}</p>}
                            {invoice.status === "WAIVED" && <p className="mt-3 text-xs text-[var(--color-on-surface-muted)]">This invoice was waived.</p>}
                            {invoice.status === "PENDING" && <ManuscriptInvoicePayment invoiceId={invoice.id} canManageBilling={canManageBilling} />}
                          </article>
                        ))}
                      </div>
                    )}
                    {apcCleared && <p className="mt-4 flex items-center gap-2 text-xs font-semibold text-[var(--color-success)]"><ShieldCheck className="h-4 w-4" aria-hidden="true" /> APC requirements are clear.</p>}
                  </section>

                  <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
                    <div>
                      <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Production readiness</h2>
                      <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Current record checks; approval is an editorial action.</p>
                    </div>
                    <ul className="mt-3 divide-y divide-[var(--color-outline-variant)]">
                      <ReadinessItem ready={isProductionStatus} label="Editorial decision" detail={articleStatusLabel(article.status)} />
                      <ReadinessItem ready={openAssignments === 0} label="Peer review" detail={openAssignments ? `${openAssignments} assignment${openAssignments === 1 ? "" : "s"} still open` : `${completedAssignments} completed; no open assignments`} />
                      <ReadinessItem ready={apcCleared} label="APC clearance" detail={apcCleared ? "No outstanding APC amount" : invoices.length ? "An invoice is still pending" : "No invoice issued"} />
                      <ReadinessItem ready={Boolean(article.issue)} label="Issue assignment" detail={issueLabel} />
                      <ReadinessItem ready={Boolean(article.doi)} label="DOI" detail={article.doi ?? "Not recorded"} />
                      <ReadinessItem ready={Boolean(documentUrl)} label="Manuscript file" detail={documentUrl ? "PDF is available" : "No PDF attached"} />
                    </ul>
                    <p className="mt-4 border-t border-[var(--color-outline-variant)] pt-4 text-xs leading-5 text-[var(--color-on-surface-muted)]">Similarity, ethics, conflict-of-interest, and license checks are not stored on manuscript records yet.</p>
                  </section>
                </>
              )}
              {tab === "review" && (
                <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
                  <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Review summary</h2>
                  <p className="mt-2 text-sm text-[var(--color-on-surface-muted)]">Open: {openAssignments} · Completed: {completedAssignments}</p>
                </section>
              )}
              {tab === "activity" && (
                <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
                  <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Audit scope</h2>
                  <p className="mt-2 text-sm text-[var(--color-on-surface-muted)]">Showing recent manuscript, reviewer, and billing activity. Use the full audit log for system-wide events.</p>
                </section>
              )}
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
}

export default function ManuscriptDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ articleId: string }>;
  searchParams: Promise<{ tab?: string }>;
}) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" aria-label="Loading manuscript" />}>
      <ManuscriptDetailContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}
