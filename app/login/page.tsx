import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getSiteContentMap } from "@/lib/queries/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContentMap();
  return { title: c.loginTitle, description: c.loginDescription };
}

export default function LoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}