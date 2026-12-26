import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export async function getPublicSpecialIssuesByJournal(journalId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("special-issues");
  return db.journalSpecialIssue.findMany({
    where: {
      journalId,
      status: { in: ["OPEN", "CLOSED", "PUBLISHED"] },
    },
    include: {
      guestEditors: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
      issue: {
        select: {
          id: true,
          volume: true,
          number: true,
          year: true,
          status: true,
        },
      },
    },
    orderBy: [{ sortOrder: "asc" }, { submissionDeadline: "asc" }, { title: "asc" }],
  });
}

export async function getPublicSpecialIssueBySlug(journalId: string, slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("special-issues");
  return db.journalSpecialIssue.findFirst({
    where: {
      journalId,
      slug,
      status: { in: ["OPEN", "CLOSED", "PUBLISHED"] },
    },
    include: {
      guestEditors: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
      issue: {
        select: {
          id: true,
          volume: true,
          number: true,
          year: true,
          status: true,
        },
      },
    },
  });
}

export async function getPublicSpecialIssuesAcrossJournals(limit = 6) {
  "use cache";
  cacheLife("hours");
  cacheTag("special-issues", "journals");
  return db.journalSpecialIssue.findMany({
    where: { status: { in: ["OPEN", "CLOSED", "PUBLISHED"] } },
    include: {
      journal: { select: { slug: true, code: true, name: true, accentHex: true } },
    },
    orderBy: [{ status: "asc" }, { sortOrder: "asc" }, { submissionDeadline: "asc" }],
    take: limit,
  });
}
