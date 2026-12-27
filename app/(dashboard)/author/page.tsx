import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { FileText, Plus } from "lucide-react";
import { getSiteContentMap } from "@/lib/queries/site-content";

function statusLabel(status: string) {
  return status === "READY_FOR_PRODUCTION"
    ? "Ready for production"
    : status.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

async function AuthorDashboardContent() {
  const [session, c] = await Promise.all([getSession(), getSiteContentMap()]);
  if (!session) redirect("/login");
  if (session.role === "EDITOR" || session.role === "ADMIN" || session.role === "SUPER_ADMIN") redirect("/cms");
  if (session.role === "REVIEWER") redirect("/reviewer");

  const submissions = await db.article.findMany({
    where: { correspondingAuthorId: session.id },
    orderBy: [{ submittedAt: "desc" }, { updatedAt: "desc" }],
    take: 50,
    select: {
      id: true,
      title: true,
      status: true,
      submittedAt: true,
      updatedAt: true,
      pdfUrl: true,
      journal: { select: { code: true, name: true, accentHex: true } },
    },
  });

  return (
    <div className="container-page py-12">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-[var(--color-primary)]">{c.authorDashboardTitle}</h1>
          <p className="mt-2 text-base leading-7 text-[var(--color-on-surface-muted)]">{c.welcomeLabel}, {session.name}. {c.authorDashboardIntro}</p>
        </div>
        <Link href="/submit" className="inline-flex min-h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] hover:bg-[var(--color-accent-hover)]">
          <Plus className="h-4 w-4" aria-hidden="true" /> {c.newSubmission}
        </Link>
      </header>

      <section className="mt-8 space-y-4">
        <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.mySubmissions}</h2>
        {submissions.length ? submissions.map((article) => (
          <article key={article.id} className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
            <div className="min-w-0">
              <p className="font-mono text-xs font-semibold text-[var(--color-on-surface-muted)]" style={{ color: article.journal.accentHex }}>{article.journal.code}</p>
              <h3 className="mt-1 font-serif text-lg font-semibold text-[var(--color-primary)]">{article.title}</h3>
              <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{article.journal.name} · {c.submittedLabel} {article.submittedAt?.toLocaleDateString("en-US", { dateStyle: "medium" }) ?? c.dateNotRecorded}</p>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-sm bg-[var(--color-primary-container)] px-3 py-1.5 text-xs font-semibold text-[var(--color-on-primary-container)]">{statusLabel(article.status)}</span>
              {article.pdfUrl && (
                <Link href={article.pdfUrl} className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline">
                  <FileText className="h-4 w-4" aria-hidden="true" /> {c.manuscriptPdf}
                </Link>
              )}
            </div>
          </article>
        )) : (
          <div className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-5 py-10 text-center">
            <p className="text-sm text-[var(--color-on-surface-muted)]">{c.noSubmissions}</p>
            <Link href="/submit" className="mt-3 inline-flex text-sm font-semibold text-[var(--color-primary)] hover:underline">{c.startFirstSubmission}</Link>
          </div>
        )}
      </section>
    </div>
  );
}

export default function AuthorDashboardPage() {
  return (
    <Suspense fallback={<div className="container-page py-12"><div className="h-8 w-64 animate-pulse rounded bg-[var(--color-surface-subtle)]" /></div>}>
      <AuthorDashboardContent />
    </Suspense>
  );
}

