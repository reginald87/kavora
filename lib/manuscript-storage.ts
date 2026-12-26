import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";

const manuscriptDirectory = path.resolve(process.cwd(), ".private", "manuscripts");

export const MAX_MANUSCRIPT_SIZE_BYTES = 20 * 1024 * 1024;

export function getManuscriptFilePath(articleId: string) {
  if (!/^[a-zA-Z0-9_-]{1,64}$/.test(articleId)) {
    throw new Error("Invalid manuscript identifier.");
  }

  const filePath = path.resolve(manuscriptDirectory, `${articleId}.pdf`);
  if (!filePath.startsWith(`${manuscriptDirectory}${path.sep}`)) {
    throw new Error("Manuscript path is outside private storage.");
  }
  return filePath;
}

export async function storeManuscriptPdf(articleId: string, contents: Uint8Array) {
  await mkdir(manuscriptDirectory, { recursive: true, mode: 0o700 });
  await writeFile(getManuscriptFilePath(articleId), contents, { flag: "wx", mode: 0o600 });
}

export async function removeManuscriptPdf(articleId: string) {
  await unlink(getManuscriptFilePath(articleId));
}
