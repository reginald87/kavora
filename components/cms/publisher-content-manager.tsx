"use client";

import { useActionState, useState } from "react";
import { useRouter } from "next/navigation";
import { updateSiteContentAction, type SiteContentActionState } from "@/app/actions/cms";

type ContentItem = { key: string; label: string; description?: string; multiline?: boolean; value: string | null };

type ContentGroup = { title: string; description: string; items: ContentItem[] };

function ContentField({ item }: { item: ContentItem }) {
  const [state, formAction, pending] = useActionState<SiteContentActionState, FormData>(updateSiteContentAction, { ok: false, message: "" });
  const [value, setValue] = useState(item.value ?? "");
  const router = useRouter();

  return (
    <form action={async (formData) => { await formAction(formData); router.refresh(); }} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4">
      <input type="hidden" name="key" value={item.key} />
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-[var(--color-on-surface)]">{item.label}</p>
          {item.description ? <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{item.description}</p> : null}
          <p className="mt-1 font-mono text-[10px] text-[var(--color-on-surface-muted)]">{item.key}</p>
        </div>
        <button type="submit" disabled={pending} className="shrink-0 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-3 py-2 text-xs font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
          {pending ? "Saving..." : "Save"}
        </button>
      </div>
      {item.multiline ? (
        <textarea name="value" value={value} onChange={(e) => setValue(e.target.value)} rows={4} className="mt-3 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 py-2 text-sm" />
      ) : (
        <input name="value" value={value} onChange={(e) => setValue(e.target.value)} className="mt-3 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] px-3 text-sm" />
      )}
      {state.message ? <p role={state.ok ? "status" : "alert"} className={`mt-2 text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p> : null}
    </form>
  );
}

export function PublisherContentManager({ groups }: { groups: ContentGroup[] }) {
  const [active, setActive] = useState(groups[0]?.title ?? "");
  const group = groups.find((g) => g.title === active) ?? groups[0];
  return (
    <div className="grid gap-6 xl:grid-cols-[260px_minmax(0,1fr)]">
      <aside className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-3">
        <p className="px-2 pb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--color-on-surface-muted)]">Sections</p>
        <div className="space-y-1">
          {groups.map((g) => (
            <button key={g.title} type="button" onClick={() => setActive(g.title)} className={`w-full rounded-[var(--radius-button)] px-3 py-2 text-left text-sm font-semibold ${g.title === active ? "bg-[var(--color-primary)] text-[var(--color-on-primary)]" : "text-[var(--color-on-surface)] hover:bg-[var(--color-surface-subtle)]"}`}>
              {g.title}
              <span className={`mt-0.5 block text-xs font-normal ${g.title === active ? "text-white/80" : "text-[var(--color-on-surface-muted)]"}`}>{g.items.length} fields</span>
            </button>
          ))}
        </div>
      </aside>
      <div className="space-y-4">
        <div className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-5">
          <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">{group.title}</h2>
          <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">{group.description}</p>
        </div>
        {group.items.map((item) => <ContentField key={item.key} item={item} />)}
      </div>
    </div>
  );
}
