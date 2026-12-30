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
  type AuthCopy,
  defaultAuthCopy,
} from "@/components/auth/auth-parts";
import { registerAction, type AuthActionState } from "@/app/actions/auth";

export function RegisterForm({ copy = defaultAuthCopy, next }: { copy?: AuthCopy; next?: string }) {
  const [role, setRole] = useState<Role>("Author");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const goToRoleDestination = useRoleDestination(role);
  const [state, formAction] = useActionState<AuthActionState, FormData>(
    registerAction,
    { ok: true, message: "" },
  );

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    const data = new FormData(e.currentTarget);
    const nextErrors: Record<string, string> = {};
    if (!String(data.get("name") ?? "").trim()) nextErrors.name = "Required";
    if (!String(data.get("email") ?? "").includes("@")) nextErrors.email = "Required";
    const password = String(data.get("register-password") ?? "");
    if (password.length < 8) nextErrors.password = "Required";
    if (password !== String(data.get("confirm-password") ?? "")) nextErrors.confirm = "Required";
    if (!data.get("consent")) nextErrors.consent = "Required";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) e.preventDefault();
  }

  return (
    <>
      <div className="flex flex-col gap-1 text-center">
        <h1 className="font-serif text-2xl font-semibold leading-8 text-[var(--color-primary)]">{copy.registerTitle}</h1>
        <p className="text-sm leading-5 text-[var(--color-on-surface-muted)]">{copy.registerIntro}</p>
      </div>

      <RoleSelector role={role} onChange={setRole} labels={copy} />
      <SsoButtons onSelect={goToRoleDestination} labels={copy} />
      <OrWithEmail label={copy.orWithEmail} />

      <form action={formAction} onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        {next ? <input type="hidden" name="next" value={next} /> : null}
        <input type="hidden" name="role" value={role} />
        {state.message && (
          <div role="alert" className="rounded-[var(--radius-button)] border border-[var(--color-error-container)] bg-[var(--color-error-container)] px-3 py-2 text-sm text-[var(--color-on-error-container)]">
            {state.message}
          </div>
        )}
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">{copy.fullName}</span>
          <input name="name" type="text" required placeholder={copy.fullName.replace(" *", "")} className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
          {errors.name && <span role="alert" className="text-xs text-[var(--color-error)]">{errors.name}</span>}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">{copy.email}</span>
          <input name="email" type="email" required placeholder="researcher@university.edu" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
          {errors.email && <span role="alert" className="text-xs text-[var(--color-error)]">{errors.email}</span>}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">{copy.orcid}</span>
          <input name="orcid" type="text" placeholder="0000-0002-1825-0097" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 font-mono text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />
        </label>

        <div className="flex flex-col gap-3">
          <PasswordField id="register-password" label={copy.passwordCreate} placeholder={copy.passwordCreatePlaceholder} autoComplete="new-password" showPassword={showPassword} onToggle={() => setShowPassword((v) => !v)} />
          {errors.password && <span role="alert" className="-mt-2 text-xs text-[var(--color-error)]">{errors.password}</span>}
          <PasswordField id="confirm-password" label={copy.confirmPassword} placeholder={copy.confirmPasswordPlaceholder} autoComplete="new-password" showPassword={showPassword} onToggle={() => setShowPassword((v) => !v)} />
          {errors.confirm && <span role="alert" className="-mt-2 text-xs text-[var(--color-error)]">{errors.confirm}</span>}
        </div>

        <div className="flex flex-col gap-1">
          <div className="flex items-start gap-2">
            <input id="consent" name="consent" type="checkbox" required className="mt-1 rounded-[var(--radius-sm)] border-[var(--color-outline)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]" />
            <p className="text-sm text-[var(--color-on-surface-muted)]">
              <label htmlFor="consent" className="cursor-pointer">{copy.consentPrefix}</label>
              <Link href="/policies#terms-of-use" className="font-semibold text-[var(--color-primary)] underline">{copy.terms}</Link>{" "}{copy.privacy ? "and " : ""}
              <Link href="/policies#privacy-policy" className="font-semibold text-[var(--color-primary)] underline">{copy.privacy}</Link>.
            </p>
          </div>
          {errors.consent && <span role="alert" className="text-xs text-[var(--color-error)]">{errors.consent}</span>}
        </div>

        <button type="submit" className="inline-flex min-h-11 w-full items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-6 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)] focus-visible:ring-offset-2">
          {copy.createAccount}
        </button>
      </form>

      <AuthFooter switchHref={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} switchText={copy.haveAccount} staffLabel={copy.staff} openCmsLabel={copy.openCms} />
    </>
  );
}