import Link from "next/link";
import { cacheLife } from "next/cache";
import { getJournalBySlug, getJournals } from "@/lib/queries/journals";
import { getSiteContentMap } from "@/lib/queries/site-content";

async function getCurrentYear() {
  "use cache";
  cacheLife("max");
  return new Date().getFullYear();
}


const legalLinks = [
  { label: "Contact Us", href: "/contact" },
  { label: "Publication Ethics (COPE)", href: "/policies#cope-ethics" },
  { label: "Privacy Policy", href: "/policies#privacy-policy" },
  { label: "Terms of Use", href: "/policies#terms-of-use" },
  { label: "Accessibility Statement", href: "/policies#accessibility-statement" },
];

export async function SiteFooter({ journalSlug }: { journalSlug?: string }) {
  const [journals, journal, siteContent] = await Promise.all([
    getJournals(),
    journalSlug ? getJournalBySlug(journalSlug) : Promise.resolve(null),
    getSiteContentMap(),
  ]);
  const col1 = journals.slice(0, 5);
  const col2 = journals.slice(5);
  const company = siteContent.footerCompany || "Kavora Scientific Publishing Ltd";
  const slogan = siteContent.footerSlogan || "Where Rigorous Science Finds Its Voice.";
  const location = siteContent.footerLocation || "London · Zurich · Boston";

  return (
    <footer className="mt-auto border-t border-[var(--color-outline-variant)] bg-[var(--color-primary)] text-[var(--color-on-primary)]">
      <div className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-white/20 pb-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-2">
            <span className="font-serif text-xl font-semibold text-[var(--color-on-primary)]">{company}</span>
            <p className="text-sm text-[var(--color-on-primary)]/80">{slogan}</p>
            <p className="mt-2 text-sm text-[var(--color-on-primary)]/70">{location}</p>
          </div>

          <div className="flex flex-col gap-1">
            <span className="mb-1 text-sm font-semibold text-[var(--color-accent)]">Journals</span>
            {col1.map((j) => (
              <Link key={j.slug} href={`/${j.slug}`} className="text-sm text-[var(--color-on-primary)]/85 hover:text-[var(--color-on-primary)] hover:underline">
                {j.name}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <span className="mb-1 text-sm font-semibold text-[var(--color-accent)]">More Journals</span>
            {col2.map((j) => (
              <Link key={j.slug} href={`/${j.slug}`} className="text-sm text-[var(--color-on-primary)]/85 hover:text-[var(--color-on-primary)] hover:underline">
                {j.name}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-1">
            <span className="mb-1 text-sm font-semibold text-[var(--color-accent)]">Governance &amp; Legal</span>
            {legalLinks.map((l) => (
              <Link key={l.label} href={l.href} className="text-sm text-[var(--color-on-primary)]/85 hover:text-[var(--color-on-primary)] hover:underline">
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 pt-6 md:flex-row md:items-center">
        {journal && journal.indexingServices.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-semibold text-[var(--color-on-primary)]/70">Indexed in:</span>
            {journal.indexingServices.map((service) => (
              <span key={service.id} className="rounded-[4px] border border-white/30 px-2 py-1 font-mono text-xs text-[var(--color-on-primary)]">
                {service.name}
              </span>
            ))}
          </div>
        )}
        <p className="text-sm tabular-nums text-[var(--color-on-primary)]/75">&copy; {await getCurrentYear()} Kavora Scientific Publishing Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
