import { Suspense } from "react";
import { CmsAccessRedirect } from "@/components/cms/access-redirect";
import { CmsAuditLog } from "@/components/cms/audit-log";
import { getSession } from "@/lib/auth";
import { verifyAuditChain } from "@/lib/audit";
import { db } from "@/lib/db";

async function AuditLogContent() {
  const session = await getSession();
  if (!session) {
    return <CmsAccessRedirect href="/login" message="Your session has expired. Redirecting to sign in..." />;
  }
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    return <CmsAccessRedirect href="/cms" message="You do not have access to the audit log. Redirecting..." />;
  }

  const [events, chain] = await Promise.all([
    db.auditEvent.findMany({ orderBy: { sequence: "desc" } }),
    db.auditChain.findUnique({ where: { id: "global" } }),
  ]);
  const integrity = verifyAuditChain([...events].reverse(), chain);

  return (
    <CmsAuditLog
      user={{ name: session.name, role: session.role }}
      events={events.map((event) => ({ ...event, occurredAt: event.occurredAt.toISOString() }))}
      verified={integrity.verified}
    />
  );
}

export default function CmsAuditLogPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" aria-label="Loading audit log" />}>
      <AuditLogContent />
    </Suspense>
  );
}
