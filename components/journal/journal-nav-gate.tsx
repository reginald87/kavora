"use client";

import { usePathname } from "next/navigation";
import { JournalSectionHeader } from "@/components/journal/journal-section-header";

export function JournalNavGate({
  journal,
}: {
  journal: { slug: string; code: string; name: string; description: string | null; issn: string | null; accessModel: string | null };
}) {
  const pathname = usePathname();
  if (pathname === `/${journal.slug}`) return null;
  return <JournalSectionHeader journal={journal} />;
}
