import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export async function getSiteContentMap() {
  "use cache";
  cacheLife("hours");
  cacheTag("site-content");
  const rows = await db.siteContent.findMany();
  return Object.fromEntries(rows.map((row) => [row.key, row.value ?? ""]));
}
