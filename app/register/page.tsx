import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getSiteContentMap } from "@/lib/queries/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContentMap();
  return { title: c.registerTitle, description: c.registerDescription };
}

export default function RegisterPage() {
  return (
    <AuthShell>
      <RegisterForm />
    </AuthShell>
  );
}