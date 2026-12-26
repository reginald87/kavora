export type UserRole = "AUTHOR" | "EDITOR" | "ADMIN" | "SUPER_ADMIN";
export type ArticleStatus = "DRAFT" | "SUBMITTED" | "UNDER_REVIEW" | "ACCEPTED" | "PUBLISHED";
export type IssueStatus = "DRAFT" | "PUBLISHED";
export type ArticleType = "RESEARCH" | "REVIEW" | "CASE_STUDY" | "SHORT_COMMUNICATION" | "EDITORIAL";

export interface NavItem {
  label: string;
  href: string;
}
