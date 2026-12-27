import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getJournalBySlug } from "@/lib/queries/journals";
import { getSiteContentMap } from "@/lib/queries/site-content";

function roleLabel(role: string) {
  return role.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function roleId(role: string) {
  return role.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

async function EditorialBoardContent({ params }: { params: Promise<{ journalSlug: string }> }) {
  const { journalSlug } = await params;
  const [journal, c] = await Promise.all([getJournalBySlug(journalSlug), getSiteContentMap()]);
  if (!journal) notFound();

  const editorInChief = journal.editorialBoard.find((member) => member.role === "EDITOR_IN_CHIEF");
  const editorName = journal.editor?.name ?? editorInChief?.name;
  const boardMembers = journal.editorialBoard.filter(
    (member) => member.userId !== journal.editorId && member.id !== editorInChief?.id,
  );
  const roleGroups = Array.from(
    boardMembers.reduce((groups, member) => {
      const members = groups.get(member.role) ?? [];
      members.push(member);
      groups.set(member.role, members);
      return groups;
    }, new Map<string, typeof boardMembers>()),
    ([role, members]) => ({ role, members }),
  );
  const publicMemberCount = boardMembers.length + (editorName ? 1 : 0);

  return (
    <div className="container-page space-y-9 py-10 md:py-12">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{c.journalEditorialLeadership}</h2>
        <p className="text-sm font-medium text-[var(--color-on-surface-muted)]">
          {publicMemberCount} {publicMemberCount === 1 ? c.journalEditorialPublicProfile : c.journalEditorialPublicProfiles}
        </p>
      </div>

      {roleGroups.length > 1 && (
        <nav aria-label={c.journalEditorialRoles} className="flex flex-wrap gap-2 border-y border-[var(--color-outline-variant)] py-4">
          {roleGroups.map(({ role }) => (
            <a
              key={role}
              href={`#${roleId(role)}`}
              className="rounded-full border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-2 text-sm font-medium text-[var(--color-on-surface)] hover:border-[var(--journal-accent)] hover:text-[var(--color-primary)]"
            >
              {roleLabel(role)}
            </a>
          ))}
        </nav>
      )}

      {editorName && (
        <section aria-labelledby="editor-in-chief-heading">
          <h2 id="editor-in-chief-heading" className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{c.journalHomeEditorInChief}</h2>
          <article className="mt-4 max-w-2xl rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-6">
            <h3 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{editorName}</h3>
            {editorInChief?.institution && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{editorInChief.institution}</p>}
            {editorInChief?.biography && <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{editorInChief.biography}</p>}
          </article>
        </section>
      )}

      {roleGroups.map(({ role, members }) => (
        <section key={role} id={roleId(role)} className="scroll-mt-24">
          <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{roleLabel(role)}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {members.map((member) => (
              <article key={member.id} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
                <h3 className="font-serif text-lg font-semibold text-[var(--color-primary)]">{member.name}</h3>
                {member.institution && <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{member.institution}</p>}
                {member.biography && <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-[var(--color-on-surface-muted)]">{member.biography}</p>}
                {member.orcid && <p className="mt-3 font-mono text-xs text-[var(--color-on-surface-muted)]">ORCID: {member.orcid}</p>}
              </article>
            ))}
          </div>
        </section>
      ))}

      {publicMemberCount === 0 && (
        <section className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8 text-center">
          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{c.journalEditorialNotPublishedTitle}</h2>
          <p className="mx-auto mt-2 max-w-xl text-sm leading-6 text-[var(--color-on-surface-muted)]">
            {c.journalEditorialNotPublishedBody}
          </p>
        </section>
      )}
    </div>
  );
}

export default function EditorialBoardPage({ params }: { params: Promise<{ journalSlug: string }> }) {
  return (
    <Suspense fallback={<div className="container-page py-12" aria-hidden="true"><div className="h-40 animate-pulse rounded bg-[var(--color-surface-subtle)]" /></div>}>
      <EditorialBoardContent params={params} />
    </Suspense>
  );
}
