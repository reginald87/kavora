import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CmsSidebar } from "@/components/cms/cms-sidebar";
import { PublisherContentManager } from "@/components/cms/publisher-content-manager";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";

async function PublisherContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");

  const rows = await db.siteContent.findMany({ orderBy: { key: "asc" } });
  const value = (key: string) => rows.find((row) => row.key === key)?.value ?? null;

  const groups = [
    {
      title: "Header & Footer",
      description: "Global publisher header and footer text shown across public pages.",
      items: [
        { key: "headerTitle", label: "Header title", value: value("headerTitle") },
        { key: "headerDescription", label: "Header description", value: value("headerDescription") },
        { key: "footerCompany", label: "Footer company name", value: value("footerCompany") },
        { key: "footerLocation", label: "Footer location", value: value("footerLocation") },
        { key: "footerSlogan", label: "Footer slogan", value: value("footerSlogan") },
      ],
    },
    {
      title: "Home Hero",
      description: "Homepage hero slides. Each slide has eyebrow, title, subtitle, body, button labels/links, and panel stats.",
      items: [
        { key: "homeHeroSlide1Eyebrow", label: "Slide 1 eyebrow", value: value("homeHeroSlide1Eyebrow") },
        { key: "homeHeroSlide1Title", label: "Slide 1 title", value: value("homeHeroSlide1Title") },
        { key: "homeHeroSlide1Subtitle", label: "Slide 1 subtitle", value: value("homeHeroSlide1Subtitle") },
        { key: "homeHeroSlide1Body", label: "Slide 1 body", multiline: true, value: value("homeHeroSlide1Body") },
        { key: "homeHeroSlide1PrimaryLabel", label: "Slide 1 primary button", value: value("homeHeroSlide1PrimaryLabel") },
        { key: "homeHeroSlide1PrimaryHref", label: "Slide 1 primary link", value: value("homeHeroSlide1PrimaryHref") },
        { key: "homeHeroSlide1SecondaryLabel", label: "Slide 1 secondary button", value: value("homeHeroSlide1SecondaryLabel") },
        { key: "homeHeroSlide1SecondaryHref", label: "Slide 1 secondary link", value: value("homeHeroSlide1SecondaryHref") },
        { key: "homeHeroSlide1PanelTitle", label: "Slide 1 panel title", value: value("homeHeroSlide1PanelTitle") },
        { key: "homeHeroSlide1Panel1Label", label: "Slide 1 panel row 1 label", value: value("homeHeroSlide1Panel1Label") },
        { key: "homeHeroSlide1Panel1Value", label: "Slide 1 panel row 1 value", value: value("homeHeroSlide1Panel1Value") },
        { key: "homeHeroSlide1Panel2Label", label: "Slide 1 panel row 2 label", value: value("homeHeroSlide1Panel2Label") },
        { key: "homeHeroSlide1Panel2Value", label: "Slide 1 panel row 2 value", value: value("homeHeroSlide1Panel2Value") },
        { key: "homeHeroSlide1Panel3Label", label: "Slide 1 panel row 3 label", value: value("homeHeroSlide1Panel3Label") },
        { key: "homeHeroSlide1Panel3Value", label: "Slide 1 panel row 3 value", value: value("homeHeroSlide1Panel3Value") },
        { key: "homeHeroSlide2Eyebrow", label: "Slide 2 eyebrow", value: value("homeHeroSlide2Eyebrow") },
        { key: "homeHeroSlide2Title", label: "Slide 2 title", value: value("homeHeroSlide2Title") },
        { key: "homeHeroSlide2Subtitle", label: "Slide 2 subtitle", value: value("homeHeroSlide2Subtitle") },
        { key: "homeHeroSlide2Body", label: "Slide 2 body", multiline: true, value: value("homeHeroSlide2Body") },
        { key: "homeHeroSlide2PrimaryLabel", label: "Slide 2 primary button", value: value("homeHeroSlide2PrimaryLabel") },
        { key: "homeHeroSlide2PrimaryHref", label: "Slide 2 primary link", value: value("homeHeroSlide2PrimaryHref") },
        { key: "homeHeroSlide2SecondaryLabel", label: "Slide 2 secondary button", value: value("homeHeroSlide2SecondaryLabel") },
        { key: "homeHeroSlide2SecondaryHref", label: "Slide 2 secondary link", value: value("homeHeroSlide2SecondaryHref") },
        { key: "homeHeroSlide2PanelTitle", label: "Slide 2 panel title", value: value("homeHeroSlide2PanelTitle") },
        { key: "homeHeroSlide2Panel1Label", label: "Slide 2 panel row 1 label", value: value("homeHeroSlide2Panel1Label") },
        { key: "homeHeroSlide2Panel1Value", label: "Slide 2 panel row 1 value", value: value("homeHeroSlide2Panel1Value") },
        { key: "homeHeroSlide2Panel2Label", label: "Slide 2 panel row 2 label", value: value("homeHeroSlide2Panel2Label") },
        { key: "homeHeroSlide2Panel2Value", label: "Slide 2 panel row 2 value", value: value("homeHeroSlide2Panel2Value") },
        { key: "homeHeroSlide2Panel3Label", label: "Slide 2 panel row 3 label", value: value("homeHeroSlide2Panel3Label") },
        { key: "homeHeroSlide2Panel3Value", label: "Slide 2 panel row 3 value", value: value("homeHeroSlide2Panel3Value") },
        { key: "homeHeroSlide3Eyebrow", label: "Slide 3 eyebrow", value: value("homeHeroSlide3Eyebrow") },
        { key: "homeHeroSlide3Title", label: "Slide 3 title", value: value("homeHeroSlide3Title") },
        { key: "homeHeroSlide3Subtitle", label: "Slide 3 subtitle", value: value("homeHeroSlide3Subtitle") },
        { key: "homeHeroSlide3Body", label: "Slide 3 body", multiline: true, value: value("homeHeroSlide3Body") },
        { key: "homeHeroSlide3PrimaryLabel", label: "Slide 3 primary button", value: value("homeHeroSlide3PrimaryLabel") },
        { key: "homeHeroSlide3PrimaryHref", label: "Slide 3 primary link", value: value("homeHeroSlide3PrimaryHref") },
        { key: "homeHeroSlide3SecondaryLabel", label: "Slide 3 secondary button", value: value("homeHeroSlide3SecondaryLabel") },
        { key: "homeHeroSlide3SecondaryHref", label: "Slide 3 secondary link", value: value("homeHeroSlide3SecondaryHref") },
        { key: "homeHeroSlide3PanelTitle", label: "Slide 3 panel title", value: value("homeHeroSlide3PanelTitle") },
        { key: "homeHeroSlide3Panel1Label", label: "Slide 3 panel row 1 label", value: value("homeHeroSlide3Panel1Label") },
        { key: "homeHeroSlide3Panel1Value", label: "Slide 3 panel row 1 value", value: value("homeHeroSlide3Panel1Value") },
        { key: "homeHeroSlide3Panel2Label", label: "Slide 3 panel row 2 label", value: value("homeHeroSlide3Panel2Label") },
        { key: "homeHeroSlide3Panel2Value", label: "Slide 3 panel row 2 value", value: value("homeHeroSlide3Panel2Value") },
        { key: "homeHeroSlide3Panel3Label", label: "Slide 3 panel row 3 label", value: value("homeHeroSlide3Panel3Label") },
        { key: "homeHeroSlide3Panel3Value", label: "Slide 3 panel row 3 value", value: value("homeHeroSlide3Panel3Value") },
      ],
    },
    {
      title: "For Authors / Editors",
      description: "FAQ content used on publisher author/editor pages.",
      items: [
        { key: "forAuthorsFAQ1", label: "For Authors FAQ 1", multiline: true, value: value("forAuthorsFAQ1") },
        { key: "forAuthorsFAQ2", label: "For Authors FAQ 2", multiline: true, value: value("forAuthorsFAQ2") },
        { key: "forAuthorsFAQ3", label: "For Authors FAQ 3", multiline: true, value: value("forAuthorsFAQ3") },
        { key: "forEditorsFAQ1", label: "For Editors FAQ 1", multiline: true, value: value("forEditorsFAQ1") },
        { key: "forEditorsFAQ2", label: "For Editors FAQ 2", multiline: true, value: value("forEditorsFAQ2") },
        { key: "forEditorsFAQ3", label: "For Editors FAQ 3", multiline: true, value: value("forEditorsFAQ3") },
      ],
    },
    {
      title: "Policies & Contact",
      description: "Publisher policy and contact FAQ content.",
      items: [
        { key: "policiesPrivacy", label: "Privacy policy", multiline: true, value: value("policiesPrivacy") },
        { key: "policiesTerms", label: "Terms", multiline: true, value: value("policiesTerms") },
        { key: "policiesCOPE", label: "COPE policy", multiline: true, value: value("policiesCOPE") },
        { key: "contactFAQ1", label: "Contact FAQ 1", multiline: true, value: value("contactFAQ1") },
        { key: "contactFAQ2", label: "Contact FAQ 2", multiline: true, value: value("contactFAQ2") },
        { key: "contactFAQ3", label: "Contact FAQ 3", multiline: true, value: value("contactFAQ3") },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-surface)] lg:flex">
      <CmsSidebar user={{ name: session.name, role: session.role }} active="content" />
      <main className="mx-auto w-full max-w-7xl min-w-0 p-4 md:p-8">
        <header className="mb-6 border-b border-[var(--color-outline-variant)] pb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[var(--color-primary)]">Website content</p>
          <h1 className="mt-2 font-serif text-3xl font-semibold text-[var(--color-primary)]">Publisher pages</h1>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-[var(--color-on-surface-muted)]">
            Manage shared publisher content from one place. Each field saves independently and is logged in the audit trail.
          </p>
        </header>
        <PublisherContentManager groups={groups} />
      </main>
    </div>
  );
}

export default function CmsContentPage() {
  return (
    <Suspense fallback={<div className="mx-auto min-h-64 max-w-7xl p-8" aria-label="Loading content" />}>
      <PublisherContent />
    </Suspense>
  );
}
