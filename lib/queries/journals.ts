import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export async function getJournals() {
  "use cache";
  cacheLife("hours");
  cacheTag("journals");
  return db.journal.findMany({ orderBy: [{ sortOrder: "asc" }, { code: "asc" }] });
}

export async function getJournalsForDirectory() {
  "use cache";
  cacheLife("hours");
  cacheTag("journals", "journal-indexing");
  return db.journal.findMany({
    orderBy: [{ sortOrder: "asc" }, { code: "asc" }],
    include: {
      editor: { select: { id: true, name: true } },
      editorialBoard: {
        where: { isPublic: true, isActive: true, role: "EDITOR_IN_CHIEF" },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: { id: true, name: true },
      },
      indexingServices: { orderBy: [{ sortOrder: "asc" }, { name: "asc" }] },
    },
  });
}

export async function getJournalBySlug(slug: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("journals", "journal-metrics", "journal-indexing", "journal-research-areas");
  return db.journal.findUnique({
    where: { slug },
    include: {
      editor: { select: { id: true, name: true } },
      editorialBoard: {
        where: { isPublic: true, isActive: true, role: { not: "REVIEWER" } },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
        select: {
          id: true,
          userId: true,
          name: true,
          role: true,
          institution: true,
          orcid: true,
          biography: true,
        },
      },
      metrics: {
        orderBy: [{ sortOrder: "asc" }, { label: "asc" }],
      },
      indexingServices: {
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      },
      researchAreas: {
        orderBy: [{ sortOrder: "asc" }, { title: "asc" }],
      },
    },
  });
}

export type PublicJournal = NonNullable<Awaited<ReturnType<typeof getJournalBySlug>>>;
