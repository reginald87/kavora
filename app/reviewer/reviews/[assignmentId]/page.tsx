import Link from "next/link";
import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import { FileText } from "lucide-react";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { ReviewerInvitationResponse, ReviewerReportForm } from "@/components/reviewer/reviewer-assignment-actions";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { getSiteContentMap } from "@/lib/queries/site-content";

async function ReviewerAssignmentContent({ params }: { params: Promise<{ assignmentId: string }> }) {
  const { assignmentId } = await params;
  const [session, c] = await Promise.all([getSession(), getSiteContentMap()]);
  if (!session) redirect("/login");
  if (session.role !== "REVIEWER") {
    redirect(session.role === "EDITOR" || session.role === "ADMIN" || session.role === "SUPER_ADMIN" ? "/cms" : "/author");
  }

  function recommendationLabel(value: string | null) {
    if (!value) return c.reviewNotSubmitted;
    return value.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  const assignment = await db.reviewerAssignment.findFirst({
    where: { id: assignmentId, reviewerUserId: session.id },
    include: {
      article: { select: { title: true, abstract: true, pdfUrl: true, journal: { select: { code: true, name: true } } } },
    },
  });
  if (!assignment) notFound();

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-surface)]">
      <SiteHeader />
      <main className="container-page flex-1 py-10">
        <Link href="/reviewer" className="text-sm font-semibold text-[var(--color-primary)] hover:underline">← {c.backToReviewerWorkspace}</Link>
        <article className="mt-5 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-8">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">{assignment.article.journal.code} — {assignment.article.journal.name}</p>
          <h1 className="mt-2 font-serif text-3xl font-bold text-[var(--color-primary)]">{assignment.article.title}</h1>
          <div className="mt-4 flex flex-wrap gap-3 text-sm">
            <span className="rounded-sm bg-[var(--color-primary-container)] px-2 py-1 font-semibold text-[var(--color-on-primary-container)]">{assignment.status.replaceAll("_", " ")}</span>
            <span className="py-1 text-[var(--color-on-surface-muted)]">{c.dueLabel} {assignment.dueAt.toISOString().slice(0, 10)}</span>
          </div>
          {assignment.article.pdfUrl && (
            <a href={assignment.article.pdfUrl} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]">
              <FileText className="h-4 w-4" aria-hidden="true" /> {c.downloadManuscriptPdf}
            </a>
          )}
          <section className="mt-7 border-t border-[var(--color-outline-variant)] pt-6">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.abstractLabel}</h2>
            <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-[var(--color-on-surface-muted)]">{assignment.article.abstract}</p>
          </section>

          {assignment.status === "INVITED" && <ReviewerInvitationResponse assignmentId={assignment.id} labels={{ intro:c.reviewInvitationIntro, accept:c.reviewAcceptInvitation, decline:c.reviewDecline }} />}
          {assignment.status === "ACCEPTED" && <ReviewerReportForm assignmentId={assignment.id} labels={{ title:c.reviewSubmitTitle, intro:c.reviewSubmitIntro, recommendation:c.reviewRecommendation, chooseRecommendation:c.reviewChooseRecommendation, accept:c.reviewAccept, minor:c.reviewMinorRevisions, major:c.reviewMajorRevisions, reject:c.reviewReject, outOfScope:c.reviewOutOfScope, commentsAuthor:c.reviewCommentsAuthor, confidential:c.reviewConfidential, submit:c.reviewSubmit, submitting:c.reviewSubmitting, submitted:c.reviewSubmitted }} />}
          {assignment.status === "COMPLETED" && (
            <section className="mt-7 space-y-4 border-t border-[var(--color-outline-variant)] pt-6">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.reviewSubmittedReport}</h2>
              <p className="text-sm"><span className="font-semibold">{c.reviewRecommendation}:</span> {recommendationLabel(assignment.recommendation)}</p>
              {assignment.commentsToAuthor && <div><h3 className="text-sm font-semibold">{c.reviewCommentsAuthor}</h3><p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{assignment.commentsToAuthor}</p></div>}
            </section>
          )}
          {(assignment.status === "DECLINED" || assignment.status === "CANCELLED") && (
            <p className="mt-6 border-t border-[var(--color-outline-variant)] pt-5 text-sm text-[var(--color-on-surface-muted)]">{c.reviewAssignmentClosed}</p>
          )}
        </article>
      </main>
      <SiteFooter />
    </div>
  );
}

export default async function ReviewerAssignmentPage({ params }: { params: Promise<{ assignmentId: string }> }) {
  const c = await getSiteContentMap();
  return (
    <Suspense fallback={<div className="container-page min-h-64 py-10" aria-label={c.loadingReviewAssignment} />}>
      <ReviewerAssignmentContent params={params} />
    </Suspense>
  );
}
