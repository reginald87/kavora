import { z } from "zod";

export const userRoleSchema = z.enum(["AUTHOR", "EDITOR", "ADMIN", "SUPER_ADMIN"]);
export const articleStatusSchema = z.enum(["DRAFT", "SUBMITTED", "UNDER_REVIEW", "ACCEPTED", "READY_FOR_PRODUCTION", "PUBLISHED"]);
export const issueStatusSchema = z.enum(["DRAFT", "PUBLISHED"]);
export const articleTypeSchema = z.enum(["RESEARCH", "REVIEW", "CASE_STUDY", "SHORT_COMMUNICATION", "EDITORIAL"]);

export const contactFormSchema = z.object({
  name: z.string().min(2).max(120),
  email: z.string().email(),
  subject: z.string().min(2).max(200),
  message: z.string().min(10).max(5000),
});

export type ContactFormInput = z.infer<typeof contactFormSchema>;
