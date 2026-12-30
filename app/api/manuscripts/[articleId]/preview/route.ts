import { readFile } from "node:fs/promises";
import mammoth from "mammoth";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { findStoredManuscriptFile } from "@/lib/manuscript-storage";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ articleId: string }> },
) {
  const { articleId } = await params;
  const article = await db.article.findUnique({
    where: { id: articleId },
    select: { id: true, status: true, pdfUrl: true, pdfFileName: true, correspondingAuthorId: true },
  });
  if (!article) return new Response("Not found", { status: 404 });

  const session = await getSession();
  const isStaff = session !== null && ["EDITOR", "ADMIN", "SUPER_ADMIN"].includes(session.role);
  const isAuthor = session !== null && article.correspondingAuthorId === session.id;
  const reviewerAssignment = session?.role === "REVIEWER"
    ? await db.reviewerAssignment.findFirst({
        where: { articleId: article.id, reviewerUserId: session.id, status: { in: ["INVITED", "ACCEPTED", "COMPLETED"] } },
        select: { id: true },
      })
    : null;
  if (article.status !== "PUBLISHED" && !isStaff && !isAuthor && !reviewerAssignment) {
    return new Response("Not found", { status: 404 });
  }

  const stored = await findStoredManuscriptFile(article.id);
  if (!stored) return new Response("Not found", { status: 404 });

  if (stored.extension === ".pdf") {
    return Response.json({ kind: "pdf", url: `/api/manuscripts/${article.id}/file?inline=1` });
  }
  if (stored.extension === ".docx") {
    const buffer = await readFile(stored.filePath);
    const result = await mammoth.convertToHtml({ buffer });
    return Response.json({ kind: "html", html: result.value, messages: result.messages.map((m) => m.message) });
  }
  return Response.json({ kind: "unsupported", message: "Preview is available for PDF and DOCX files. Download to view this file." });
}
