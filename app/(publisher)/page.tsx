import Link from "next/link";
import { FileEdit, Gavel } from "lucide-react";
import { getJournals } from "@/lib/queries/journals";
import { getLatestPublishedArticles } from "@/lib/queries/articles";
import { HomeHero } from "@/components/publisher/home-hero";
import { JournalsCarousel } from "@/components/publisher/journals-carousel";
import { ArticlesCarousel } from "@/components/publisher/articles-carousel";
import { Button } from "@/components/ui/button";

export default async function PublisherHomePage() {
  const [journals, articles] = await Promise.all([getJournals(), getLatestPublishedArticles(6)]);

  return (
    <>
      <HomeHero />

      <section aria-label="Publisher metrics" className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 md:px-6 lg:grid-cols-4 lg:px-8">
          {[
            { value: "9 Journals", label: "Peer-reviewed international titles" },
            { value: "14,200+", label: "Indexed research articles" },
            { value: "28 Days", label: "Median time to first decision" },
            { value: "100% COPE", label: "FAIR data & ethical compliance" },
          ].map((m) => (
            <div key={m.label} className="flex flex-col">
              <span className="font-serif text-2xl font-bold tabular-nums text-[var(--color-primary)]">{m.value}</span>
              <span className="text-sm text-[var(--color-on-surface-muted)]">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      <JournalsCarousel journals={journals} />
      <ArticlesCarousel articles={articles} />

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8">
            <div className="flex flex-col gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]">
                <FileEdit className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">For Authors</h2>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">
                Transparent double-blind peer review, 28-day median first decision, LaTeX and Word templates, and FAIR data-sharing support across all nine journals.
              </p>
            </div>
            <div>
              <Button asChild>
                <Link href="/for-authors">Author Guidelines</Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8">
            <div className="flex flex-col gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-accent-container)] text-[var(--color-on-accent-container)]">
                <Gavel className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">For Editors</h2>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">
                COPE-aligned editorial governance, dedicated managing-editor support, automated similarity screening, and streamlined reviewer assignment tools.
              </p>
            </div>
            <div>
              <Button asChild variant="outline">
                <Link href="/for-editors">Editorial Resources</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}