"use client";

import { useActionState, useMemo, useState } from "react";
import {
  Download,
  Plus,
  Search,
  ShieldCheck,
  UserRound,
  UserRoundSearch,
  Users,
  UserCog,
} from "lucide-react";
import {
  createCmsUserAction,
  deleteCmsUserAction,
  resetCmsUserPasswordAction,
  updateCmsUserAction,
  type UserActionState,
} from "@/app/actions/cms";
import { CmsSidebar } from "@/components/cms/cms-sidebar";

const roles = ["AUTHOR", "REVIEWER", "EDITOR", "ADMIN", "SUPER_ADMIN"] as const;

type CmsUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  journalCodes: string[];
  articlesCount: number;
  createdAt: string;
  hasPassword: boolean;
};

function roleLabel(role: string) {
  return role.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function CreateAccountDialog({
  isSuperAdmin,
  onClose,
}: {
  isSuperAdmin: boolean;
  onClose: () => void;
}) {
  const [state, formAction, pending] = useActionState<UserActionState, FormData>(createCmsUserAction, {
    ok: false,
    message: "",
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section aria-labelledby="create-account-title" aria-modal="true" className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-[var(--radius-card)] bg-[var(--color-surface-card)] p-6 shadow-xl" role="dialog">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="create-account-title" className="font-serif text-2xl font-bold text-[var(--color-primary)]">Create Account</h2>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Set up a Kavora account and choose its access role.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded px-2 py-1 text-sm text-[var(--color-on-surface-muted)] hover:bg-[var(--color-surface-subtle)]">Close</button>
        </div>
        <form action={formAction} className="space-y-4">
          <label className="block text-sm font-semibold">
            Full name
            <input name="name" required minLength={2} maxLength={160} autoComplete="name" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Email
            <input name="email" required type="email" maxLength={254} autoComplete="email" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Role
            <select name="role" defaultValue="AUTHOR" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 font-normal">
              <option value="AUTHOR">Author</option>
              <option value="REVIEWER">Reviewer</option>
              <option value="EDITOR">Editor</option>
              {isSuperAdmin && <option value="ADMIN">Administrator</option>}
              {isSuperAdmin && <option value="SUPER_ADMIN">Super administrator</option>}
            </select>
          </label>
          <label className="block text-sm font-semibold">
            Initial password
            <input name="password" required type="password" minLength={12} maxLength={128} autoComplete="new-password" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Confirm password
            <input name="confirmPassword" required type="password" minLength={12} maxLength={128} autoComplete="new-password" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" onClick={onClose} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold">Cancel</button>
            <button type="submit" disabled={pending} className="rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] disabled:opacity-60">
              {pending ? "Creating..." : "Create account"}
            </button>
          </div>
        </form>
        <p className="mt-4 text-xs text-[var(--color-on-surface-muted)]">This creates an account directly; account invitation emails and password recovery are not configured. Share the initial password only through an approved secure channel.</p>
      </section>
    </div>
  );
}

function ManageAccountDialog({
  user,
  currentUserId,
  isSuperAdmin,
  onClose,
}: {
  user: CmsUser;
  currentUserId: string;
  isSuperAdmin: boolean;
  onClose: () => void;
}) {
  const updateAction = updateCmsUserAction.bind(null, user.id);
  const resetPasswordAction = resetCmsUserPasswordAction.bind(null, user.id);
  const deleteAction = deleteCmsUserAction.bind(null, user.id);
  const [profileState, profileFormAction, profilePending] = useActionState<UserActionState, FormData>(updateAction, {
    ok: false,
    message: "",
  });
  const [passwordState, passwordFormAction, passwordPending] = useActionState<UserActionState, FormData>(resetPasswordAction, {
    ok: false,
    message: "",
  });
  const [deleteState, deleteFormAction, deletePending] = useActionState<UserActionState, FormData>(deleteAction, {
    ok: false,
    message: "",
  });
  const isOwnAccount = user.id === currentUserId;
  const canEditRole = !isOwnAccount && (
    isSuperAdmin || user.role === "AUTHOR" || user.role === "REVIEWER" || user.role === "EDITOR"
  );
  const canDelete = !isOwnAccount && (
    isSuperAdmin || user.role === "AUTHOR" || user.role === "REVIEWER" || user.role === "EDITOR"
  );
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section aria-labelledby="manage-account-title" aria-modal="true" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-card)] bg-[var(--color-surface-card)] p-6 shadow-xl" role="dialog">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <h2 id="manage-account-title" className="font-serif text-2xl font-bold text-[var(--color-primary)]">Manage Account</h2>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{user.email}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded px-2 py-1 text-sm text-[var(--color-on-surface-muted)] hover:bg-[var(--color-surface-subtle)]">Close</button>
        </div>

        <form action={profileFormAction} className="space-y-4">
          <h3 className="font-semibold text-[var(--color-primary)]">Profile and role</h3>
          <label className="block text-sm font-semibold">
            Full name
            <input name="name" required minLength={2} maxLength={160} defaultValue={user.name} autoComplete="name" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Email
            <input name="email" required type="email" maxLength={254} defaultValue={user.email} autoComplete="email" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Role
            {canEditRole ? (
              <select name="role" defaultValue={user.role} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 font-normal">
                {roles
                  .filter((role) => isSuperAdmin || role === "AUTHOR" || role === "REVIEWER" || role === "EDITOR")
                  .map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
              </select>
            ) : (
              <>
                <input type="hidden" name="role" value={user.role} />
                <span className="mt-1 block rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] px-3 py-2 font-normal">{roleLabel(user.role)}</span>
              </>
            )}
          </label>
          {profileState.message && <p role={profileState.ok ? "status" : "alert"} className={`text-sm ${profileState.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{profileState.message}</p>}
          <div className="flex justify-end">
            <button type="submit" disabled={profilePending} className="rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] disabled:opacity-60">
              {profilePending ? "Saving..." : "Save account"}
            </button>
          </div>
        </form>

        <form action={passwordFormAction} className="mt-7 space-y-4 border-t border-[var(--color-outline-variant)] pt-6">
          <div>
            <h3 className="font-semibold text-[var(--color-primary)]">Reset password</h3>
            <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">This immediately invalidates existing sessions for this account.</p>
          </div>
          <label className="block text-sm font-semibold">
            New password
            <input name="password" required type="password" minLength={12} maxLength={128} autoComplete="new-password" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          <label className="block text-sm font-semibold">
            Confirm new password
            <input name="confirmPassword" required type="password" minLength={12} maxLength={128} autoComplete="new-password" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
          </label>
          {passwordState.message && <p role={passwordState.ok ? "status" : "alert"} className={`text-sm ${passwordState.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{passwordState.message}</p>}
          <div className="flex justify-end">
            <button type="submit" disabled={passwordPending} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] disabled:opacity-60">
              {passwordPending ? "Resetting..." : "Reset password"}
            </button>
          </div>
        </form>

        {canDelete && (
          <form action={deleteFormAction} className="mt-7 border-t border-[var(--color-outline-variant)] pt-6">
            <h3 className="font-semibold text-[var(--color-error)]">Delete account</h3>
            <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">The account will be permanently removed. Manuscript and journal records will be preserved, with this user&apos;s assignments cleared.</p>
            {deleteState.message && <p role={deleteState.ok ? "status" : "alert"} className={`mt-3 text-sm ${deleteState.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{deleteState.message}</p>}
            <div className="mt-4 flex justify-end gap-3">
              {confirmDelete ? (
                <>
                  <button type="button" onClick={() => setConfirmDelete(false)} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold">Cancel</button>
                  <button type="submit" disabled={deletePending} className="rounded-[var(--radius-button)] bg-[var(--color-error)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{deletePending ? "Deleting..." : "Confirm delete"}</button>
                </>
              ) : (
                <button type="button" onClick={() => setConfirmDelete(true)} className="rounded-[var(--radius-button)] border border-[var(--color-error)] px-4 py-2 text-sm font-semibold text-[var(--color-error)]">Delete account</button>
              )}
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function downloadDirectory(users: CmsUser[]) {
  const json = JSON.stringify(users.map((user) => ({
    name: user.name,
    email: user.email,
    role: user.role,
    journalScope: user.journalCodes,
    submissions: user.articlesCount,
    accountCreated: user.createdAt,
    passwordSet: user.hasPassword,
  })), null, 2);
  const url = URL.createObjectURL(new Blob([json], { type: "application/json;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "kavora-user-directory.json";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export function CmsUsersDirectory({
  users,
  user,
  counts,
  sidebarLabels,
}: {
  users: CmsUser[];
  user: { id: string; name: string; role: string };
  counts: { accounts: number; authors: number; reviewers: number; editorial: number; administrators: number };
  sidebarLabels?: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [manageUserId, setManageUserId] = useState<string | null>(null);
  const isSuperAdmin = user.role === "SUPER_ADMIN";
  const managedUser = users.find((candidate) => candidate.id === manageUserId);
  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return users.filter((candidate) => {
      const matchesRole = roleFilter === "ALL" || candidate.role === roleFilter;
      const searchText = `${candidate.name} ${candidate.email} ${candidate.role} ${candidate.journalCodes.join(" ")}`.toLowerCase();
      return matchesRole && (!normalizedQuery || searchText.includes(normalizedQuery));
    });
  }, [query, roleFilter, users]);

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)] lg:flex">
      <CmsSidebar user={user} active="users" labels={sidebarLabels} />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-4 md:px-6">
          <div className="flex min-w-[240px] flex-1 flex-wrap items-center gap-3">
            <label className="relative min-w-[200px] flex-1">
              <span className="sr-only">Search users</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-on-surface-muted)]" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users by name, email, or journal..." className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-10 pr-3 text-sm" />
            </label>
            <label>
              <span className="sr-only">Filter users by role</span>
              <select value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)} className="h-10 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 text-sm">
                <option value="ALL">All roles</option>
                {roles.map((role) => <option key={role} value={role}>{roleLabel(role)}</option>)}
              </select>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => downloadDirectory(filteredUsers)} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 text-sm font-semibold">
              <Download className="h-4 w-4" /> Export Directory
            </button>
            <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-accent)] px-3 text-sm font-semibold text-[var(--color-on-accent)]">
              <Plus className="h-4 w-4" /> Create Account
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6 lg:p-8">
          <section className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">Users, Editorial Boards &amp; Role Access</h1>
              <p className="mt-1 max-w-3xl text-sm text-[var(--color-on-surface-muted)]">Manage Kavora accounts, editorial assignments, and administrative access.</p>
            </div>
            <span className="rounded-sm bg-[var(--color-primary-container)] px-3 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">Role-managed accounts</span>
          </section>

          <section aria-label="Account role summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
            {[
              { label: "Total Accounts", value: counts.accounts, icon: Users },
              { label: "Authors", value: counts.authors, icon: UserRound },
              { label: "Reviewers", value: counts.reviewers, icon: UserRoundSearch },
              { label: "Editorial Staff", value: counts.editorial, icon: UserCog },
              { label: "Administrators", value: counts.administrators, icon: ShieldCheck },
            ].map((item) => (
              <article key={item.label} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between text-xs font-semibold uppercase text-[var(--color-on-surface-muted)]">
                  {item.label}<item.icon className="h-5 w-5 text-[var(--color-primary)]" />
                </div>
                <div className="mt-3 font-serif text-3xl font-bold text-[var(--color-primary)]">{item.value}</div>
              </article>
            ))}
          </section>

          <section className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] px-5 py-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Account Directory</h2>
              <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">Showing {filteredUsers.length} of {users.length}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] text-xs uppercase text-[var(--color-on-surface-muted)]">
                    <th className="px-5 py-3">Name &amp; Email</th>
                    <th className="px-5 py-3">Role &amp; Journal Scope</th>
                    <th className="px-5 py-3">Account</th>
                    <th className="px-5 py-3">Submissions</th>
                    <th className="px-5 py-3 text-right">Manage Account</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-outline-variant)]">
                  {filteredUsers.map((candidate) => (
                    <tr key={candidate.id} className="text-sm hover:bg-[var(--color-surface)]">
                      <td className="px-5 py-4">
                        <div className="font-semibold">{candidate.name}</div>
                        <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{candidate.email}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className="inline-flex rounded-sm bg-[var(--color-primary-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-primary-container)]">{roleLabel(candidate.role)}</span>
                        <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{candidate.journalCodes.length ? candidate.journalCodes.join(" · ") : "No journal assignment"}</div>
                      </td>
                      <td className="px-5 py-4">
                        <span className={`inline-flex rounded-sm px-2 py-1 text-xs font-semibold ${candidate.hasPassword ? "bg-[var(--color-success-container)] text-[var(--color-on-success-container)]" : "bg-[var(--color-warning-container)] text-[var(--color-on-warning-container)]"}`}>
                          {candidate.hasPassword ? "Credentials set" : "Password not set"}
                        </span>
                        <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Created {candidate.createdAt}</div>
                      </td>
                      <td className="px-5 py-4 font-mono text-sm">{candidate.articlesCount}</td>
                      <td className="px-5 py-4 text-right">
                        {isSuperAdmin || candidate.id === user.id || candidate.role === "AUTHOR" || candidate.role === "REVIEWER" || candidate.role === "EDITOR" ? (
                          <button type="button" onClick={() => setManageUserId(candidate.id)} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]">
                            Manage
                          </button>
                        ) : (
                          <span className="text-xs text-[var(--color-on-surface-muted)]">Super admin only</span>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredUsers.length === 0 && <tr><td colSpan={5} className="px-5 py-10 text-center text-sm text-[var(--color-on-surface-muted)]">No users match the current filters.</td></tr>}
                </tbody>
              </table>
            </div>
          </section>
          <p className="text-xs text-[var(--color-on-surface-muted)]">Accounts are provisioned directly; account invitation emails and password recovery are not configured. Reviewer assignment emails use the configured SMTP server. Reviewers need an account to accept assignments and submit reports through the reviewer portal.</p>
        </main>
      </div>
      {isCreateOpen && <CreateAccountDialog isSuperAdmin={isSuperAdmin} onClose={() => setCreateOpen(false)} />}
      {managedUser && (
        <ManageAccountDialog
          user={managedUser}
          currentUserId={user.id}
          isSuperAdmin={isSuperAdmin}
          onClose={() => setManageUserId(null)}
        />
      )}
    </div>
  );
}
