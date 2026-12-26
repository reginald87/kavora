import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export type PublishedIssueArticle = {
  id: string;
  title: string;
  abstract: string;
  articleType: string;
  authors: string;
  doi: string | null;
  pages: string | null;
  publishedAt: Date | null;
};

export type PublishedIssueWithArticles = {
  id: string;
  volume: number;
  number: number;
  year: number;
  title: string | null;
  publishedAt: Date | null;
  articles: PublishedIssueArticle[];
};

const publishedArticleSelect = {
  id: true,
  title: true,
  abstract: true,
  articleType: true,
  authors: true,
  doi: true,
  pages: true,
  publishedAt: true,
} as const;

export async function getCurrentIssue(journalId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("issues");
  return db.issue.findFirst({
    where: { journalId, status: "PUBLISHED" },
    orderBy: [{ year: "desc" }, { volume: "desc" }, { number: "desc" }],
    include: { articles: { where: { status: "PUBLISHED" }, orderBy: { title: "asc" } } },
  });
}

export async function getPublishedIssuesByJournal(journalId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("issues", "articles");
  const [issues, articlesInPress] = await Promise.all([
    db.issue.findMany({
      where: { journalId, status: "PUBLISHED" },
      orderBy: [{ year: "desc" }, { volume: "desc" }, { number: "desc" }],
      select: {
        id: true,
        volume: true,
        number: true,
        year: true,
        title: true,
        publishedAt: true,
        articles: {
          where: { status: "PUBLISHED" },
          orderBy: [{ publishedAt: "desc" }, { title: "asc" }],
          select: publishedArticleSelect,
        },
      },
    }),
    db.article.findMany({
      where: { journalId, status: "PUBLISHED", issueId: null },
      orderBy: [{ publishedAt: "desc" }, { title: "asc" }],
      select: publishedArticleSelect,
    }),
  ]);

  return { issues, articlesInPress };
}

export async function getIssuesByJournal(journalId: string) {
  "use cache";
  cacheLife("hours");
  cacheTag("issues");
  return db.issue.findMany({
    where: { journalId, status: "PUBLISHED" },
    orderBy: [{ year: "desc" }, { volume: "desc" }, { number: "desc" }],
    include: { _count: { select: { articles: true } } },
  });
}
