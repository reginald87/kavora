"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { db } from "@/lib/db";
import { auditedMutation } from "@/lib/audit";
import { clearSession, setSession, type SessionUser } from "@/lib/auth";
import { hashPassword, verifyPassword } from "@/lib/password";

export type AuthActionState = {
  ok: boolean;
  message: string;
};

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

const registerSchema = z.object({
  name: z.string().trim().min(2, "Enter your full name."),
  email: z.string().email("Enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  confirmPassword: z.string(),
  consent: z.literal("on"),
  role: z.enum(["Reader", "Author", "Reviewer", "Editor"]),
});

function isSessionRole(role: string): role is SessionUser["role"] {
  return ["AUTHOR", "REVIEWER", "EDITOR", "ADMIN", "SUPER_ADMIN"].includes(role);
}

function safeNextPath(value: FormDataEntryValue | null) {
  const next = String(value ?? "");
  return next.startsWith("/") && !next.startsWith("//") ? next : null;
}

export async function loginAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const parsed = loginSchema.safeParse({
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password: String(formData.get("auth-password") ?? ""),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Invalid login details." };

  const user = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (!user?.passwordHash || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return { ok: false, message: "The email or password is incorrect." };
  }
  if (!isSessionRole(user.role)) return { ok: false, message: "This account has an unsupported access role." };

  await setSession(user.id, user.role, user.passwordHash);
  const next = safeNextPath(formData.get("next"));
  if (next) redirect(next);
  if (user.role === "EDITOR" || user.role === "ADMIN" || user.role === "SUPER_ADMIN") redirect("/cms");
  if (user.role === "REVIEWER") redirect("/reviewer");
  if (user.role === "AUTHOR") redirect("/author");
  redirect("/");
}

export async function registerAction(_prev: AuthActionState, formData: FormData): Promise<AuthActionState> {
  const password = String(formData.get("register-password") ?? "");
  const parsed = registerSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    password,
    confirmPassword: String(formData.get("confirm-password") ?? ""),
    consent: String(formData.get("consent") ?? ""),
    role: String(formData.get("role") ?? "Author"),
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0]?.message ?? "Please check the form." };
  if (password !== parsed.data.confirmPassword) return { ok: false, message: "Passwords do not match." };
  if (parsed.data.role === "Editor" || parsed.data.role === "Reviewer") {
    return { ok: false, message: "Editorial and reviewer accounts require approval by Kavora staff." };
  }

  const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return { ok: false, message: "An account already exists for this email." };

  const passwordHash = hashPassword(password);
  const user = await auditedMutation(
    (transaction) => transaction.user.create({
      data: {
        name: parsed.data.name,
        email: parsed.data.email,
        passwordHash,
        role: "AUTHOR",
      },
    }),
    (createdUser) => ({
      category: "Security",
      action: "Account Registered",
      description: `Self-registered AUTHOR account ${createdUser.email}.`,
      targetType: "User",
      targetId: createdUser.id,
      actorId: createdUser.id,
      actorName: createdUser.name,
    }),
  );

  await setSession(user.id, "AUTHOR", passwordHash);
  redirect(safeNextPath(formData.get("next")) ?? "/author");
}

export async function logoutAction(): Promise<void> {
  await clearSession();
  redirect("/");
}
