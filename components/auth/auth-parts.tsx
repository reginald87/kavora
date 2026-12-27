"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, EyeOff } from "lucide-react";

export const roles = ["Reader", "Author", "Reviewer", "Editor"] as const;
export type Role = (typeof roles)[number];

const roleDestinations: Record<Role, string> = {
  Reader: "/",
  Author: "/for-authors",
  Reviewer: "/for-editors",
  Editor: "/editor",
};

export type AuthCopy = {
  signInTitle: string; signInIntro: string; email: string; password: string; forgotPassword: string; signIn: string; signingIn: string;
  registerTitle: string; registerIntro: string; fullName: string; orcid: string; passwordCreate: string; passwordCreatePlaceholder: string; confirmPassword: string; confirmPasswordPlaceholder: string;
  consentPrefix: string; terms: string; privacy: string; createAccount: string; haveAccount: string; needAccount: string; staff: string; openCms: string; orWithEmail: string;
  roleReader: string; roleAuthor: string; roleReviewer: string; roleEditor: string; continueOrcid: string; continueGoogle: string;
};

export const defaultAuthCopy: AuthCopy = {
  signInTitle: "Sign In to Kavora",
  signInIntro: "Access manuscript submissions, peer reviews, and saved articles.",
  email: "Email",
  password: "Password",
  forgotPassword: "Forgot password?",
  signIn: "Sign In to Kavora",
  signingIn: "Signing in...",
  registerTitle: "Create a Kavora Account",
  registerIntro: "Register to submit manuscripts, review papers, and save articles.",
  fullName: "Full name *",
  orcid: "ORCID iD (optional)",
  passwordCreate: "Password *",
  passwordCreatePlaceholder: "At least 8 characters",
  confirmPassword: "Confirm Password *",
  confirmPasswordPlaceholder: "Re-enter your password",
  consentPrefix: "I agree to the Kavora ",
  terms: "Terms of Use",
  privacy: "Privacy Policy",
  createAccount: "Create Kavora Account",
  haveAccount: "Already have an account? Sign In",
  needAccount: "Need a Kavora account? Register here",
  staff: "Editorial & Ops Staff?",
  openCms: "Open Kavora CMS",
  orWithEmail: "or with email",
  roleReader: "Reader",
  roleAuthor: "Author",
  roleReviewer: "Reviewer",
  roleEditor: "Editor",
  continueOrcid: "Continue with ORCID",
  continueGoogle: "Continue with Google",
};

export function useRoleDestination(role: Role) {
  const router = useRouter();
  return () => router.push(roleDestinations[role]);
}

export function RoleSelector({ role, onChange, labels }: { role: Role; onChange: (role: Role) => void; labels: Pick<AuthCopy, "roleReader" | "roleAuthor" | "roleReviewer" | "roleEditor"> }) {
  const roleLabels: Record<Role, string> = { Reader: labels.roleReader, Author: labels.roleAuthor, Reviewer: labels.roleReviewer, Editor: labels.roleEditor };
  return (
    <fieldset className="flex flex-col gap-1">
      <legend className="mb-1 text-xs font-semibold text-[var(--color-on-surface)]">Role</legend>
      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
        {roles.map((r) => (
          <label key={r} className="cursor-pointer">
            <input type="radio" name="role" value={r} checked={role === r} onChange={() => onChange(r)} className="peer sr-only" />
            <span className="flex items-center justify-center rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-2 py-1 text-xs font-semibold text-[var(--color-on-surface)] peer-checked:border-[var(--color-primary)] peer-checked:bg-[var(--color-primary-container)] peer-checked:text-[var(--color-on-primary-container)] peer-focus-visible:ring-2 peer-focus-visible:ring-[var(--ring-focus)]">
              {roleLabels[r]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SsoButtons({ onSelect, labels }: { onSelect: () => void; labels: Pick<AuthCopy, "continueOrcid" | "continueGoogle"> }) {
  return (
    <div className="flex flex-col gap-2">
      <button type="button" onClick={onSelect} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-2 text-sm font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
        <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-success)] font-mono text-xs font-medium text-[var(--color-on-success)]" aria-hidden="true">iD</span>
        <span>{labels.continueOrcid}</span>
      </button>
      <button type="button" onClick={onSelect} className="inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-2 text-sm font-semibold text-[var(--color-on-surface)] transition-colors hover:bg-[var(--color-surface-subtle)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
        <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
          <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
          <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
          <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
          <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
        </svg>
        <span>{labels.continueGoogle}</span>
      </button>
    </div>
  );
}

export function OrWithEmail({ label }: { label: string }) {
  return (
    <div className="relative flex items-center justify-center">
      <div className="w-full border-t border-[var(--color-outline-variant)]" />
      <span className="shrink-0 bg-[var(--color-surface-card)] px-2 text-xs font-semibold text-[var(--color-on-surface-muted)]">{label}</span>
      <div className="w-full border-t border-[var(--color-outline-variant)]" />
    </div>
  );
}

export function PasswordField({
  id,
  label,
  placeholder,
  autoComplete,
  showPassword,
  onToggle,
}: {
  id: string;
  label?: string;
  placeholder: string;
  autoComplete: string;
  showPassword: boolean;
  onToggle: () => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      {label && <span className="text-sm font-semibold text-[var(--color-on-surface)]">{label}</span>}
      <div className="relative flex items-center">
        <input id={id} name={id} type={showPassword ? "text" : "password"} required autoComplete={autoComplete} placeholder={placeholder} className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 pr-12 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
        <button type="button" onClick={onToggle} aria-label="Toggle password visibility" className="absolute right-2 inline-flex h-8 w-8 items-center justify-center rounded-[var(--radius-button)] text-[var(--color-on-surface-muted)] hover:text-[var(--color-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">
          {showPassword ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        </button>
      </div>
    </label>
  );
}

export function AuthFooter({ switchHref, switchText, staffLabel, openCmsLabel }: { switchHref: string; switchText: string; staffLabel: string; openCmsLabel: string }) {
  return (
    <div className="flex flex-col gap-3 border-t border-[var(--color-outline-variant)] pt-4">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm text-[var(--color-on-surface-muted)]">{staffLabel}</span>
        <Link href="/cms" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--color-primary)] hover:underline">
          <span>{openCmsLabel}</span>
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
      <Link href={switchHref} className="text-center text-sm font-semibold text-[var(--color-primary)] hover:underline">
        {switchText}
      </Link>
    </div>
  );
}