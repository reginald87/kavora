"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

type ContactFormProps = {
  journals: { name: string }[];
};

export function ContactForm({ journals }: ContactFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const nextErrors: Record<string, string> = {};

    if (!String(data.get("name") ?? "").trim()) nextErrors.name = "Please enter your full name.";
    const email = String(data.get("email") ?? "").trim();
    if (!email || !email.includes("@")) nextErrors.email = "Please enter a valid email address.";
    if (!String(data.get("subject") ?? "").trim()) nextErrors.subject = "Please enter a subject.";
    if (!String(data.get("message") ?? "").trim()) nextErrors.message = "Please enter your message.";
    if (!data.get("consent")) nextErrors.consent = "Please confirm consent before submitting.";

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setReference(`KAV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
      setSubmitted(true);
    }
  }

  function handleReset() {
    setErrors({});
    setSubmitted(false);
  }

  if (submitted) {
    return (
      <div role="status" className="mb-8 flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-success)]/30 bg-[var(--color-success-container)] p-6 text-[var(--color-on-success-container)]">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          <h3 className="font-serif text-xl font-semibold">Enquiry Received</h3>
        </div>
        <p className="text-sm">
          Reference number: <span className="font-mono text-xs font-medium tabular-nums">{reference}</span>
        </p>
        <p className="text-sm">
          What happens next: Your message has been logged with our support desk. A managing coordinator will reply to your email within 2 business days.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="mt-1 self-start rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
        >
          Send Another Message
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Full name *</span>
          <input
            name="name"
            type="text"
            required
            placeholder="Dr. Elena Lindqvist"
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          />
          {errors.name && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.name}</span>}
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Email *</span>
          <input
            name="email"
            type="email"
            required
            placeholder="researcher@university.edu"
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          />
          {errors.email && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.email}</span>}
        </label>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Role</span>
          <select
            name="role"
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          >
            <option value="Reader">Reader</option>
            <option value="Author">Author</option>
            <option value="Reviewer">Reviewer</option>
            <option value="Editor">Editor</option>
            <option value="Other">Other</option>
          </select>
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-sm font-semibold text-[var(--color-on-surface)]">Journal</span>
          <select
            name="journal"
            className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
          >
            <option value="General / Publisher">General / Publisher</option>
            {journals.map((j) => (
              <option key={j.name} value={j.name}>{j.name}</option>
            ))}
          </select>
        </label>
      </div>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[var(--color-on-surface)]">Subject *</span>
        <input
          name="subject"
          type="text"
          required
          placeholder="Enquiry regarding manuscript submission or institutional access"
          className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
        />
        {errors.subject && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.subject}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[var(--color-on-surface)]">Message *</span>
        <textarea
          name="message"
          rows={4}
          required
          placeholder="Provide manuscript ID, DOI, or details of your enquiry..."
          className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"
        />
        {errors.message && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.message}</span>}
      </label>

      <label className="flex flex-col gap-1">
        <span className="text-sm font-semibold text-[var(--color-on-surface)]">Attachment (optional)</span>
        <input
          type="file"
          className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-2 py-1 text-sm text-[var(--color-on-surface-muted)] file:mr-4 file:rounded-[var(--radius-button)] file:border-0 file:bg-[var(--color-primary-container)] file:px-4 file:py-1 file:text-xs file:font-semibold file:text-[var(--color-on-primary-container)]"
        />
      </label>

      <div className="flex flex-col gap-1">
        <div className="flex items-start gap-2">
          <input
            id="consent"
            name="consent"
            type="checkbox"
            required
            className="mt-1 rounded-[var(--radius-sm)] border-[var(--color-outline)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]"
          />
          <p className="text-sm text-[var(--color-on-surface-muted)]">
            <label htmlFor="consent" className="cursor-pointer">I consent to Kavora Scientific Publishing Ltd processing this enquiry in accordance with the </label>
            <Link href="/policies#privacy-policy" className="font-semibold text-[var(--color-primary)] underline">Privacy Policy</Link>.
          </p>
        </div>
        {errors.consent && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.consent}</span>}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <button
          type="submit"
          className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-8 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-on-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]"
        >
          Send Enquiry
        </button>
        <a href="mailto:info@kavora-publishing.com" className="text-sm font-semibold text-[var(--color-primary)] underline">Email info@kavora-publishing.com directly</a>
      </div>
    </form>
  );
}
