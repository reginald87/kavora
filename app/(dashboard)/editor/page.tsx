import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getSession } from "@/lib/auth";

async function EditorDashboardContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role === "EDITOR" || session.role === "ADMIN" || session.role === "SUPER_ADMIN") redirect("/cms");
  if (session.role === "REVIEWER") redirect("/reviewer");
  redirect("/author");
  return null;
}

export default function EditorDashboardPage() {
  return (
    <Suspense fallback={<div className="container-page py-12"><div className="h-8 w-64 animate-pulse rounded bg-[var(--color-surface-subtle)]" /></div>}>
      <EditorDashboardContent />
    </Suspense>
  );
}

