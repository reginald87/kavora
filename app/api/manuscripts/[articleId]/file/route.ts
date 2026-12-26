import { readFile } from "node:fs/promises";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getManuscriptFilePath } from "@/lib/manuscript-storage";

function isFileMissing(error: unknown) {
  return error instanceof Error && "code" in error && error.code === "ENOENT";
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
      correspondingAuthorId: true,
    },
  });
  if (!article || article.pdfUrl !== `/api/manuscripts/${article.id}/file`) {
    return new Response("Not found", { status: 404 });
  }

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

  let contents: Buffer;
  try {
    contents = await readFile(getManuscriptFilePath(article.id));
  } catch (error) {
    if (isFileMissing(error)) return new Response("Not found", { status: 404 });
    throw error;
  }

  const inline = new URL(request.url).searchParams.get("inline") === "1";
  return new Response(new Uint8Array(contents), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(contents.byteLength),
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="manuscript.pdf"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
