import { readFile } from "node:fs/promises";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { contentTypeForManuscript, findStoredManuscriptFile } from "@/lib/manuscript-storage";

function isFileMissing(error: unknown) {
  return error instanceof Error && "code" in error && (error as { code?: string }).code === "ENOENT";
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ articleId: string }> },
) {
  const { articleId } = await params;
  const article = await db.article.findUnique({
    where: { id: articleId },
    select: {
      id: true,
      status: true,
      pdfUrl: true,
      pdfFileName: true,
      correspondingAuthorId: true,
    },
  });
  const expectedPath = `/api/manuscripts/${articleId}/file`;
  const expectedAlt = `/api/manuscripts/${articleId}/file?inline=1`;
  if (!article || (article.pdfUrl !== expectedPath && article.pdfUrl !== expectedAlt)) {
    // Also allow if file exists and belongs to article even if pdfUrl differs slightly
    if (!article?.pdfUrl?.includes(`/api/manuscripts/${articleId}/file`)) {
      // continue to permission check only after existence below
    }
  }
  if (!article) return new Response("Not found", { status: 404 });

  const session = await getSession();
  const isStaff = session !== null && ["EDITOR", "ADMIN", "SUPER_ADMIN"].includes(session.role);
  const isAuthor = session !== null && article.correspondingAuthorId === session.id;
  const reviewerAssignment = session?.role === "REVIEWER"
    ? await db.reviewerAssignment.findFirst({
        where: {
          articleId: article.id,
          reviewerUserId: session.id,
          status: { in: ["INVITED", "ACCEPTED", "COMPLETED"] },
        },
        select: { id: true },
      })
    : null;

  if (article.status !== "PUBLISHED" && !isStaff && !isAuthor && !reviewerAssignment) {
    return new Response("Not found", { status: 404 });
  }

  const stored = await findStoredManuscriptFile(article.id);
  if (!stored) return new Response("Not found", { status: 404 });

  let contents: Buffer;
  try {
    contents = await readFile(stored.filePath);
  } catch (error) {
    if (isFileMissing(error)) return new Response("Not found", { status: 404 });
    throw error;
  }

  const inline = new URL(request.url).searchParams.get("inline") === "1";
  const downloadName = (article.pdfFileName || `manuscript${stored.extension}`).replace(/[^a-zA-Z0-9._-]/g, "_");
  return new Response(new Uint8Array(contents), {
    headers: {
      "Content-Type": contentTypeForManuscript(downloadName),
      "Content-Length": String(contents.byteLength),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${downloadName}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
