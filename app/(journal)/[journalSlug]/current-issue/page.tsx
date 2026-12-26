import { redirect } from "next/navigation";

export default async function CurrentIssuePage({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  redirect(`/${journalSlug}/archives#current-issue`);
}
