"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import {
  createJournalBoardMemberAction,
  removeJournalBoardMemberAction,
  updateJournalBoardMemberAction,
  type EditorialActionState,
} from "@/app/actions/editorial";

type BoardMember = {
  id: string;
  userId: string | null;
  name: string;
  email: string | null;
  role: string;
  institution: string | null;
  orcid: string | null;
  biography: string | null;
  isPublic: boolean;
  isActive: boolean;
};

type BoardAccount = {
  id: string;
  name: string;
  email: string;
  role: string;
};

const roles = [
  "MANAGING_EDITOR",
  "ASSOCIATE_EDITOR",
  "EDITORIAL_BOARD",
  "ADVISORY_BOARD",
  "GUEST_EDITOR",
  "REVIEWER",
] as const;

function roleLabel(role: string) {
  return role.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function BoardMemberForm({
  journalId,
  accounts,
  member,
}: {
  journalId: string;
  accounts: BoardAccount[];
  member?: BoardMember;
}) {
  const [role, setRole] = useState(member?.role ?? "EDITORIAL_BOARD");
  const [isPublic, setIsPublic] = useState(member?.isPublic ?? true);
  const [name, setName] = useState(member?.name ?? "");
  const [email, setEmail] = useState(member?.email ?? "");
  const [userId, setUserId] = useState(member?.userId ?? "");
  const action = member
    ? updateJournalBoardMemberAction.bind(null, member.id)
    : createJournalBoardMemberAction.bind(null, journalId);
  const [state, formAction, pending] = useActionState<EditorialActionState, FormData>(action, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="grid gap-3 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] p-4 sm:grid-cols-2">
      <label className="text-sm font-semibold">
        Full name
        <input name="name" required minLength={2} maxLength={160} value={name} onChange={(event) => setName(event.target.value)} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
      </label>
      <label className="text-sm font-semibold">
        Board role
        <select name="role" value={role} onChange={(event) => {
          setRole(event.target.value);
          if (event.target.value === "REVIEWER") setIsPublic(false);
        }} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 font-normal">
          {roles.map((item) => <option key={item} value={item}>{roleLabel(item)}</option>)}
        </select>
      </label>
      <label className="text-sm font-semibold">
        Email (private)
        <input name="email" type="email" maxLength={254} value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
      </label>
      <label className="text-sm font-semibold">
        Institution
        <input name="institution" maxLength={200} defaultValue={member?.institution ?? ""} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
      </label>
      <label className="text-sm font-semibold">
        ORCID iD
        <input name="orcid" maxLength={40} placeholder="0000-0000-0000-0000" defaultValue={member?.orcid ?? ""} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
      </label>
      <label className="text-sm font-semibold">
        Linked account (optional)
        <select name="userId" value={userId} onChange={(event) => {
          const selectedAccountId = event.target.value;
          setUserId(selectedAccountId);
          const account = accounts.find((candidate) => candidate.id === selectedAccountId);
          if (account) {
            setName(account.name);
            setEmail(account.email);
          }
        }} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 font-normal">
          <option value="">External / staff-managed</option>
          {accounts.map((account) => (
            <option key={account.id} value={account.id}>{account.name} · {account.role.replaceAll("_", " ")}</option>
          ))}
        </select>
      </label>
      <label className="text-sm font-semibold sm:col-span-2">
        Biography
        <textarea name="biography" rows={3} maxLength={4000} defaultValue={member?.biography ?? ""} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" />
      </label>
      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm sm:col-span-2">
        <label className="inline-flex items-center gap-2">
          <input name="isPublic" type="checkbox" checked={isPublic} onChange={(event) => setIsPublic(event.target.checked)} className="h-4 w-4 accent-[var(--color-primary)]" />
          Display on public journal page
        </label>
        {member && (
          <label className="inline-flex items-center gap-2">
            <input name="isActive" type="checkbox" defaultChecked={member.isActive} className="h-4 w-4 accent-[var(--color-primary)]" />
            Active member
          </label>
        )}
      </div>
      {role === "REVIEWER" && (
        <p className="text-xs text-[var(--color-on-surface-muted)] sm:col-span-2">
          Reviewer profiles are private by default. Link a Reviewer account to enable portal access; leave it unlinked for staff-managed reviews.
        </p>
      )}
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm sm:col-span-2 ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <div className="flex justify-end sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
          {pending ? "Saving..." : member ? "Save member" : "Add member"}
        </button>
      </div>
    </form>
  );
}

function RemoveMemberForm({ member }: { member: BoardMember }) {
  const action = removeJournalBoardMemberAction.bind(null, member.id);
  const [state, formAction, pending] = useActionState<EditorialActionState, FormData>(action, {
    ok: false,
    message: "",
  });
  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-center justify-between gap-3">
      {state.message && <p role={state.ok ? "status" : "alert"} className={`text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] border border-[var(--color-error)] px-3 py-2 text-xs font-semibold text-[var(--color-error)] disabled:opacity-60">
        {pending ? "Removing..." : member.isActive ? "Remove / archive" : "Remove"}
      </button>
    </form>
  );
}

export function JournalEditorialBoardManager({
  journalId,
  members,
  accounts,
}: {
  journalId: string;
  members: BoardMember[];
  accounts: BoardAccount[];
}) {
  return (
    <section className="mt-8 space-y-5 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)] md:p-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">Editorial board &amp; reviewer pool</h2>
        <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Add public editorial profiles, maintain a private reviewer pool, and link reviewer accounts for self-service review reports.</p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-button)] bg-[var(--color-surface-subtle)] p-3 text-sm">
        <p>Create Reviewer-role accounts in User Management before linking reviewers to the portal.</p>
        <Link href="/cms/users" className="shrink-0 font-semibold text-[var(--color-primary)] hover:underline">Manage accounts</Link>
      </div>
      <BoardMemberForm journalId={journalId} accounts={accounts} />
      <div className="space-y-4">
        {members.map((member) => (
          <article key={member.id} className={`rounded-[var(--radius-card)] border p-4 ${member.isActive ? "border-[var(--color-outline-variant)]" : "border-dashed border-[var(--color-outline-variant)] opacity-75"}`}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-semibold">{member.name}</h3>
                <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">
                  {roleLabel(member.role)}{member.institution ? ` · ${member.institution}` : ""}
                  {member.userId ? " · Portal account linked" : member.role === "REVIEWER" ? " · Staff-managed reviewer" : ""}
                </p>
              </div>
              <span className={`rounded-sm px-2 py-1 text-xs font-semibold ${member.isActive ? "bg-[var(--color-success-container)] text-[var(--color-on-success-container)]" : "bg-[var(--color-surface-subtle)] text-[var(--color-on-surface-muted)]"}`}>
                {member.isActive ? "Active" : "Archived"}
              </span>
            </div>
            <BoardMemberForm journalId={journalId} accounts={accounts} member={member} />
            <RemoveMemberForm member={member} />
          </article>
        ))}
        {members.length === 0 && <p className="rounded-[var(--radius-card)] border border-dashed border-[var(--color-outline-variant)] px-4 py-8 text-center text-sm text-[var(--color-on-surface-muted)]">No board members or reviewers have been added for this journal.</p>}
      </div>
      <p className="text-xs text-[var(--color-on-surface-muted)]">Reviewer invitations are emailed through the configured SMTP server. External reviewers can reply by email; staff record their response here. Removing a member with review history archives the profile instead of deleting it.</p>
    </section>
  );
}
