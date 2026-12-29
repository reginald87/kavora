import { Suspense } from "react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { CmsAccessRedirect } from "@/components/cms/access-redirect";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { cmsSidebarLabels } from "@/lib/cms/labels";
import { CmsApcBilling } from "@/components/cms/apc-billing";

async function ApcBillingContent() {
  const session = await getSession();
  if (!session) {
    return <CmsAccessRedirect href="/login" message="Your session has expired. Redirecting to sign in..." />;
  }
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    return <CmsAccessRedirect href="/cms" message="You do not have access to billing. Redirecting..." />;
  }

  const [invoices, articles, c] = await Promise.all([
    db.invoice.findMany({
      orderBy: [{ issuedAt: "desc" }, { invoiceNumber: "desc" }],
      select: {
        id: true,
        invoiceNumber: true,
        articleId: true,
        articleTitle: true,
        journalCode: true,
        payerName: true,
        payerEmail: true,
        institutionName: true,
        baseAmountCents: true,
        waiverAmountCents: true,
        waiverPercent: true,
        waiverReason: true,
        netAmountCents: true,
        currency: true,
        status: true,
        issuedAt: true,
        dueAt: true,
        paidAt: true,
        paymentReference: true,
        notes: true,
        paidBy: { select: { name: true } },
      },
    }),
    db.article.findMany({
      where: { status: { in: ["ACCEPTED", "READY_FOR_PRODUCTION", "PUBLISHED"] } },
      orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
      select: {
        id: true,
        title: true,
        status: true,
        journal: { select: { code: true, apcAmountCents: true } },
      },
    }),
    getSiteContentMap(),
  ]);

  const asOf = new Date();
  const quarter = Math.floor(asOf.getUTCMonth() / 3);
  const quarterStart = new Date(Date.UTC(asOf.getUTCFullYear(), quarter * 3, 1));
  const nextQuarterStart = new Date(Date.UTC(asOf.getUTCFullYear(), quarter * 3 + 3, 1));
  const overdueThreshold = asOf.getTime() - 30 * 24 * 60 * 60 * 1000;
  const summary = {
    collectedCents: 0,
    collectedCount: 0,
    pendingCents: 0,
    pendingCount: 0,
    waiverCents: 0,
    waiverCount: 0,
    overdueCents: 0,
    overdueCount: 0,
  };

  for (const invoice of invoices) {
    if (invoice.status === "PAID" && invoice.paidAt) {
      if (invoice.paidAt >= quarterStart && invoice.paidAt < nextQuarterStart) {
        summary.collectedCents += invoice.netAmountCents;
        summary.collectedCount += 1;
      }
    }
    if (invoice.waiverAmountCents > 0) {
      summary.waiverCents += invoice.waiverAmountCents;
      summary.waiverCount += 1;
    }
    if (invoice.status === "PENDING") {
      summary.pendingCents += invoice.netAmountCents;
      summary.pendingCount += 1;
      if (invoice.dueAt.getTime() < overdueThreshold) {
        summary.overdueCents += invoice.netAmountCents;
        summary.overdueCount += 1;
      }
    }
  }

  return (
    <CmsApcBilling
      user={{ name: session.name, role: session.role }}
      invoices={invoices.map((invoice) => ({
        ...invoice,
        issuedAt: invoice.issuedAt.toISOString(),
        dueAt: invoice.dueAt.toISOString(),
        paidAt: invoice.paidAt?.toISOString() ?? null,
        paymentProvider: (invoice as { paymentProvider?: string | null }).paymentProvider ?? null,
        paidByName: invoice.paidBy?.name ?? null,
      }))}
      articles={articles.map((article) => ({
        id: article.id,
        title: article.title,
        status: article.status,
        journalCode: article.journal.code,
        apcAmountCents: article.journal.apcAmountCents,
      }))}
      summary={summary}
      asOf={asOf.toISOString()}
      quarterLabel={`Q${quarter + 1} ${asOf.getUTCFullYear()}`}
      sidebarLabels={cmsSidebarLabels(c)}
    />
  );
}

export default function CmsApcBillingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" aria-label="Loading APC billing" />}>
      <ApcBillingContent />
    </Suspense>
  );
}
