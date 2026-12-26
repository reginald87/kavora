import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/password";
import { JOURNAL_ACCENTS_BY_SLUG } from "../lib/constants";

const prisma = new PrismaClient();

const journals = [
  { slug: "jerdl", code: "JERDL", name: "Journal of Educational Research and Digital Learning", shortName: "Educational Research & Digital Learning", discipline: "Education & EdTech", issn: "2789-4101", frequency: "Monthly", accessModel: "Open Access", citeScore: null, impactFactor: null, description: "Adaptive learning systems, pedagogical assessment, and digital literacy research.", accentHex: JOURNAL_ACCENTS_BY_SLUG.jerdl, sortOrder: 1 },
  { slug: "kjmr", code: "KJMR", name: "Kavora Journal of Multidisciplinary Research", shortName: "Kavora Multidisciplinary Research", discipline: "Multidisciplinary", issn: "2789-411X", frequency: "Bi-monthly", accessModel: "Open Access", citeScore: null, impactFactor: null, description: "Cross-disciplinary breakthroughs spanning natural sciences, engineering, and society.", accentHex: JOURNAL_ACCENTS_BY_SLUG.kjmr, sortOrder: 2 },
  { slug: "jnpts", code: "JNPTS", name: "Journal of Natural Product, Therapeutics and Safety", shortName: "Natural Product, Therapeutics & Safety", discipline: "Pharmacology & Safety", issn: "2789-4128", frequency: "Bi-monthly", accessModel: "Hybrid", citeScore: null, impactFactor: null, description: "Bioactive phytochemicals, clinical toxicology, and natural therapeutic safety.", accentHex: JOURNAL_ACCENTS_BY_SLUG.jnpts, sortOrder: 3 },
  { slug: "jebls", code: "JEBLS", name: "Journal of Emerging Biomedical and Life Sciences", shortName: "Emerging Biomedical & Life Sciences", discipline: "Biomedical Sciences", issn: "2789-4136", frequency: "Monthly", accessModel: "Open Access", citeScore: null, impactFactor: null, description: "Translational biomedicine, molecular diagnostics, and cellular therapeutics.", accentHex: JOURNAL_ACCENTS_BY_SLUG.jebls, sortOrder: 4 },
  { slug: "jcsai", code: "JCSAI", name: "Journal of Computational Science, Artificial Intelligence and Innovation", shortName: "Computational Science, AI & Innovation", discipline: "Computer Science & AI", issn: "2789-4144", frequency: "Monthly", accessModel: "Open Access", citeScore: null, impactFactor: null, description: "Verifiable foundation models, high-performance computing, and trustworthy AI.", accentHex: JOURNAL_ACCENTS_BY_SLUG.jcsai, sortOrder: 5 },
  { slug: "jbmes", code: "JBMES", name: "Journal of Business, Management and Entrepreneurial Studies", shortName: "Business, Management & Entrepreneurial Studies", discipline: "Business & Management", issn: "2789-4152", frequency: "Quarterly", accessModel: "Open Access", citeScore: null, impactFactor: null, description: "Strategic management, venture ecosystems, and sustainable corporate governance.", accentHex: JOURNAL_ACCENTS_BY_SLUG.jbmes, sortOrder: 6 },
  { slug: "kjsshd", code: "KJSSHD", name: "Kavora Journal of Social Sciences, Humanities and Development", shortName: "Social Sciences, Humanities & Development", discipline: "Social Sciences", issn: "2789-4160", frequency: "Quarterly", accessModel: "Open Access", citeScore: null, impactFactor: null, description: "Global development policy, digital humanities, and urban governance.", accentHex: JOURNAL_ACCENTS_BY_SLUG.kjsshd, sortOrder: 7 },
  { slug: "apes", code: "APES", name: "Annals of Physical and Environmental Sciences", shortName: "Physical & Environmental Sciences", discipline: "Physical & Environmental", issn: "2789-4179", frequency: "Bi-monthly", accessModel: "Open Access", citeScore: null, impactFactor: null, description: "Atmospheric physics, climate modeling, hydrology, and remediation chemistry.", accentHex: JOURNAL_ACCENTS_BY_SLUG.apes, sortOrder: 8 },
  { slug: "aafsri", code: "AAFSRI", name: "Annals of Agri-Food Systems and Rural Innovation", shortName: "Agri-Food Systems & Rural Innovation", discipline: "Agri-Food & Rural", issn: "2789-4187", frequency: "Quarterly", accessModel: "Open Access", citeScore: null, impactFactor: null, description: "Precision agronomy, resilient food supply chains, and rural bioeconomy.", accentHex: JOURNAL_ACCENTS_BY_SLUG.aafsri, sortOrder: 9 },
] as const;

async function main() {
  const superAdminEmail = process.env.SUPER_ADMIN_EMAIL ?? "superadmin@kavora.org";
  const superAdminPassword = process.env.SUPER_ADMIN_PASSWORD;
  if (superAdminPassword && superAdminPassword.length < 12) {
    throw new Error("SUPER_ADMIN_PASSWORD must be at least 12 characters.");
  }

  const existingSuperAdmin = await prisma.user.findUnique({ where: { email: superAdminEmail } });
  if (!superAdminPassword && !existingSuperAdmin) {
    throw new Error("Set SUPER_ADMIN_PASSWORD before seeding the initial super-admin account.");
  }

  if (superAdminPassword) {
    await prisma.user.upsert({
      where: { email: superAdminEmail },
      update: {
        name: "Super Administrator",
        role: "SUPER_ADMIN",
        passwordHash: hashPassword(superAdminPassword),
      },
      create: {
        email: superAdminEmail,
        name: "Super Administrator",
        role: "SUPER_ADMIN",
        passwordHash: hashPassword(superAdminPassword),
      },
    });
  } else {
    await prisma.user.update({
      where: { email: superAdminEmail },
      data: { name: "Super Administrator", role: "SUPER_ADMIN" },
    });
  }

  const editor = await prisma.user.upsert({
    where: { email: "editor@kavora.org" },
    update: { passwordHash: hashPassword("KavoraEditor123!") },
    create: { email: "editor@kavora.org", name: "Dr. Adaeze Okonkwo", role: "EDITOR", passwordHash: hashPassword("KavoraEditor123!") },
  });

  await prisma.user.upsert({
    where: { email: "author@kavora.org" },
    update: { passwordHash: hashPassword("KavoraAuthor123!") },
    create: { email: "author@kavora.org", name: "Dr. Samuel Mensah", role: "AUTHOR", passwordHash: hashPassword("KavoraAuthor123!") },
  });

  for (const j of journals) {
    await prisma.journal.upsert({
      where: { slug: j.slug },
      update: { ...j, editorId: editor.id },
      create: { ...j, editorId: editor.id, tagline: null },
    });
  }

  const siteContentDefaults = [
    { key: "headerTitle", value: "Kavora ScienceDirect Portal" },
    { key: "headerDescription", value: "All 9 Peer-Reviewed Journals" },
    { key: "homeHeroSlide1Eyebrow", value: "Kavora ScienceDirect · 2026 Portfolio" },
    { key: "homeHeroSlide1Title", value: "Kavora Scientific Publishing Ltd" },
    { key: "homeHeroSlide1Subtitle", value: "Where Rigorous Science Finds Its Voice." },
    { key: "homeHeroSlide1Body", value: "Independent, peer-reviewed scholarly publishing across nine specialized journals in medicine, physical sciences, computation, and environmental research." },
    { key: "homeHeroSlide1PrimaryLabel", value: "Browse Journals" },
    { key: "homeHeroSlide1PrimaryHref", value: "/journals" },
    { key: "homeHeroSlide1SecondaryLabel", value: "Publish With Us" },
    { key: "homeHeroSlide1SecondaryHref", value: "/for-authors" },
    { key: "homeHeroSlide1PanelTitle", value: "Portfolio Snapshot" },
    { key: "homeHeroSlide1Panel1Label", value: "Peer-Reviewed Journals" },
    { key: "homeHeroSlide1Panel1Value", value: "9" },
    { key: "homeHeroSlide1Panel2Label", value: "Indexed Articles" },
    { key: "homeHeroSlide1Panel2Value", value: "14,200+" },
    { key: "homeHeroSlide1Panel3Label", value: "Median First Decision" },
    { key: "homeHeroSlide1Panel3Value", value: "28 Days" },
    { key: "homeHeroSlide2Eyebrow", value: "Special Issue · Call for Papers" },
    { key: "homeHeroSlide2Title", value: "Precision Cardiology & Biomarker-Guided Trials" },
    { key: "homeHeroSlide2Subtitle", value: "Journal of Emerging Biomedical and Life Sciences · IF 6.4 · CiteScore 9.8" },
    { key: "homeHeroSlide2Body", value: "Guest-edited by Prof. Eleanor Vance and Dr. L. K. Sorensen. Fast-track 21-day peer review for multi-center randomized clinical trials and translational biomarker studies." },
    { key: "homeHeroSlide2PrimaryLabel", value: "Visit Journal Homepage" },
    { key: "homeHeroSlide2PrimaryHref", value: "/jebls" },
    { key: "homeHeroSlide2SecondaryLabel", value: "Submit to Special Issue" },
    { key: "homeHeroSlide2SecondaryHref", value: "/for-authors" },
    { key: "homeHeroSlide2PanelTitle", value: "Issue Details" },
    { key: "homeHeroSlide2Panel1Label", value: "Submission Deadline" },
    { key: "homeHeroSlide2Panel1Value", value: "Mar 31, 2027" },
    { key: "homeHeroSlide2Panel2Label", value: "Access Model" },
    { key: "homeHeroSlide2Panel2Value", value: "Gold Open Access" },
    { key: "homeHeroSlide2Panel3Label", value: "Fast-Track Review" },
    { key: "homeHeroSlide2Panel3Value", value: "21 Days" },
    { key: "homeHeroSlide3Eyebrow", value: "Cross-Journal Collection · Open Science" },
    { key: "homeHeroSlide3Title", value: "Verifiable AI & Scientific Modeling Across Disciplines" },
    { key: "homeHeroSlide3Subtitle", value: "Computational Science, AI & Innovation × Multidisciplinary Research" },
    { key: "homeHeroSlide3Body", value: "Explore curated open-access research uniting neuro-symbolic reasoning, verifiable scientific modeling, and reproducible FAIR datasets across Kavora journals." },
    { key: "homeHeroSlide3PrimaryLabel", value: "Explore Collection" },
    { key: "homeHeroSlide3PrimaryHref", value: "/jcsai" },
    { key: "homeHeroSlide3SecondaryLabel", value: "FAIR Data Guidelines" },
    { key: "homeHeroSlide3SecondaryHref", value: "/for-authors" },
    { key: "homeHeroSlide3PanelTitle", value: "Collection Highlights" },
    { key: "homeHeroSlide3Panel1Label", value: "Curated Articles" },
    { key: "homeHeroSlide3Panel1Value", value: "48 Papers" },
    { key: "homeHeroSlide3Panel2Label", value: "Open Code & Data" },
    { key: "homeHeroSlide3Panel2Value", value: "100% FAIR" },
    { key: "homeHeroSlide3Panel3Label", value: "Participating Journals" },
    { key: "homeHeroSlide3Panel3Value", value: "3 Titles" },
    { key: "forAuthorsFAQ1", value: "How do I submit a manuscript?" },
    { key: "forAuthorsFAQ2", value: "What are the page limits?" },
    { key: "forAuthorsFAQ3", value: "How long is the review process?" },
    { key: "forEditorsFAQ1", value: "How are articles assigned to editors?" },
    { key: "forEditorsFAQ2", value: "What is the role of the editor-in-chief?" },
    { key: "forEditorsFAQ3", value: "How do I handle conflict of interest?" },
    { key: "policiesPrivacy", value: "Privacy Policy" },
    { key: "policiesTerms", value: "Terms & Conditions" },
    { key: "policiesCOPE", value: "COPE Guidelines" },
    { key: "contactFAQ1", value: "How do I contact the editorial office?" },
    { key: "contactFAQ2", value: "What is the publication timeline?" },
    { key: "contactFAQ3", value: "How do I submit a copyright form?" },
    { key: "footerCompany", value: "Kavora Publishing" },
    { key: "footerLocation", value: "123 Academic Ave, University City" },
    { key: "footerSlogan", value: "Advancing Knowledge Since 2010" },
  ];

  await prisma.siteContent.createMany({ data: siteContentDefaults });

  console.log("Seed complete:", { journals: journals.length, siteContent: siteContentDefaults.length });
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });