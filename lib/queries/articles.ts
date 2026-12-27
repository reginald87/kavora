import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export async function getPublishedArticlesByJournal(journalId: string, limit?: number) {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return db.article.findMany({
    where: { journalId, status: "PUBLISHED" },
    include: { issue: true },
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
}

export async function getHomepageArticlesByJournal(journalId: string, limit = 9) {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return db.article.findMany({
    where: { journalId, status: "PUBLISHED" },
    include: {
      issue: true,
      authorDetails: { orderBy: { displayOrder: "asc" } },
    },
    orderBy: [
      { isHomepageFeatured: "desc" },
      { homepageSortOrder: "asc" },
      { publishedAt: "desc" },
      { createdAt: "desc" },
    ],
    take: limit,
  });
}

export async function getLatestPublishedArticles(limit = 6) {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return db.article.findMany({
    where: { status: "PUBLISHED" },
    include: { journal: true },
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export async function getPublishedArticleIds() {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return db.article.findMany({ where: { status: "PUBLISHED" }, select: { id: true } });
}

export async function getArticleById(id: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return db.article.findUnique({
    where: { id, status: "PUBLISHED" },
    include: { journal: true, issue: true, correspondingAuthor: true },
  });
}


export async function getPublishedArticleCount() {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return db.article.count({ where: { status: "PUBLISHED" } });
}
