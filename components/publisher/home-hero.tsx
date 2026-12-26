"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";

export type HeroSlide = {
  eyebrow: string;
  title: string;
  subtitle: string;
  body: string;
  primary: { label: string; href: string };
  secondary: { label: string; href: string };
  panelTitle: string;
  panel: [string, string][];
};

export function HomeHero({ slides, searchPlaceholder, searchButton }: { slides: HeroSlide[]; searchPlaceholder: string; searchButton: string }) {
  const [index, setIndex] = useState(0);
  const safe = slides.length > 0 ? slides : [{ eyebrow: "", title: "", subtitle: "", body: "", primary: { label: "Browse", href: "/journals" }, secondary: { label: "Submit", href: "/for-authors" }, panelTitle: "", panel: [] as [string, string][] }];
  const s = safe[index % safe.length];
  const go = (n: number) => setIndex((n + safe.length) % safe.length);

  return (
    <section aria-label="Featured publisher highlights" className="relative border-b border-[var(--color-outline-variant)] bg-[var(--color-primary)] py-8 text-[var(--color-on-primary)] lg:py-12">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 md:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-1" role="group" aria-label="Hero banner slide pagination">
            {safe.map((_, i) => (
              <button
                key={i}
                type="button"
                aria-label={`Banner slide ${i + 1}`}
                aria-current={i === index % safe.length ? "true" : undefined}
                onClick={() => setIndex(i)}
                className={`h-2 rounded-full transition-all ${i === index % safe.length ? "w-6 bg-[var(--color-accent)]" : "w-2.5 bg-white/30 hover:bg-white/60"}`}
              />
            ))}
          </div>
          <div className="flex items-center gap-1">
            <button type="button" aria-label="Previous banner slide" onClick={() => go((index % safe.length) - 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-white/25 bg-white/10 text-[var(--color-on-primary)] transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]">
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button type="button" aria-label="Next banner slide" onClick={() => go((index % safe.length) + 1)} className="inline-flex h-10 w-10 items-center justify-center rounded-[var(--radius-button)] border border-white/25 bg-white/10 text-[var(--color-on-primary)] transition-colors hover:bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-accent)]">
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="flex flex-col gap-4 lg:col-span-8">
            {s.eyebrow ? <span className="inline-flex w-fit items-center rounded-[4px] bg-[var(--color-accent-container)] px-2 py-1 text-xs font-semibold text-[var(--color-on-accent-container)]">{s.eyebrow}</span> : null}
            <h1 className="font-serif text-[30px] font-bold leading-[38px] tracking-tight text-[var(--color-on-primary)] md:text-[44px] md:leading-[52px]">{s.title}</h1>
            {s.subtitle ? <p className="font-serif text-xl font-semibold leading-8 text-[var(--color-accent)] md:text-2xl">{s.subtitle}</p> : null}
            {s.body ? <p className="max-w-prose text-base leading-7 text-[var(--color-on-primary)]/90">{s.body}</p> : null}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <Button asChild className="bg-[var(--color-surface-card)] text-[var(--color-primary)] hover:bg-[var(--color-surface-subtle)]">
                <Link href={s.primary.href}>{s.primary.label}<ArrowRight className="h-4 w-4" aria-hidden="true" /></Link>
              </Button>
              <Link href={s.secondary.href} className="px-1 py-1 text-sm font-semibold text-[var(--color-on-primary)]/90 underline-offset-4 hover:text-[var(--color-accent)] hover:underline">
                {s.secondary.label}
              </Link>
            </div>
          </div>

          <div className="flex flex-col gap-4 rounded-[var(--radius-card)] border border-white/20 bg-[var(--color-primary-hover)] p-6 lg:col-span-4">
            {s.panelTitle ? <span className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-primary)]/90">{s.panelTitle}</span> : null}
            <div className="flex flex-col gap-2">
              {s.panel.map(([label, value], i) => (
                <div key={`${label}-${i}`} className={`flex items-baseline justify-between ${i < s.panel.length - 1 ? "border-b border-white/15 pb-2" : ""}`}>
                  <span className="text-sm text-[var(--color-on-primary)]/85">{label}</span>
                  <span className="font-serif text-lg font-semibold tabular-nums text-[var(--color-on-primary)]">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="border-t border-white/15 pt-4">
          <form action="/search" method="get" className="flex max-w-4xl flex-col gap-2 sm:flex-row">
            <label htmlFor="hero-search" className="sr-only">{searchPlaceholder}</label>
            <div className="relative flex flex-1 items-center">
              <Search className="pointer-events-none absolute left-4 h-5 w-5 text-[var(--color-on-surface-muted)]" aria-hidden="true" />
              <input id="hero-search" type="search" name="q" placeholder={searchPlaceholder} className="h-12 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] py-3 pl-11 pr-4 text-base text-[var(--color-on-surface)] placeholder:text-[var(--color-on-surface-muted)] focus:border-[var(--color-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--color-accent)]" />
            </div>
            <Button type="submit" variant="accent" size="lg" className="h-12 shrink-0 px-8">{searchButton}</Button>
          </form>
        </div>
      </div>
    </section>
  );
}