"use client";

import { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

type ContactFormProps = {
  journals: { name: string }[];
  labels: {
    name: string; email: string; role: string; journal: string; subject: string; message: string; attachment: string; consent: string; privacy: string; submit: string; directEmail: string; successTitle: string; successBody: string; sendAnother: string;
    required: string; referenceLabel: string; generalOption: string;
    roleReader: string; roleAuthor: string; roleReviewer: string; roleEditor: string; roleOther: string;
  };
};

export function ContactForm({ journals, labels }: ContactFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const [reference, setReference] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const nextErrors: Record<string, string> = {};
    if (!String(data.get("name") ?? "").trim()) nextErrors.name = labels.required;
    const email = String(data.get("email") ?? "").trim();
    if (!email || !email.includes("@")) nextErrors.email = labels.required;
    if (!String(data.get("subject") ?? "").trim()) nextErrors.subject = labels.required;
    if (!String(data.get("message") ?? "").trim()) nextErrors.message = labels.required;
    if (!data.get("consent")) nextErrors.consent = labels.required;
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length === 0) {
      setReference(`KAV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
      setSubmitted(true);
    }
  }

  function handleReset() { setErrors({}); setSubmitted(false); }

  if (submitted) {
    return (
      <div role="status" className="mb-8 flex flex-col gap-3 rounded-[var(--radius-card)] border border-[var(--color-success)]/30 bg-[var(--color-success-container)] p-6 text-[var(--color-on-success-container)]">
        <div className="flex items-center gap-2"><CheckCircle2 className="h-6 w-6" aria-hidden="true" /><h3 className="font-serif text-xl font-semibold">{labels.successTitle}</h3></div>
        <p className="text-sm">{labels.referenceLabel}: <span className="font-mono text-xs font-medium tabular-nums">{reference}</span></p>
        <p className="text-sm">{labels.successBody}</p>
        <button type="button" onClick={handleReset} className="mt-1 self-start rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] hover:bg-[var(--color-primary-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">{labels.sendAnother}</button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1"><span className="text-sm font-semibold text-[var(--color-on-surface)]">{labels.name}</span><input name="name" type="text" required className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />{errors.name && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.name}</span>}</label>
        <label className="flex flex-col gap-1"><span className="text-sm font-semibold text-[var(--color-on-surface)]">{labels.email}</span><input name="email" type="email" required className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />{errors.email && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.email}</span>}</label>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1"><span className="text-sm font-semibold text-[var(--color-on-surface)]">{labels.role}</span><select name="role" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"><option value="Reader">{labels.roleReader}</option><option value="Author">{labels.roleAuthor}</option><option value="Reviewer">{labels.roleReviewer}</option><option value="Editor">{labels.roleEditor}</option><option value="Other">{labels.roleOther}</option></select></label>
        <label className="flex flex-col gap-1"><span className="text-sm font-semibold text-[var(--color-on-surface)]">{labels.journal}</span><select name="journal" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20"><option value="General / Publisher">{labels.generalOption}</option>{journals.map((j) => (<option key={j.name} value={j.name}>{j.name}</option>))}</select></label>
      </div>
      <label className="flex flex-col gap-1"><span className="text-sm font-semibold text-[var(--color-on-surface)]">{labels.subject}</span><input name="subject" type="text" required className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />{errors.subject && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.subject}</span>}</label>
      <label className="flex flex-col gap-1"><span className="text-sm font-semibold text-[var(--color-on-surface)]">{labels.message}</span><textarea name="message" rows={4} required className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline)] bg-[var(--color-surface-card)] px-4 py-2 text-sm text-[var(--color-on-surface)] focus:border-[var(--color-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]/20" />{errors.message && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.message}</span>}</label>
      <label className="flex flex-col gap-1"><span className="text-sm font-semibold text-[var(--color-on-surface)]">{labels.attachment}</span><input type="file" className="w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-2 py-1 text-sm text-[var(--color-on-surface-muted)] file:mr-4 file:rounded-[var(--radius-button)] file:border-0 file:bg-[var(--color-primary-container)] file:px-4 file:py-1 file:text-xs file:font-semibold file:text-[var(--color-on-primary-container)]" /></label>
      <div className="flex flex-col gap-1"><div className="flex items-start gap-2"><input id="consent" name="consent" type="checkbox" required className="mt-1 rounded-[var(--radius-sm)] border-[var(--color-outline)] text-[var(--color-primary)] focus:ring-[var(--color-primary)]" /><p className="text-sm text-[var(--color-on-surface-muted)]"><label htmlFor="consent" className="cursor-pointer">{labels.consent} </label><Link href="/policies#privacy-policy" className="font-semibold text-[var(--color-primary)] underline">{labels.privacy}</Link>.</p></div>{errors.consent && <span role="alert" className="text-sm text-[var(--color-error)]">{errors.consent}</span>}</div>
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1"><button type="submit" className="inline-flex min-h-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary)] px-8 py-2 text-sm font-semibold text-[var(--color-on-primary)] transition-colors hover:bg-[var(--color-accent)] hover:text-[var(--color-on-accent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring-focus)]">{labels.submit}</button><a href="mailto:info@kavora-publishing.com" className="text-sm font-semibold text-[var(--color-primary)] underline">{labels.directEmail}</a></div>
    </form>
  );
}
