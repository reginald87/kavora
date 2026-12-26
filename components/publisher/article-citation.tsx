"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

type CitationFormat = "apa" | "bibtex";

export function ArticleCitation({
  title,
  authors,
  journalName,
  year,
  volume,
  issue,
  pages,
  doi,
}: {
  title: string;
  authors: string[];
  journalName: string;
  year: number | null;
  volume: number | null;
  issue: number | null;
  pages: string | null;
  doi: string | null;
}) {
  const [format, setFormat] = useState<CitationFormat>("apa");
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState("");
  const apaAuthors = authors.length < 2
    ? authors.join("")
    : `${authors.slice(0, -1).join(", ")}${authors.length > 2 ? "," : ""} & ${authors.at(-1)}`;
  const bibtexAuthors = authors.join(" and ");
  const volumeAndIssue = volume === null
    ? null
    : issue === null
      ? `${volume}`
      : `${volume}(${issue})`;
  const publicationDetails = [
    volumeAndIssue,
    pages,
  ].filter(Boolean).join(", ");
  const doiUrl = doi ? `https://doi.org/${doi.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, "")}` : "";
  const apa = `${apaAuthors || "Author not recorded"} (${year ?? "n.d."}). ${title}. ${journalName}${publicationDetails ? `, ${publicationDetails}` : ""}.${doiUrl ? ` ${doiUrl}` : ""}`;
  const citationKey = `${authors[0]?.split(/\s+/).at(-1)?.replace(/[^a-z0-9]/gi, "") || "article"}${year ?? "nd"}${title.split(/\s+/)[0]?.replace(/[^a-z0-9]/gi, "") || ""}`.toLowerCase();
  const bibtex = `@article{${citationKey},\n  title = {${title}},\n  author = {${bibtexAuthors || "Author not recorded"}},\n  journal = {${journalName}},\n  year = {${year ?? ""}}${volume === null ? "" : `,\n  volume = {${volume}}`}${issue === null ? "" : `,\n  number = {${issue}}`}${pages ? `,\n  pages = {${pages}}` : ""}${doi ? `,\n  doi = {${doi}}` : ""}\n}`;
  const citation = format === "apa" ? apa : bibtex;

  async function copyCitation() {
    setCopyError("");
    try {
      await navigator.clipboard.writeText(citation);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
      setCopyError("Clipboard access is unavailable. Select and copy the citation above.");
    }
  }

  return (
    <section className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5 shadow-[var(--shadow-card)]">
      <h2 className="font-serif text-lg font-semibold text-[var(--color-primary)]">Cite this article</h2>
      <div className="mt-4 flex gap-2" aria-label="Citation format">
        <button
          type="button"
          aria-pressed={format === "apa"}
          onClick={() => setFormat("apa")}
          className={`rounded-[var(--radius-button)] px-3 py-1.5 text-xs font-semibold ${format === "apa" ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]" : "border border-[var(--color-outline-variant)] text-[var(--color-on-surface-muted)]"}`}
        >
          APA 7
        </button>
        <button
          type="button"
          aria-pressed={format === "bibtex"}
          onClick={() => setFormat("bibtex")}
          className={`rounded-[var(--radius-button)] px-3 py-1.5 text-xs font-semibold ${format === "bibtex" ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]" : "border border-[var(--color-outline-variant)] text-[var(--color-on-surface-muted)]"}`}
        >
          BibTeX
        </button>
      </div>
      <pre className="mt-3 whitespace-pre-wrap break-words rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] p-3 font-mono text-xs leading-5 text-[var(--color-on-surface)]">
        {citation}
      </pre>
      <button
        type="button"
        onClick={copyCitation}
        className="mt-3 inline-flex min-h-10 w-full items-center justify-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]"
      >
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy citation"}
      </button>
      {copyError && <p className="mt-2 text-xs text-[var(--color-error)]" role="alert">{copyError}</p>}
    </section>
  );
}
