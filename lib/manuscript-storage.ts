import { mkdir, readdir, rm, writeFile } from "node:fs/promises";
import path from "node:path";

const manuscriptDirectory = path.resolve(process.cwd(), ".private", "manuscripts");

export const MAX_MANUSCRIPT_SIZE_BYTES = 20 * 1024 * 1024;

export const ALLOWED_MANUSCRIPT_EXTENSIONS = [".pdf", ".doc", ".docx"] as const;

export type ManuscriptExtension = (typeof ALLOWED_MANUSCRIPT_EXTENSIONS)[number];

export function getManuscriptExtension(fileName: string): ManuscriptExtension | null {
  const ext = path.extname(fileName).toLowerCase();
  return (ALLOWED_MANUSCRIPT_EXTENSIONS as readonly string[]).includes(ext) ? (ext as ManuscriptExtension) : null;
}

export function contentTypeForManuscript(fileName: string) {
  const ext = getManuscriptExtension(fileName);
  if (ext === ".pdf") return "application/pdf";
  if (ext === ".docx") return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
  if (ext === ".doc") return "application/msword";
  return "application/octet-stream";
}

export function isSupportedManuscriptFileName(fileName: string) {
  return getManuscriptExtension(fileName) !== null;
}

function assertArticleId(articleId: string) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(articleId)) {
    throw new Error("Invalid manuscript identifier.");
  }
}

function resolveSafe(fileName: string) {
  const filePath = path.resolve(manuscriptDirectory, fileName);
  if (!filePath.startsWith(`${manuscriptDirectory}${path.sep}`)) {
    throw new Error("Manuscript path is outside private storage.");
  }
  return filePath;
}

export function getManuscriptFilePath(articleId: string, fileName = "manuscript.pdf") {
  assertArticleId(articleId);
  const ext = getManuscriptExtension(fileName) ?? ".pdf";
  return resolveSafe(`${articleId}${ext}`);
}

export async function findStoredManuscriptFile(articleId: string) {
  assertArticleId(articleId);
  await mkdir(manuscriptDirectory, { recursive: true, mode: 0o700 });
  const files = await readdir(manuscriptDirectory);
  const match = files.find((file) => file.startsWith(`${articleId}.`) && getManuscriptExtension(file));
  if (!match) return null;
  return { fileName: match, filePath: resolveSafe(match), extension: getManuscriptExtension(match)! };
}

export async function storeManuscriptFile(articleId: string, originalName: string, contents: Uint8Array) {
  assertArticleId(articleId);
  const ext = getManuscriptExtension(originalName);
  if (!ext) throw new Error("Unsupported manuscript file type.");
  await mkdir(manuscriptDirectory, { recursive: true, mode: 0o700 });
  const existing = await readdir(manuscriptDirectory);
  await Promise.all(existing.filter((file) => file.startsWith(`${articleId}.`)).map((file) => rm(resolveSafe(file), { force: true })));
  const filePath = resolveSafe(`${articleId}${ext}`);
  await writeFile(filePath, contents, { mode: 0o600 });
  return { filePath, extension: ext };
}

export async function removeManuscriptFile(articleId: string) {
  assertArticleId(articleId);
  const existing = await findStoredManuscriptFile(articleId);
  if (existing) await rm(existing.filePath, { force: true });
}
