import "server-only";

import nodemailer from "nodemailer";

export class EmailConfigurationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "EmailConfigurationError";
  }
}

type ReviewerInvitationEmail = {
  recipientEmail: string;
  reviewerName: string;
  journalName: string;
  manuscriptTitle: string;
  dueDate: string;
  hasReviewerAccount: boolean;
};

type ManuscriptStageEmail = {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  heading: string;
  message: string;
  manuscriptTitle: string;
  journalName?: string;
  actionUrlPath?: string;
  actionLabel?: string;
};

function requiredEnvironmentValue(name: string) {
  const value = process.env[name]?.trim();
  if (!value) throw new EmailConfigurationError(`Configure ${name} in the server environment to send email.`);
  return value;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

type ContactReplyEmail = {
  recipientEmail: string;
  recipientName: string;
  subject: string;
  originalSubject: string;
  originalMessage: string;
  replyMessage: string;
  senderName: string;
  contextLabel: string;
};

function buildTransport(purpose: string) {
  const host = requiredEnvironmentValue("SMTP_HOST");
  const from = requiredEnvironmentValue("SMTP_FROM");
  const portValue = process.env.SMTP_PORT?.trim() || "587";
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new EmailConfigurationError("SMTP_PORT must be an integer between 1 and 65535.");
  }
  const secureValue = process.env.SMTP_SECURE?.trim().toLowerCase();
  if (secureValue && secureValue !== "true" && secureValue !== "false") {
    throw new EmailConfigurationError('SMTP_SECURE must be "true" or "false".');
  }
  const secure = secureValue ? secureValue === "true" : port === 465;
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;
  if (Boolean(user) !== Boolean(password)) {
    throw new EmailConfigurationError("Set both SMTP_USER and SMTP_PASSWORD, or leave both empty for an unauthenticated relay.");
  }
  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: process.env.NODE_ENV === "production" && !secure,
    auth: user && password ? { user, pass: password } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });
  return { transport, from, purpose };
}

export async function sendContactReplyEmail(input: ContactReplyEmail) {
  const { transport, from } = buildTransport("send contact replies");
  const text = [
    `Hello ${input.recipientName},`,
    "",
    input.replyMessage,
    "",
    `From: ${input.senderName}`,
    `${input.contextLabel}`,
    "",
    `Original subject: ${input.originalSubject}`,
    "Original message:",
    input.originalMessage,
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a">
      <p>Hello ${escapeHtml(input.recipientName)},</p>
      <p style="white-space:pre-wrap">${escapeHtml(input.replyMessage)}</p>
      <p><strong>From:</strong> ${escapeHtml(input.senderName)}<br>${escapeHtml(input.contextLabel)}</p>
      <hr style="border:none;border-top:1px solid #ddd;margin:16px 0" />
      <p style="font-size:12px;color:#555"><strong>Original subject:</strong> ${escapeHtml(input.originalSubject)}</p>
      <p style="font-size:12px;color:#555;white-space:pre-wrap">${escapeHtml(input.originalMessage)}</p>
    </div>`;
  try {
    const result = await transport.sendMail({
      from,
      to: input.recipientEmail,
      replyTo: process.env.SMTP_REPLY_TO?.trim() || undefined,
      subject: input.subject,
      text,
      html,
    });
    const accepted = result.accepted.some((address) => address.toLowerCase() === input.recipientEmail.toLowerCase());
    if (!accepted) throw new Error("SMTP server did not accept the recipient.");
  } finally {
    transport.close();
  }
}


async function sendTransactionalEmail({
  recipientEmail,
  subject,
  text,
  html,
}: { recipientEmail: string; subject: string; text: string; html: string; }) {
  const { transport, from } = buildTransport("send transactional email");
  try {
    const result = await transport.sendMail({
      from,
      to: recipientEmail,
      replyTo: process.env.SMTP_REPLY_TO?.trim() || undefined,
      subject,
      text,
      html,
    });
    const accepted = result.accepted.some((address) => address.toLowerCase() === recipientEmail.toLowerCase());
    if (!accepted) throw new Error("SMTP server did not accept the recipient.");
  } finally {
    transport.close();
  }
}

function appUrl(path: string) {
  const appBaseUrl = requiredEnvironmentValue("APP_BASE_URL");
  let baseUrl: URL;
  try { baseUrl = new URL(appBaseUrl); } catch { throw new EmailConfigurationError("APP_BASE_URL must be an absolute HTTP or HTTPS URL."); }
  if ((baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") || (process.env.NODE_ENV === "production" && baseUrl.protocol !== "https:")) {
    throw new EmailConfigurationError("APP_BASE_URL must use HTTPS in production.");
  }
  return new URL(path, baseUrl).toString();
}

export async function sendManuscriptStageEmail(input: ManuscriptStageEmail) {
  const greeting = `Hello ${input.recipientName},`;
  const actionUrl = input.actionUrlPath ? appUrl(input.actionUrlPath) : null;
  const text = [
    greeting, "", input.message, "",
    `Manuscript: ${input.manuscriptTitle}`,
    input.journalName ? `Journal: ${input.journalName}` : null,
    actionUrl ? `${input.actionLabel ?? "View details"}: ${actionUrl}` : null,
    "", "Thank you,", "Kavora Journals",
  ].filter((v): v is string => Boolean(v)).join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a">
      <p>${escapeHtml(greeting)}</p>
      <p style="white-space:pre-wrap">${escapeHtml(input.message)}</p>
      <p><strong>Manuscript:</strong> ${escapeHtml(input.manuscriptTitle)}${input.journalName ? `<br><strong>Journal:</strong> ${escapeHtml(input.journalName)}` : ""}</p>
      ${actionUrl ? `<p><a href="${escapeHtml(actionUrl)}">${escapeHtml(input.actionLabel ?? "View details")}</a></p>` : ""}
      <p>Thank you,<br>Kavora Journals</p>
    </div>`;
  await sendTransactionalEmail({ recipientEmail: input.recipientEmail, subject: input.subject, text, html });
}

export async function sendReviewerInvitationEmail({
  recipientEmail,
  reviewerName,
  journalName,
  manuscriptTitle,
  dueDate,
  hasReviewerAccount,
}: ReviewerInvitationEmail) {
  const host = requiredEnvironmentValue("SMTP_HOST");
  const from = requiredEnvironmentValue("SMTP_FROM");
  const appBaseUrl = requiredEnvironmentValue("APP_BASE_URL");
  const portValue = process.env.SMTP_PORT?.trim() || "587";
  const port = Number(portValue);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new EmailConfigurationError("SMTP_PORT must be an integer between 1 and 65535.");
  }

  const secureValue = process.env.SMTP_SECURE?.trim().toLowerCase();
  if (secureValue && secureValue !== "true" && secureValue !== "false") {
    throw new EmailConfigurationError('SMTP_SECURE must be "true" or "false".');
  }
  const secure = secureValue ? secureValue === "true" : port === 465;
  const user = process.env.SMTP_USER?.trim();
  const password = process.env.SMTP_PASSWORD;
  if (Boolean(user) !== Boolean(password)) {
    throw new EmailConfigurationError("Set both SMTP_USER and SMTP_PASSWORD, or leave both empty for an unauthenticated relay.");
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(appBaseUrl);
  } catch {
    throw new EmailConfigurationError("APP_BASE_URL must be an absolute HTTP or HTTPS URL.");
  }
  if (
    (baseUrl.protocol !== "http:" && baseUrl.protocol !== "https:") ||
    (process.env.NODE_ENV === "production" && baseUrl.protocol !== "https:")
  ) {
    throw new EmailConfigurationError("APP_BASE_URL must use HTTPS in production.");
  }

  const reviewUrl = new URL("/reviewer", baseUrl).toString();
  const greeting = `Hello ${reviewerName},`;
  const actionText = hasReviewerAccount
    ? `Sign in to your reviewer workspace to view and respond to the invitation: ${reviewUrl}`
    : "Please reply to this email to accept or decline. The editorial office will record your response.";
  const text = [
    greeting,
    "",
    `You are invited to review a manuscript for ${journalName}.`,
    `Manuscript: ${manuscriptTitle}`,
    `Review due: ${dueDate}`,
    "",
    actionText,
    "",
    "Thank you,",
    "Kavora Journals",
  ].join("\n");
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#1a1a1a">
      <p>${escapeHtml(greeting)}</p>
      <p>You are invited to review a manuscript for <strong>${escapeHtml(journalName)}</strong>.</p>
      <p><strong>Manuscript:</strong> ${escapeHtml(manuscriptTitle)}<br>
      <strong>Review due:</strong> ${escapeHtml(dueDate)}</p>
      <p>${hasReviewerAccount
        ? `<a href="${escapeHtml(reviewUrl)}">Sign in to your reviewer workspace to view and respond to the invitation</a>`
        : "Please reply to this email to accept or decline. The editorial office will record your response."}</p>
      <p>Thank you,<br>Kavora Journals</p>
    </div>`;

  const transport = nodemailer.createTransport({
    host,
    port,
    secure,
    requireTLS: process.env.NODE_ENV === "production" && !secure,
    auth: user && password ? { user, pass: password } : undefined,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 20_000,
  });

  try {
    const result = await transport.sendMail({
      from,
      to: recipientEmail,
      replyTo: process.env.SMTP_REPLY_TO?.trim() || undefined,
      subject: "Kavora journal review invitation",
      text,
      html,
    });
    const accepted = result.accepted.some((address) =>
      address.toLowerCase() === recipientEmail.toLowerCase(),
    );
    if (!accepted) throw new Error("SMTP server did not accept the reviewer recipient.");
  } finally {
    transport.close();
  }
}
