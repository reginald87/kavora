import { getSession } from "@/lib/auth";
import { signAuditExport, verifyAuditChain } from "@/lib/audit";
import { db } from "@/lib/db";

function csvCell(value: string | number | null) {
  const text = String(value ?? "");
  const safeText = /^[\t\r ]*[=+\-@]/.test(text) ? `'${text}` : text;
  return `"${safeText.replaceAll("\"", "\"\"")}"`;
}

export async function GET() {
  const session = await getSession();
  if (!session) return Response.json({ message: "Sign in to export the audit log." }, { status: 401 });
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    return Response.json({ message: "You do not have access to the audit log." }, { status: 403 });
  }
  if (process.env.NODE_ENV === "production" && !process.env.AUDIT_EXPORT_SECRET) {
    return Response.json({ message: "Audit export signing is not configured." }, { status: 503 });
  }

  const [events, chain] = await Promise.all([
    db.auditEvent.findMany({ orderBy: { sequence: "asc" } }),
    db.auditChain.findUnique({ where: { id: "global" } }),
  ]);
  const integrity = verifyAuditChain(events, chain);
  if (!integrity.verified) {
    return Response.json({ message: "Audit chain verification failed; export was blocked." }, { status: 409 });
  }

  const fields = [
    "sequence",
    "occurredAtUtc",
    "category",
    "action",
    "description",
    "targetType",
    "targetId",
    "doi",
    "actorId",
    "actorName",
    "sourceIp",
    "previousHash",
    "eventHash",
  ];
  const rows = events.map((event) => [
    event.sequence,
    event.occurredAt.toISOString(),
    event.category,
    event.action,
    event.description,
    event.targetType,
    event.targetId,
    event.doi,
    event.actorId,
    event.actorName,
    event.sourceIp,
    event.previousHash,
    event.eventHash,
  ]);
  const csv = [fields, ...rows].map((row) => row.map(csvCell).join(",")).join("\r\n");
  const signature = signAuditExport(csv);
  const file = `${csv}\r\n\r\n# HMAC-SHA256 signature (covers CSV above): ${signature}\r\n`;

  return new Response(file, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="kavora-audit-log.csv"',
      "Cache-Control": "no-store",
      "X-Audit-Signature": signature,
    },
  });
}
