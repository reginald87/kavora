export function cmsSidebarLabels(c?: Record<string, string> | null) {
  const v = c ?? {};
  return {
    workspace: v.cmsWorkspaceLabel,
    websiteContent: v.cmsWebsiteContentLabel,
    administration: v.cmsAdministrationLabel,
    overview: v.cmsOverviewLabel,
    manuscripts: v.cmsManuscriptsLabel,
    articles: v.cmsPublishedArticlesLabel || "Published articles",
    publisherPages: v.cmsPublisherPagesLabel,
    contactMessages: v.cmsContactMessagesLabel,
    journalPages: v.cmsJournalPagesLabel,
    people: v.cmsPeopleLabel,
    finance: v.cmsFinanceLabel,
    systemLog: v.cmsSystemLogLabel,
    viewPublicPortal: v.cmsViewPublicPortalLabel,
    signOut: v.cmsSignOutLabel,
    brandTitle: v.cmsBrandTitle,
    brandSubtitle: v.cmsBrandSubtitle,
    navLabel: v.cmsNavLabel,
  };
}
