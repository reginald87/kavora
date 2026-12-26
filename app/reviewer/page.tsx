import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { logoutAction } from "@/app/actions/auth";
import { SiteFooter } from "@/components/shared/site-footer";
import { SiteHeader } from "@/components/shared/site-header";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

async function ReviewerDashboardContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "REVIEWER") {
    redirect(session.role === "EDITOR" || session.role === "ADMIN" || session.role === "SUPER_ADMIN" ? "/cms" : "/author");
  }

  const assignments = await db.reviewerAssignment.findMany({
    where: { reviewerUserId: session.id },
    orderBy: [{ status: "asc" }, { dueAt: "asc" }],
    include: { article: { select: { title: true, journal: { select: { code: true, name: true } } } } },
  });

  return (
    <div className="flex min-h-screen flex-col bg-[var(--color-surface)]">
      <SiteHeader />
      <main className="container-page flex-1 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Reviewer workspace</p>
            <h1 className="mt-2 font-serif text-3xl font-bold text-[var(--color-primary)]">Welcome, {session.name}</h1>
            <p className="mt-2 text-sm text-[var(--color-on-surface-muted)]">Review invitations and active assignments for your journals.</p>
          </div>
          <form action={logoutAction}><button type="submit" className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold">Sign out</button></form>
        </div>

        <section className="mt-8 overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
          <div className="border-b border-[var(--color-outline-variant)] px-5 py-4">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">My review assignments</h2>
          </div>
          {assignments.length ? (
            <div className="divide-y divide-[var(--color-outline-variant)]">
              {assignments.map((assignment) => (
                <article key={assignment.id} className="flex flex-wrap items-center justify-between gap-4 px-5 py-4">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-semibold text-[var(--color-on-surface-muted)]">{assignment.article.journal.code} · Due {assignment.dueAt.toISOString().slice(0, 10)}</p>
                    <h3 className="mt-1 font-semibold text-[var(--color-primary)]">{assignment.article.title}</h3>
                    <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{assignment.article.journal.name}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="rounded-sm bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">{assignment.status.replaceAll("_", " ")}</span>
                    <Link href={`/reviewer/reviews/${assignment.id}`} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]">
                      {assignment.status === "INVITED" ? "Respond" : assignment.status === "ACCEPTED" ? "Continue review" : "View"}
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="px-5 py-12 text-center text-sm text-[var(--color-on-surface-muted)]">You have no reviewer assignments yet.</p>
          )}
        </section>
        <p className="mt-4 text-xs text-[var(--color-on-surface-muted)]">This account is for reviewer work only. Contact the journal’s editorial team if an assignment or due date looks incorrect.</p>
      </main>
      <SiteFooter />
    </div>
  );
}

export default function ReviewerDashboardPage() {
  return (
    <Suspense fallback={<div className="container-page min-h-64 py-10" aria-label="Loading reviewer assignments" />}>
      <ReviewerDashboardContent />
    </Suspense>
  );
}
