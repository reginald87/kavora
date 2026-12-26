"use client";

import { useState } from "react";
import { useActionState } from "react";
import Link from "next/link";
import {
  AuthFooter,
  OrWithEmail,
  PasswordField,
  RoleSelector,
  SsoButtons,
  useRoleDestination,
  type Role,
} from "@/components/auth/auth-parts";
import { registerAction, type AuthActionState } from "@/app/actions/auth";

export function RegisterForm() {
  const [role, setRole] = useState<Role>("Author");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const goToRoleDestination = useRoleDestination(role);
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    registerAction,
    { ok: true, message: "" },
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const nextErrors: Record<string, string> = {};
    if (!String(data.get("name") ?? "").trim()) nextErrors.name = "Please enter your full name.";
    if (!String(data.get("email") ?? "").includes("@")) nextErrors.email = "Please enter a valid email address.";
    const password = String(data.get("register-password") ?? "");
    if (password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    if (password !== String(data.get("confirm-password") ?? "")) nextErrors.confirm = "Passwords do not match.";
    if (!data.get("consent")) nextErrors.consent = "Please agree to the terms to continue.";
    setErrors(nextErrors);
  }

  return (
    <>
      <div className="flex flex-col gap-1 text-center">
        <h1 className="font-serif text-2xl font-semibold leading-8 text-[var(--color-primary)]">Create a Kavora Account</h1>
        <p className="text-sm leading-5 text-[var(--color-on-surface-muted)]">Register to submit manuscripts, review papers, and save articles.</p>
      </div>

      <RoleSelector role={role} onChange={setRole} />
      <SsoButtons onSelect={goToRoleDestination} />
      <OrWithEmail />

      <form action={formAction} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <input type="hidden" name="role" value={role} />
        {state.message && (
          <div role="alert" className="rounded-[var(--radius-button)] border border-[var(--color-error-container)] bg-[var(--color-error-container)] px-3 py-2 text-sm text-[var(--color-on-error-container)]">
            {state.message}
          </div>
        )}
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Full name *</span>
          <input
            name="name"
            type="text"
            required
            placeholder="Dr. Elena Lindqvist"
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          />
          {errors.name && <span role="alert" className="text-xs text-[var(--color-error)]">{errors.name}</span>}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Email *</span>
          <input
            name="email"
            type="email"
            required
            placeholder="researcher@university.edu"
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          />
          {errors.email && <span role="alert" className="text-xs text-[var(--color-error)]">{errors.email}</span>}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">ORCID iD (optional)</span>
          <input
            name="orcid"
            type="text"
            placeholder="0000-0002-1825-0097"
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 font-mono text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          />
        </label>

        <div className="flex flex-col gap-3">
          <PasswordField
            id="register-password"
            label="Password *"
            placeholder="At least 8 characters"
            autoComplete="new-password"
            showPassword={showPassword}
            onToggle={() => setShowPassword((v) => !v)}
          />
          {errors.password && <span role="alert" className="-mt-2 text-xs text-[var(--color-error)]">{errors.password}</span>}

          <PasswordField
            id="confirm-password"
            label="Confirm Password *"
            placeholder="Re-enter your password"
            autoComplete="new-password"
            showPassword={showPassword}
            onToggle={() => setShowPassword((v) => !v)}
          />
          {errors.confirm && <span role="alert" className="-mt-2 text-xs text-[var(--color-error)]">{errors.confirm}</span>}
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-start gap-2">
            <input
              id="consent"
              name="consent"
              type="checkbox"
              required
              className="mt-1 rounded-[var(--radius-sm)] border-[var(--color-outline)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
            />
            <p className="text-sm text-[var(--color-on-surface-muted)]">
              <label htmlFor="consent" className="cursor-pointer">I agree to the Kavora </label>
              <Link href="/policies#terms-of-use" className="font-semibold text-[var(--color-primary)] underline">Terms of Use</Link>
              {" "}and{" "}
              <Link href="/policies#privacy-policy" className="font-semibold text-[var(--color-primary)] underline">Privacy Policy</Link>.
            </p>
          </div>
          {errors.consent && <span role="alert" className="text-xs text-[var(--color-error)]">{errors.consent}</span>}
        </div>

        <button
          type="submit"
          className="inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2"
        >
          Create Kavora Account
        </button>
      </form>

      <AuthFooter switchHref="/login" switchText="Already have an account? Sign In" />
    </>
  );
}
