"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function CmsAccessRedirect({
  href,
  message,
  continueLabel = "Continue",
}: {
  href: string;
  message: string;
  continueLabel?: string;
}) {
  const router = useRouter();

  useEffect(() => {
    router.replace(href);
  }, [href, router]);

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[var(--color-surface)] p-6 text-center text-[var(--color-on-surface)]">
      <p role="status">{message}</p>
      <Link href={href} className="text-sm font-semibold text-[var(--color-primary)] underline">
        {continueLabel}
      </Link>
    </main>
  );
}
