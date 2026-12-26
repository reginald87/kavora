import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CmsSidebar } from "@/components/cms/cms-sidebar";
import { PublisherContentManager } from "@/components/cms/publisher-content-manager";
import { getSession } from "@/lib/auth";
import { db } from "@/lib/db";
import { siteContentDefaults } from "@/lib/queries/site-content";

async function PublisherContent() {
  const session = await getSession();
  if (!session) redirect("/login");
  if (session.role !== "ADMIN" && session.role !== "SUPER_ADMIN") redirect("/cms");

  const rows = await db.siteContent.findMany({ orderBy: { key: "asc" } });
  const value = (key: keyof typeof siteContentDefaults) => rows.find((row) => row.key === key)?.value ?? siteContentDefaults[key];

  const groups = [
    {
      title: "Header & Footer",
      description: "Global publisher header and footer text shown across public pages.",
      items: [
        { key: "headerTitle", label: "Header title", value: value("headerTitle") },
        { key: "headerDescription", label: "Header description", value: value("headerDescription") },
        { key: "headerPublishWithUs", label: "Header publish link", value: value("headerPublishWithUs") },
        { key: "headerHelpContact", label: "Header help link", value: value("headerHelpContact") },
        { key: "headerForAuthors", label: "Header authors link", value: value("headerForAuthors") },
        { key: "headerForEditors", label: "Header editors link", value: value("headerForEditors") },
        { key: "headerContact", label: "Header contact link", value: value("headerContact") },
        { key: "headerSearchLabel", label: "Header search label", value: value("headerSearchLabel") },
        { key: "headerAccount", label: "Header account label", value: value("headerAccount") },
        { key: "headerSubmit", label: "Header submit button", value: value("headerSubmit") },
        { key: "footerCompany", label: "Footer company name", value: value("footerCompany") },
        { key: "footerLocation", label: "Footer location", value: value("footerLocation") },
        { key: "footerSlogan", label: "Footer slogan", value: value("footerSlogan") },
        { key: "footerJournals", label: "Footer journals heading", value: value("footerJournals") },
        { key: "footerMoreJournals", label: "Footer more journals heading", value: value("footerMoreJournals") },
        { key: "footerGovernance", label: "Footer governance heading", value: value("footerGovernance") },
        { key: "footerRights", label: "Footer rights text", value: value("footerRights") },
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
        { key: "homeHeroSearchPlaceholder", label: "Hero search placeholder", value: value("homeHeroSearchPlaceholder") },
        { key: "homeHeroSearchButton", label: "Hero search button", value: value("homeHeroSearchButton") },
      ],
    },
    {
      title: "Home Page",
      description: "Homepage metrics labels and section copy. Journal/article counts are dynamic.",
      items: [
        { key: "homeMetricJournalsLabel", label: "Journals metric label", value: value("homeMetricJournalsLabel") },
        { key: "homeMetricArticlesLabel", label: "Articles metric label", value: value("homeMetricArticlesLabel") },
        { key: "homeMetricDecisionValue", label: "Decision metric value", value: value("homeMetricDecisionValue") },
        { key: "homeMetricDecisionLabel", label: "Decision metric label", value: value("homeMetricDecisionLabel") },
        { key: "homeMetricComplianceValue", label: "Compliance metric value", value: value("homeMetricComplianceValue") },
        { key: "homeMetricComplianceLabel", label: "Compliance metric label", value: value("homeMetricComplianceLabel") },
        { key: "homeJournalsTitle", label: "Journals section title", value: value("homeJournalsTitle") },
        { key: "homeJournalsSubtitle", label: "Journals section subtitle", multiline: true, value: value("homeJournalsSubtitle") },
        { key: "homeJournalsDirectory", label: "Journals directory link", value: value("homeJournalsDirectory") },
        { key: "homeArticlesTitle", label: "Articles section title", value: value("homeArticlesTitle") },
        { key: "homeArticlesSubtitle", label: "Articles section subtitle", multiline: true, value: value("homeArticlesSubtitle") },
        { key: "homeArticlesSearch", label: "Articles search link", value: value("homeArticlesSearch") },
        { key: "homeArticlesEmpty", label: "Articles empty state", value: value("homeArticlesEmpty") },
        { key: "homeAuthorCardTitle", label: "Author card title", value: value("homeAuthorCardTitle") },
        { key: "homeAuthorCardBody", label: "Author card body", multiline: true, value: value("homeAuthorCardBody") },
        { key: "homeAuthorCardCta", label: "Author card button", value: value("homeAuthorCardCta") },
        { key: "homeEditorCardTitle", label: "Editor card title", value: value("homeEditorCardTitle") },
        { key: "homeEditorCardBody", label: "Editor card body", multiline: true, value: value("homeEditorCardBody") },
        { key: "homeEditorCardCta", label: "Editor card button", value: value("homeEditorCardCta") },
      ],
    },
    {
      title: "For Authors / Editors",
      description: "Page headings and FAQ content used on publisher author/editor pages.",
      items: [
        { key: "forAuthorsTitle", label: "For Authors title", value: value("forAuthorsTitle") },
        { key: "forAuthorsIntro", label: "For Authors intro", multiline: true, value: value("forAuthorsIntro") },
        { key: "forAuthorsCta", label: "For Authors CTA", value: value("forAuthorsCta") },
        { key: "forAuthorsWorkflowTitle", label: "For Authors workflow title", value: value("forAuthorsWorkflowTitle") },
        { key: "forAuthorsResourcesTitle", label: "For Authors resources title", value: value("forAuthorsResourcesTitle") },
        { key: "forAuthorsFaqTitle", label: "For Authors FAQ title", value: value("forAuthorsFaqTitle") },
        { key: "forAuthorsFAQ1", label: "For Authors FAQ 1", multiline: true, value: value("forAuthorsFAQ1") },
        { key: "forAuthorsFAQ2", label: "For Authors FAQ 2", multiline: true, value: value("forAuthorsFAQ2") },
        { key: "forAuthorsFAQ3", label: "For Authors FAQ 3", multiline: true, value: value("forAuthorsFAQ3") },
        { key: "forEditorsTitle", label: "For Editors title", value: value("forEditorsTitle") },
        { key: "forEditorsIntro", label: "For Editors intro", multiline: true, value: value("forEditorsIntro") },
        { key: "forEditorsWorkflowTitle", label: "For Editors workflow title", value: value("forEditorsWorkflowTitle") },
        { key: "forEditorsResourcesTitle", label: "For Editors resources title", value: value("forEditorsResourcesTitle") },
        { key: "forEditorsFaqTitle", label: "For Editors FAQ title", value: value("forEditorsFaqTitle") },
        { key: "forEditorsFAQ1", label: "For Editors FAQ 1", multiline: true, value: value("forEditorsFAQ1") },
        { key: "forEditorsFAQ2", label: "For Editors FAQ 2", multiline: true, value: value("forEditorsFAQ2") },
        { key: "forEditorsFAQ3", label: "For Editors FAQ 3", multiline: true, value: value("forEditorsFAQ3") },
      ],
    },
    {
      title: "Contact, Policies & Search",
      description: "Publisher contact, policies, and search page copy.",
      items: [
        { key: "contactTitle", label: "Contact title", value: value("contactTitle") },
        { key: "contactIntro", label: "Contact intro", multiline: true, value: value("contactIntro") },
        { key: "contactDirectoryTitle", label: "Contact directory title", value: value("contactDirectoryTitle") },
        { key: "contactDirectoryIntro", label: "Contact directory intro", multiline: true, value: value("contactDirectoryIntro") },
        { key: "contactFormTitle", label: "Contact form title", value: value("contactFormTitle") },
        { key: "contactFormIntro", label: "Contact form intro", multiline: true, value: value("contactFormIntro") },
        { key: "contactFaqTitle", label: "Contact FAQ title", value: value("contactFaqTitle") },
        { key: "contactFAQ1", label: "Contact FAQ 1", multiline: true, value: value("contactFAQ1") },
        { key: "contactFAQ2", label: "Contact FAQ 2", multiline: true, value: value("contactFAQ2") },
        { key: "contactFAQ3", label: "Contact FAQ 3", multiline: true, value: value("contactFAQ3") },
        { key: "contactFormNameLabel", label: "Form name label", value: value("contactFormNameLabel") },
        { key: "contactFormEmailLabel", label: "Form email label", value: value("contactFormEmailLabel") },
        { key: "contactFormRoleLabel", label: "Form role label", value: value("contactFormRoleLabel") },
        { key: "contactFormJournalLabel", label: "Form journal label", value: value("contactFormJournalLabel") },
        { key: "contactFormSubjectLabel", label: "Form subject label", value: value("contactFormSubjectLabel") },
        { key: "contactFormMessageLabel", label: "Form message label", value: value("contactFormMessageLabel") },
        { key: "contactFormAttachmentLabel", label: "Form attachment label", value: value("contactFormAttachmentLabel") },
        { key: "contactFormConsentLabel", label: "Form consent text", multiline: true, value: value("contactFormConsentLabel") },
        { key: "contactFormConsentLinkLabel", label: "Form consent link", value: value("contactFormConsentLinkLabel") },
        { key: "contactFormSubmitLabel", label: "Form submit button", value: value("contactFormSubmitLabel") },
        { key: "contactFormDirectEmailLabel", label: "Form direct email label", value: value("contactFormDirectEmailLabel") },
        { key: "contactFormSuccessTitle", label: "Form success title", value: value("contactFormSuccessTitle") },
        { key: "contactFormSuccessBody", label: "Form success body", multiline: true, value: value("contactFormSuccessBody") },
        { key: "contactFormSendAnotherLabel", label: "Form send another label", value: value("contactFormSendAnotherLabel") },
        { key: "contactGeneralTitle", label: "General enquiries title", value: value("contactGeneralTitle") },
        { key: "contactGeneralEmail", label: "General email", value: value("contactGeneralEmail") },
        { key: "contactGeneralPhone", label: "General phone", value: value("contactGeneralPhone") },
        { key: "contactGeneralHours", label: "General hours", value: value("contactGeneralHours") },
        { key: "contactAuthorTitle", label: "Author support title", value: value("contactAuthorTitle") },
        { key: "contactAuthorEmail", label: "Author support email", value: value("contactAuthorEmail") },
        { key: "contactAuthorBody", label: "Author support body", multiline: true, value: value("contactAuthorBody") },
        { key: "contactEditorialTitle", label: "Editorial office title", value: value("contactEditorialTitle") },
        { key: "contactEditorialEmail", label: "Editorial office email", value: value("contactEditorialEmail") },
        { key: "contactEditorialBody", label: "Editorial office body", multiline: true, value: value("contactEditorialBody") },
        { key: "contactResponseTitle", label: "Response title", value: value("contactResponseTitle") },
        { key: "contactResponseBody", label: "Response body", multiline: true, value: value("contactResponseBody") },
        { key: "contactOfficeTitle", label: "Office title", value: value("contactOfficeTitle") },
        { key: "contactOfficeAddress", label: "Office address", multiline: true, value: value("contactOfficeAddress") },
        { key: "contactOfficeMeta", label: "Office meta", multiline: true, value: value("contactOfficeMeta") },
        { key: "contactJournalHomepageLabel", label: "Journal homepage link label", value: value("contactJournalHomepageLabel") },
        { key: "policiesTitle", label: "Policies title", value: value("policiesTitle") },
        { key: "policiesIntro", label: "Policies intro", multiline: true, value: value("policiesIntro") },
        { key: "policiesPrivacy", label: "Privacy policy", multiline: true, value: value("policiesPrivacy") },
        { key: "policiesTerms", label: "Terms", multiline: true, value: value("policiesTerms") },
        { key: "policiesCOPE", label: "COPE policy", multiline: true, value: value("policiesCOPE") },
        { key: "searchTitle", label: "Search title", value: value("searchTitle") },
        { key: "searchIntro", label: "Search intro", multiline: true, value: value("searchIntro") },
        { key: "searchPlaceholder", label: "Search placeholder", value: value("searchPlaceholder") },
        { key: "searchAllJournals", label: "Search all journals label", value: value("searchAllJournals") },
        { key: "searchButton", label: "Search button", value: value("searchButton") },
        { key: "searchEmpty", label: "Search empty state", value: value("searchEmpty") },
      ],
    },
    {
      title: "Journals, Submit & Auth",
      description: "Journals directory, submission, and auth metadata copy.",
      items: [
        { key: "journalsDirectoryTitle", label: "Journals directory title", value: value("journalsDirectoryTitle") },
        { key: "journalsDirectoryIntro", label: "Journals directory intro", multiline: true, value: value("journalsDirectoryIntro") },
        { key: "journalsCallsTitle", label: "Calls section title", value: value("journalsCallsTitle") },
        { key: "journalsCallsSubtitle", label: "Calls section subtitle", multiline: true, value: value("journalsCallsSubtitle") },
        { key: "journalsCallsEmpty", label: "Calls empty state", value: value("journalsCallsEmpty") },
        { key: "journalsFilterAllSubjects", label: "Filter all subjects", value: value("journalsFilterAllSubjects") },
        { key: "journalsFilterAllModels", label: "Filter all models", value: value("journalsFilterAllModels") },
        { key: "journalsFilterAllFrequencies", label: "Filter all frequencies", value: value("journalsFilterAllFrequencies") },
        { key: "journalsShowingLabel", label: "Showing label", value: value("journalsShowingLabel") },
        { key: "journalsFiltersLabel", label: "Filters label", value: value("journalsFiltersLabel") },
        { key: "journalsResetLabel", label: "Reset label", value: value("journalsResetLabel") },
        { key: "journalsApplyFiltersLabel", label: "Apply filters label", value: value("journalsApplyFiltersLabel") },
        { key: "journalsSubmitPaperLabel", label: "Submit paper label", value: value("journalsSubmitPaperLabel") },
        { key: "journalsVisitJournalLabel", label: "Visit journal label", value: value("journalsVisitJournalLabel") },
        { key: "journalsPreviousLabel", label: "Previous label", value: value("journalsPreviousLabel") },
        { key: "journalsNextLabel", label: "Next label", value: value("journalsNextLabel") },
        { key: "submitEyebrow", label: "Submit eyebrow", value: value("submitEyebrow") },
        { key: "submitTitle", label: "Submit title", value: value("submitTitle") },
        { key: "submitIntro", label: "Submit intro", multiline: true, value: value("submitIntro") },
        { key: "submitGuidelinesLabel", label: "Submit guidelines label", value: value("submitGuidelinesLabel") },
        { key: "submitNoJournals", label: "Submit no-journals message", multiline: true, value: value("submitNoJournals") },
        { key: "loginTitle", label: "Login title", value: value("loginTitle") },
        { key: "loginDescription", label: "Login description", multiline: true, value: value("loginDescription") },
        { key: "registerTitle", label: "Register title", value: value("registerTitle") },
        { key: "registerDescription", label: "Register description", multiline: true, value: value("registerDescription") },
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