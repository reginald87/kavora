import { createHash, createHmac } from "node:crypto";
import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";

const AUDIT_CHAIN_ID = "global";
const GENESIS_HASH = "GENESIS";

export type AuditEventInput = {
  category: "Editorial" | "Billing" | "Security" | "Production";
  action: string;
  description: string;
  targetType: string;
  targetId?: string | null;
  doi?: string | null;
  actorId?: string | null;
  actorName: string;
  sourceIp?: string | null;
};

type AuditRecord = {
  sequence: number;
  occurredAt: Date;
  category: string;
  action: string;
  description: string;
  targetType: string;
  targetId: string | null;
  doi: string | null;
  actorId: string | null;
  actorName: string;
  sourceIp: string | null;
  previousHash: string;
  eventHash: string;
};

function calculateEventHash(
  event: Omit<AuditRecord, "eventHash">,
) {
  const canonicalEvent = [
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
  ];
  return createHash("sha256").update(JSON.stringify(canonicalEvent)).digest("hex");
}

async function appendAuditEvent(
  transaction: Prisma.TransactionClient,
  input: AuditEventInput,
) {
  const chain = await transaction.auditChain.upsert({
    where: { id: AUDIT_CHAIN_ID },
    create: { id: AUDIT_CHAIN_ID, sequence: 0, headHash: GENESIS_HASH },
    update: {},
  });
  const occurredAt = new Date();
  const sequence = chain.sequence + 1;
  const event = {
    sequence,
    occurredAt,
    category: input.category,
    action: input.action,
    description: input.description,
    targetType: input.targetType,
    targetId: input.targetId ?? null,
    doi: input.doi ?? null,
    actorId: input.actorId ?? null,
    actorName: input.actorName,
    sourceIp: input.sourceIp ?? null,
    previousHash: chain.headHash,
  };
  const eventHash = calculateEventHash(event);
  const claim = await transaction.auditChain.updateMany({
    where: {
      id: AUDIT_CHAIN_ID,
      sequence: chain.sequence,
      headHash: chain.headHash,
    },
    data: { sequence, headHash: eventHash },
  });
  if (claim.count !== 1) throw new Error("AUDIT_CHAIN_CONFLICT");

  await transaction.auditEvent.create({
    data: { ...event, eventHash },
  });
}

function isRetryableAuditConflict(error: unknown) {
  return error instanceof Error && error.message === "AUDIT_CHAIN_CONFLICT" ||
    error instanceof Prisma.PrismaClientKnownRequestError &&
      (error.code === "P2002" || error.code === "P2034");
}

export async function auditedMutation<T>(
  mutation: (transaction: Prisma.TransactionClient) => Promise<T>,
  makeEvents: (result: T) => AuditEventInput | readonly AuditEventInput[],
): Promise<T> {
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await db.$transaction(async (transaction) => {
        const result = await mutation(transaction);
        const events = makeEvents(result);
        for (const event of Array.isArray(events) ? events : [events]) {
          await appendAuditEvent(transaction, event);
        }
        return result;
      });
    } catch (error) {
      if (!isRetryableAuditConflict(error) || attempt === 2) throw error;
    }
  }
  throw new Error("Unable to append the audit event after retrying.");
}

export function verifyAuditChain(
  events: readonly AuditRecord[],
  chain: { sequence: number; headHash: string } | null,
) {
  let expectedSequence = 0;
  let previousHash = GENESIS_HASH;

  for (const event of events) {
    expectedSequence += 1;
    const { eventHash, ...hashInput } = event;
    if (
      event.sequence !== expectedSequence ||
      event.previousHash !== previousHash ||
      calculateEventHash(hashInput) !== eventHash
    ) {
      return { verified: false, eventCount: events.length };
    }
    previousHash = eventHash;
  }

  const chainMatches = chain
    ? chain.sequence === expectedSequence && chain.headHash === previousHash
    : expectedSequence === 0;
  return { verified: chainMatches, eventCount: events.length };
}

export function signAuditExport(csv: string) {
  const secret = process.env.AUDIT_EXPORT_SECRET ?? (
    process.env.NODE_ENV === "production"
      ? ""
      : process.env.AUTH_SESSION_SECRET ?? "kavora-development-audit-export-secret"
  );
  if (!secret) throw new Error("Configure AUDIT_EXPORT_SECRET or AUTH_SESSION_SECRET to sign audit exports.");
  return createHmac("sha256", secret)
    .update("kavora-audit-export-v1\0")
    .update(csv)
    .digest("hex");
}
