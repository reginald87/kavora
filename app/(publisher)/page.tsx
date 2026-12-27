import Link from "next/link";
import { Suspense } from "react";
import { FileEdit, Gavel } from "lucide-react";
import { getJournals } from "@/lib/queries/journals";
import { getLatestPublishedArticles, getPublishedArticleCount } from "@/lib/queries/articles";
import { getSiteContentMap } from "@/lib/queries/site-content";
import { HomeHero, type HeroSlide } from "@/components/publisher/home-hero";
import { JournalsCarousel } from "@/components/publisher/journals-carousel";
import { ArticlesCarousel } from "@/components/publisher/articles-carousel";
import { Button } from "@/components/ui/button";

async function PublisherHomeContent() {
  const [journals, articles, content, articleCount] = await Promise.all([
    getJournals(),
    getLatestPublishedArticles(6),
    getSiteContentMap(),
    getPublishedArticleCount(),
  ]);

  const metrics = [
    { value: `${journals.length} ${journals.length === 1 ? "Journal" : "Journals"}`, label: content.homeMetricJournalsLabel },
    { value: articleCount.toLocaleString("en-US"), label: content.homeMetricArticlesLabel },
    { value: content.homeMetricDecisionValue, label: content.homeMetricDecisionLabel },
    { value: content.homeMetricComplianceValue, label: content.homeMetricComplianceLabel },
  ];

  const slides: HeroSlide[] = [1, 2, 3].map((n) => {
    const g = (k: string) => content[`${`homeHeroSlide${n}`}${k}` as keyof typeof content] || "";
    return {
      eyebrow: g("Eyebrow"),
      title: g("Title"),
      subtitle: g("Subtitle"),
      body: g("Body"),
      primary: { label: g("PrimaryLabel"), href: g("PrimaryHref") || "/journals" },
      secondary: { label: g("SecondaryLabel"), href: g("SecondaryHref") || "/for-authors" },
      panelTitle: g("PanelTitle"),
      panel: [
        [g("Panel1Label"), g("Panel1Value")],
        [g("Panel2Label"), g("Panel2Value")],
        [g("Panel3Label"), g("Panel3Value")],
      ].filter(([l, v]) => l || v) as [string, string][],
    };
  }).filter((s) => s.title || s.body || s.eyebrow);

  if (slides[0]) {
    slides[0] = {
      ...slides[0],
      panel: slides[0].panel.map(([label, value]) => {
        if (value) return [label, value];
        const l = label.toLowerCase();
        if (l.includes("journal")) return [label, String(journals.length)];
        if (l.includes("article")) return [label, articleCount.toLocaleString("en-US")];
        return [label, value];
      }),
    };
  }

  return (
    <>
      <HomeHero slides={slides} searchPlaceholder={content.homeHeroSearchPlaceholder} searchButton={content.homeHeroSearchButton} />

      <section aria-label="Publisher metrics" className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)]">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 py-6 md:px-6 lg:grid-cols-4 lg:px-8">
          {metrics.map((m) => (
            <div key={m.label} className="flex flex-col">
              <span className="font-serif text-2xl font-bold tabular-nums text-[var(--color-primary)]">{m.value}</span>
              <span className="text-sm text-[var(--color-on-surface-muted)]">{m.label}</span>
            </div>
          ))}
        </div>
      </section>

      <JournalsCarousel journals={journals} title={content.homeJournalsTitle} subtitle={content.homeJournalsSubtitle} directoryLabel={content.homeJournalsDirectory} />
      <ArticlesCarousel articles={articles} title={content.homeArticlesTitle} subtitle={content.homeArticlesSubtitle} searchLabel={content.homeArticlesSearch} emptyLabel={content.homeArticlesEmpty} />

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-6 md:grid-cols-2">
          <div className="flex flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8">
            <div className="flex flex-col gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]">
                <FileEdit className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{content.homeAuthorCardTitle}</h2>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{content.homeAuthorCardBody}</p>
            </div>
            <div>
              <Button asChild>
                <Link href="/for-authors">{content.homeAuthorCardCta}</Link>
              </Button>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-8">
            <div className="flex flex-col gap-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] bg-[var(--color-accent-container)] text-[var(--color-on-accent-container)]">
                <Gavel className="h-5 w-5" aria-hidden="true" />
              </div>
              <h2 className="font-serif text-2xl font-semibold text-[var(--color-primary)]">{content.homeEditorCardTitle}</h2>
              <p className="text-sm leading-6 text-[var(--color-on-surface-muted)]">{content.homeEditorCardBody}</p>
            </div>
            <div>
              <Button asChild variant="outline">
                <Link href="/for-editors">{content.homeEditorCardCta}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

export default function PublisherHomePage() {
  return (
    <Suspense fallback={<div className="min-h-[60vh]" />}>
      <PublisherHomeContent />
    </Suspense>
  );
}
