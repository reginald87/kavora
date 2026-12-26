"use client";

import { useRef, useState, type KeyboardEvent, type ReactNode } from "react";

type JournalManagementTab = {
  id: string;
  label: string;
  description: string;
  content: ReactNode;
};

export function JournalManagementTabs({
  tabs,
}: {
  tabs: JournalManagementTab[];
}) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.id ?? "");
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  function handleTabKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = tabs.length - 1;
    if (nextIndex === null) return;

    event.preventDefault();
    const nextTab = tabs[nextIndex];
    if (!nextTab) return;
    setActiveTab(nextTab.id);
    tabRefs.current[nextIndex]?.focus();
  }

  return (
    <section className="mt-6">
      <div className="sticky top-[73px] z-10 -mx-4 border-y border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-4 py-3 md:-mx-8 md:px-8">
        <div role="tablist" aria-label="Journal management areas" className="flex gap-2 overflow-x-auto">
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(element) => { tabRefs.current[index] = element; }}
              id={`journal-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              aria-controls={`journal-panel-${tab.id}`}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
              className={`shrink-0 rounded-[var(--radius-button)] px-4 py-2 text-sm font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]"
                  : "bg-[var(--color-surface-card)] text-[var(--color-on-surface-muted)] hover:bg-[var(--color-surface-subtle)]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`journal-panel-${tab.id}`}
          role="tabpanel"
          aria-labelledby={`journal-tab-${tab.id}`}
          hidden={activeTab !== tab.id}
          tabIndex={0}
          className="pt-2"
        >
          <div className="mb-4 rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-5 py-4">
            <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{tab.label}</h2>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{tab.description}</p>
          </div>
          {tab.content}
        </div>
      ))}
    </section>
  );
}
