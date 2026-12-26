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
import { loginAction, type AuthActionState } from "@/app/actions/auth";

export function LoginForm() {
  const [role, setRole] = useState<Role>("Reader");
  const [showPassword, setShowPassword] = useState(false);
  const goToRoleDestination = useRoleDestination(role);
  const [state, formAction, pending] = useActionState<AuthActionState, FormData>(
    loginAction,
    { ok: true, message: "" },
  );

  return (
    <>
      <div className="flex flex-col gap-1 text-center">
        <h1 className="font-serif text-2xl font-semibold leading-8 text-[var(--color-primary)]">Sign In to Kavora</h1>
        <p className="text-sm leading-5 text-[var(--color-on-surface-muted)]">Access manuscript submissions, peer reviews, and saved articles.</p>
      </div>

      <RoleSelector role={role} onChange={setRole} />
      <SsoButtons onSelect={goToRoleDestination} />
      <OrWithEmail />

      <form
        className="flex flex-col gap-4"
        action={formAction}
      >
        {state.message && (
          <div role="alert" className="rounded-[var(--radius-button)] border border-[var(--color-error-container)] bg-[var(--color-error-container)] px-3 py-2 text-sm text-[var(--color-on-error-container)]">
            {state.message}
          </div>
        )}
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Email</span>
          <input
            name="email"
            type="email"
            required
            placeholder="researcher@university.edu"
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          />
        </label>

        <div className="flex flex-col gap-1">
          <div className="flex items-center justify-between">
            <label htmlFor="auth-password" className="text-sm font-semibold text-[var(--color-on-surface)]">Password</label>
            <Link href="/contact" className="text-xs font-semibold text-[var(--color-primary)] hover:underline">Forgot password?</Link>
          </div>
          <PasswordField
            id="auth-password"
            placeholder="Enter your password"
            autoComplete="current-password"
            showPassword={showPassword}
            onToggle={() => setShowPassword((v) => !v)}
          />
        </div>

        <button
          type="submit"
          disabled={pending}
          className="inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2"
        >
          {pending ? "Signing in..." : "Sign In to Kavora"}
        </button>
      </form>

      <AuthFooter switchHref="/register" switchText="Need a Kavora account? Register here" />
    </>
  );
}
