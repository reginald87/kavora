import { Suspense } from "react";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { CmsUsersDirectory } from "@/components/cms/users-directory";
import { CmsAccessRedirect } from "@/components/cms/access-redirect";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { cmsSidebarLabels } from "@/lib/cms/labels";

async function UsersContent() {
  const session = await getSession();
  if (!session) {
    return <CmsAccessRedirect href="/login" message="Your session has expired. Redirecting to sign in..." />;
  }
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") {
    return <CmsAccessRedirect href="/cms" message="You do not have access to this page. Redirecting..." />;
  }

  const [users, roleCounts, c] = await Promise.all([
    db.user.findMany({
      orderBy: [{ createdAt: "desc" }, { name: "asc" }],
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        passwordHash: true,
        createdAt: true,
        editorJournals: { select: { code: true } },
        journalBoardMemberships: { select: { journal: { select: { code: true } } } },
        _count: { select: { articles: true } },
      },
    }),
    db.user.groupBy({ by: ["role"], _count: { _all: true } }),
    getSiteContentMap(),
  ]);
  const countFor = (role: string) => roleCounts.find((item) => item.role === role)?._count._all ?? 0;

  return (
    <CmsUsersDirectory
      user={{ id: session.id, name: session.name, role: session.role }}
      users={users.map((account) => ({
        id: account.id,
        name: account.name,
        email: account.email,
        role: account.role,
        journalCodes: [...new Set([
          ...account.editorJournals.map((journal) => journal.code),
          ...account.journalBoardMemberships.map((member) => member.journal.code),
        ])].sort(),
        articlesCount: account._count.articles,
        createdAt: account.createdAt.toISOString().slice(0, 10),
        hasPassword: Boolean(account.passwordHash),
      }))}
      counts={{
        accounts: users.length,
        authors: countFor("AUTHOR"),
        reviewers: countFor("REVIEWER"),
        editorial: countFor("EDITOR"),
        administrators: countFor("ADMIN") + countFor("SUPER_ADMIN"),
      }}
      sidebarLabels={cmsSidebarLabels(c)}
    />
  );
}

export default function CmsUsersPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--color-surface)]" aria-label="Loading users" />}>
      <UsersContent />
    </Suspense>
  );
}
