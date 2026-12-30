import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import { getSiteContentMap } from "@/lib/queries/site-content";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getSiteContentMap();
  return { title: c.registerTitle, description: c.registerDescription };
}

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const [{ next }, c] = await Promise.all([searchParams, getSiteContentMap()]);
  const safeNext = next?.startsWith("/") && !next.startsWith("//") ? next : undefined;
  return (
    <AuthShell>
      <RegisterForm next={safeNext} copy={{
        signInTitle: c.authSignInTitle, signInIntro: c.authSignInIntro, email: c.authEmailLabel, password: c.authPasswordLabel, forgotPassword: c.authForgotPasswordLabel, signIn: c.authSignInButton, signingIn: c.authSigningInButton,
        registerTitle: c.authRegisterTitle, registerIntro: c.authRegisterIntro, fullName: c.authFullNameLabel, orcid: c.authOrcidLabel, passwordCreate: c.authPasswordCreateLabel, passwordCreatePlaceholder: c.authPasswordCreatePlaceholder, confirmPassword: c.authConfirmPasswordLabel, confirmPasswordPlaceholder: c.authConfirmPasswordPlaceholder,
        consentPrefix: c.authConsentPrefix, terms: c.authTermsLabel, privacy: c.authPrivacyLabel, createAccount: c.authCreateAccountButton, haveAccount: c.authHaveAccountLabel, needAccount: c.authNeedAccountLabel, staff: c.authStaffLabel, openCms: c.authOpenCmsLabel, orWithEmail: c.authOrWithEmail,
        roleReader: c.authRoleReader, roleAuthor: c.authRoleAuthor, roleReviewer: c.authRoleReviewer, roleEditor: c.authRoleEditor, continueOrcid: c.authContinueOrcid, continueGoogle: c.authContinueGoogle,
      }} />
    </AuthShell>
  );
}