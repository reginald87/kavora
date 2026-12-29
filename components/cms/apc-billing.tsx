"use client";

import { useActionState, useMemo, useState } from "react";
import {
  AlertTriangle,
  BadgePercent,
  CreditCard,
  Download,
  Plus,
  ReceiptText,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  createApcInvoiceAction,
  createApcPaymentLinkAction,
  markApcInvoicePaidAction,
  type InvoiceActionState,
  type PaymentLinkActionState,
} from "@/app/actions/cms";
import { CmsSidebar } from "@/components/cms/cms-sidebar";

type ApcInvoice = {
  id: string;
  invoiceNumber: string;
  articleId: string | null;
  articleTitle: string;
  journalCode: string;
  payerName: string;
  payerEmail: string | null;
  institutionName: string | null;
  baseAmountCents: number;
  waiverAmountCents: number;
  waiverPercent: number;
  waiverReason: string | null;
  netAmountCents: number;
  currency: string;
  status: string;
  issuedAt: string;
  dueAt: string;
  paidAt: string | null;
  paymentProvider: string | null;
  paymentReference: string | null;
  paidByName: string | null;
  notes: string | null;
};

type EligibleArticle = {
  id: string;
  title: string;
  status: string;
  journalCode: string;
  apcAmountCents: number | null;
};

type InvoiceSummary = {
  collectedCents: number;
  collectedCount: number;
  pendingCents: number;
  pendingCount: number;
  waiverCents: number;
  waiverCount: number;
  overdueCents: number;
  overdueCount: number;
};

type DisplayStatus = "PENDING" | "OVERDUE" | "PAID" | "WAIVED";

function formatMoney(cents: number, currency = "USD") {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

function formatDate(value: string | null) {
  return value ? value.slice(0, 10) : "—";
}

function displayStatus(invoice: ApcInvoice, asOf: string): DisplayStatus {
  if (invoice.status === "PENDING" && invoice.dueAt < asOf) return "OVERDUE";
  return invoice.status as DisplayStatus;
}

function statusLabel(status: DisplayStatus) {
  return status.charAt(0) + status.slice(1).toLowerCase();
}

function statusClass(status: DisplayStatus) {
  switch (status) {
    case "PAID":
      return "bg-[var(--color-success-container)] text-[var(--color-on-success-container)]";
    case "OVERDUE":
      return "bg-[var(--color-error-container)] text-[var(--color-on-error-container)]";
    case "WAIVED":
      return "bg-[var(--color-surface-subtle)] text-[var(--color-on-surface-subtle)]";
    default:
      return "bg-[var(--color-primary-container)] text-[var(--color-on-primary-container)]";
  }
}

function PaymentLinkForm({ invoiceId }: { invoiceId: string }) {
  const [state, formAction, pending] = useActionState<PaymentLinkActionState, FormData>(createApcPaymentLinkAction, { ok: false, message: "" });
  return (
    <form action={formAction} className="mt-3 flex flex-wrap items-end gap-2 border-t border-[var(--color-outline-variant)] pt-3">
      <input type="hidden" name="invoiceId" value={invoiceId} />
      <label className="text-xs font-semibold">Payment provider
        <select name="provider" defaultValue="paystack" className="mt-1 h-9 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-2 text-sm font-normal">
          <option value="paystack">Paystack</option>
          <option value="flutterwave">Flutterwave</option>
          <option value="interswitch">Interswitch</option>
        </select>
      </label>
      <button type="submit" disabled={pending} className="h-9 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 text-sm font-semibold text-[var(--color-primary)] disabled:opacity-60">{pending ? "Creating..." : "Create payment link"}</button>
      {state.url && <a href={state.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-[var(--color-primary)] underline">Open checkout</a>}
      {state.message && <p role={state.ok ? "status" : "alert"} className={`w-full text-xs ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
    </form>
  );
}

function exportLedger(invoices: ApcInvoice[], asOf: string) {
  const fields = [
    "Invoice",
    "Manuscript",
    "Journal",
    "Payer",
    "Institution",
    "Payer email",
    "Base APC",
    "Waiver percent",
    "Waiver amount",
    "Net due",
    "Currency",
    "Status",
    "Issued",
    "Due",
    "Paid",
    "Payment reference",
    "Recorded by",
  ];
  const rows = invoices.map((invoice) => [
    invoice.invoiceNumber,
    invoice.articleTitle,
    invoice.journalCode,
    invoice.payerName,
    invoice.institutionName ?? "",
    invoice.payerEmail ?? "",
    (invoice.baseAmountCents / 100).toFixed(2),
    `${invoice.waiverPercent}%`,
    (invoice.waiverAmountCents / 100).toFixed(2),
    (invoice.netAmountCents / 100).toFixed(2),
    invoice.currency,
    statusLabel(displayStatus(invoice, asOf)),
    formatDate(invoice.issuedAt),
    formatDate(invoice.dueAt),
    formatDate(invoice.paidAt),
    invoice.paymentReference ?? "",
    invoice.paidByName ?? "",
  ]);
  const csv = [fields, ...rows]
    .map((row) => row.map((field) => `"${String(field).replaceAll("\"", "\"\"")}"`).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "kavora-apc-ledger.csv";
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

function CreateInvoiceDialog({
  articles,
  onClose,
}: {
  articles: EligibleArticle[];
  onClose: () => void;
}) {
  const [articleId, setArticleId] = useState("");
  const [baseAmount, setBaseAmount] = useState("");
  const selectedArticle = articles.find((article) => article.id === articleId);
  const [state, formAction, pending] = useActionState<InvoiceActionState, FormData>(createApcInvoiceAction, {
    ok: false,
    message: "",
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section aria-labelledby="create-invoice-title" aria-modal="true" className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-card)] bg-[var(--color-surface-card)] p-6 shadow-xl" role="dialog">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="create-invoice-title" className="font-serif text-2xl font-bold text-[var(--color-primary)]">Issue APC Invoice</h2>
            <p className="mt-1 text-sm text-[var(--color-on-surface-muted)]">Create an internal USD invoice for an accepted or published manuscript.</p>
          </div>
          <button type="button" onClick={onClose} className="rounded px-2 py-1 text-sm text-[var(--color-on-surface-muted)] hover:bg-[var(--color-surface-subtle)]">Close</button>
        </div>

        {articles.length === 0 ? (
          <div className="rounded-[var(--radius-card)] bg-[var(--color-warning-container)] p-4 text-sm text-[var(--color-on-warning-container)]">
            No accepted or published manuscripts are available to invoice yet.
          </div>
        ) : (
          <form action={formAction} className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-semibold sm:col-span-2">
              Manuscript
              <select
                name="articleId"
                required
                value={articleId}
                onChange={(event) => {
                  const nextArticle = articles.find((article) => article.id === event.target.value);
                  setArticleId(event.target.value);
                  setBaseAmount(nextArticle?.apcAmountCents === null || !nextArticle
                    ? ""
                    : (nextArticle.apcAmountCents / 100).toFixed(2));
                }}
                className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 font-normal"
              >
                <option value="" disabled>Choose a manuscript</option>
                {articles.map((article) => (
                  <option key={article.id} value={article.id}>{article.title} · {article.journalCode} · {article.status.replaceAll("_", " ")}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-semibold">
              Payer name
              <input name="payerName" required minLength={2} maxLength={160} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Institution
              <input name="institutionName" maxLength={200} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Payer email (optional)
              <input name="payerEmail" type="email" maxLength={254} autoComplete="email" className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Base APC (USD)
              <input name="baseAmount" type="number" min="0.01" max="1000000" step="0.01" required value={baseAmount} onChange={(event) => setBaseAmount(event.target.value)} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
              <span className="mt-1 block text-xs font-normal text-[var(--color-on-surface-muted)]">
                {selectedArticle?.apcAmountCents === null || !selectedArticle
                  ? "No standard rate is configured for this journal."
                  : `Journal default: ${formatMoney(selectedArticle.apcAmountCents)}. Change this rate only with an internal note.`}
              </span>
            </label>
            <label className="block text-sm font-semibold">
              Waiver (%)
              <input name="waiverPercent" type="number" min="0" max="100" step="1" defaultValue="0" required className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
            </label>
            <label className="block text-sm font-semibold">
              Due date
              <input name="dueDate" type="date" required className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
            </label>
            <label className="block text-sm font-semibold sm:col-span-2">
              Waiver justification (required for a waiver)
              <textarea name="waiverReason" rows={2} maxLength={1000} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" />
            </label>
            <label className="block text-sm font-semibold sm:col-span-2">
              Internal notes{selectedArticle?.apcAmountCents !== null && selectedArticle && baseAmount !== (selectedArticle.apcAmountCents / 100).toFixed(2) ? " (required for APC override)" : " (optional)"}
              <textarea name="notes" rows={2} maxLength={2000} className="mt-1 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 font-normal" />
            </label>
            <p className="text-xs text-[var(--color-on-surface-muted)] sm:col-span-2">No payment gateway or email delivery is connected. This records an invoice in the internal ledger only.</p>
            {state.message && <p role={state.ok ? "status" : "alert"} className={`text-sm sm:col-span-2 ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
            <div className="flex justify-end gap-3 sm:col-span-2">
              <button type="button" onClick={onClose} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold">Cancel</button>
              <button type="submit" disabled={pending || state.ok} className="rounded-[var(--radius-button)] bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-[var(--color-on-accent)] disabled:opacity-60">
                {pending ? "Issuing..." : state.ok ? "Issued" : "Issue invoice"}
              </button>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}

function MarkInvoicePaidForm({ invoice }: { invoice: ApcInvoice }) {
  const action = markApcInvoicePaidAction.bind(null, invoice.id);
  const [state, formAction, pending] = useActionState<InvoiceActionState, FormData>(action, {
    ok: false,
    message: "",
  });

  return (
    <form action={formAction} className="no-print mt-6 border-t border-[var(--color-outline-variant)] pt-5">
      <h3 className="font-semibold text-[var(--color-primary)]">Record payment</h3>
      <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Only mark paid after confirming receipt outside Kavora.</p>
      <label className="mt-3 block text-sm font-semibold">
        Payment reference (optional)
        <input name="paymentReference" maxLength={120} className="mt-1 h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 font-normal" />
      </label>
      {state.message && <p role={state.ok ? "status" : "alert"} className={`mt-3 text-sm ${state.ok ? "text-[var(--color-success)]" : "text-[var(--color-error)]"}`}>{state.message}</p>}
      <button type="submit" disabled={pending} className="mt-4 rounded-[var(--radius-button)] bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-[var(--color-on-primary)] disabled:opacity-60">
        {pending ? "Saving..." : "Mark as paid"}
      </button>
    </form>
  );
}

function InvoiceDetailsDialog({
  invoice,
  status,
  onClose,
}: {
  invoice: ApcInvoice;
  status: DisplayStatus;
  onClose: () => void;
}) {
  return (
    <div
      className="apc-print-overlay fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section aria-labelledby="invoice-detail-title" aria-modal="true" className="apc-print-surface max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-card)] bg-[var(--color-surface-card)] p-6 shadow-xl" role="dialog">
        <div className="mb-6 flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-on-surface-muted)]">Kavora Publishing</p>
            <h2 id="invoice-detail-title" className="mt-1 font-serif text-2xl font-bold text-[var(--color-primary)]">Invoice {invoice.invoiceNumber}</h2>
            <span className={`mt-2 inline-flex rounded-sm px-2 py-1 text-xs font-semibold ${statusClass(status)}`}>{statusLabel(status)}</span>
          </div>
          <button type="button" onClick={onClose} className="no-print rounded px-2 py-1 text-sm text-[var(--color-on-surface-muted)] hover:bg-[var(--color-surface-subtle)]">Close</button>
        </div>

        <dl className="grid gap-x-8 gap-y-4 border-y border-[var(--color-outline-variant)] py-5 sm:grid-cols-2">
          <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Manuscript</dt><dd className="mt-1 font-semibold">{invoice.articleTitle}</dd></div>
          <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Journal</dt><dd className="mt-1 font-semibold">{invoice.journalCode}</dd></div>
          <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Payer</dt><dd className="mt-1 font-semibold">{invoice.payerName}</dd></div>
          <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Institution</dt><dd className="mt-1 font-semibold">{invoice.institutionName || "—"}</dd></div>
          <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Payer email</dt><dd className="mt-1 font-semibold">{invoice.payerEmail || "—"}</dd></div>
          <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Issued / Due</dt><dd className="mt-1 font-semibold">{formatDate(invoice.issuedAt)} / {formatDate(invoice.dueAt)}</dd></div>
          <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Base APC</dt><dd className="mt-1 font-mono font-semibold">{formatMoney(invoice.baseAmountCents, invoice.currency)}</dd></div>
          <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Waiver ({invoice.waiverPercent}%)</dt><dd className="mt-1 font-mono font-semibold">−{formatMoney(invoice.waiverAmountCents, invoice.currency)}</dd></div>
          {invoice.waiverReason && <div className="sm:col-span-2"><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Waiver justification</dt><dd className="mt-1">{invoice.waiverReason}</dd></div>}
          <div className="sm:col-span-2"><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Net due</dt><dd className="mt-1 font-mono text-xl font-bold text-[var(--color-primary)]">{formatMoney(invoice.netAmountCents, invoice.currency)}</dd></div>
          {invoice.paidAt && <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Paid</dt><dd className="mt-1 font-semibold">{formatDate(invoice.paidAt)}</dd></div>}
          {invoice.paymentReference && <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Payment reference</dt><dd className="mt-1 font-mono">{invoice.paymentReference}</dd></div>}
          {invoice.paymentProvider && <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Payment provider</dt><dd className="mt-1 font-semibold">{invoice.paymentProvider}</dd></div>}
          {invoice.paidByName && <div><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Payment recorded by</dt><dd className="mt-1 font-semibold">{invoice.paidByName}</dd></div>}
          {invoice.notes && <div className="sm:col-span-2"><dt className="text-xs uppercase text-[var(--color-on-surface-muted)]">Internal notes</dt><dd className="mt-1 whitespace-pre-wrap">{invoice.notes}</dd></div>}
        </dl>

        <div className="no-print mt-5 flex flex-wrap justify-end gap-3">
          <button type="button" onClick={() => window.print()} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)]">
            Print / Save as PDF
          </button>
        </div>
        {invoice.status === "PENDING" && <><PaymentLinkForm invoiceId={invoice.id} /><MarkInvoicePaidForm invoice={invoice} /></>}
      </section>
    </div>
  );
}

export function CmsApcBilling({
  user,
  invoices,
  articles,
  summary,
  asOf,
  quarterLabel,
  sidebarLabels,
}: {
  user: { name: string; role: string };
  invoices: ApcInvoice[];
  articles: EligibleArticle[];
  summary: InvoiceSummary;
  asOf: string;
  quarterLabel: string;
  sidebarLabels?: Record<string, string>;
}) {
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [isCreateOpen, setCreateOpen] = useState(false);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const selectedInvoice = invoices.find((invoice) => invoice.id === selectedInvoiceId);

  const filteredInvoices = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return invoices.filter((invoice) => {
      const status = displayStatus(invoice, asOf);
      const matchesStatus = statusFilter === "ALL" || status === statusFilter;
      const searchText = [
        invoice.invoiceNumber,
        invoice.articleTitle,
        invoice.journalCode,
        invoice.payerName,
        invoice.institutionName ?? "",
        invoice.payerEmail ?? "",
      ].join(" ").toLowerCase();
      return matchesStatus && (!normalizedQuery || searchText.includes(normalizedQuery));
    });
  }, [asOf, invoices, query, statusFilter]);

  const cards = [
    { label: `Collected (${quarterLabel})`, value: formatMoney(summary.collectedCents), detail: `${summary.collectedCount} paid`, icon: Wallet },
    { label: "Pending clearance", value: formatMoney(summary.pendingCents), detail: `${summary.pendingCount} open`, icon: ReceiptText },
    { label: "Waivers granted", value: formatMoney(summary.waiverCents), detail: `${summary.waiverCount} invoices`, icon: BadgePercent },
    { label: "Overdue (>30 days)", value: formatMoney(summary.overdueCents), detail: `${summary.overdueCount} holds`, icon: AlertTriangle },
  ];

  return (
    <div className="min-h-screen bg-[var(--color-surface)] text-[var(--color-on-surface)] lg:flex">
      <CmsSidebar user={user} active="billing" labels={sidebarLabels} />
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex flex-wrap items-center justify-between gap-4 border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] px-4 py-4 md:px-6">
          <div className="flex min-w-[240px] flex-1 flex-wrap items-center gap-3">
            <label className="relative min-w-[200px] flex-1">
              <span className="sr-only">Search invoices</span>
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-on-surface-muted)]" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search invoice, manuscript, payer, or institution..." className="h-10 w-full rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-[var(--color-surface)] pl-10 pr-3 text-sm" />
            </label>
            <label>
              <span className="sr-only">Filter by invoice status</span>
              <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} className="h-10 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] bg-white px-3 text-sm">
                <option value="ALL">All invoices</option>
                <option value="PAID">Paid</option>
                <option value="PENDING">Pending</option>
                <option value="OVERDUE">Overdue</option>
                <option value="WAIVED">Waived</option>
              </select>
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => exportLedger(filteredInvoices, asOf)} disabled={filteredInvoices.length === 0} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 text-sm font-semibold disabled:opacity-50">
              <Download className="h-4 w-4" /> Export Ledger CSV
            </button>
            <button type="button" onClick={() => setCreateOpen(true)} className="inline-flex h-10 items-center gap-2 rounded-[var(--radius-button)] bg-[var(--color-accent)] px-3 text-sm font-semibold text-[var(--color-on-accent)]">
              <Plus className="h-4 w-4" /> Issue Invoice
            </button>
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 md:p-6 lg:p-8">
          <section>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-[var(--color-primary)]">APC Billing, Waivers &amp; Institutional Agreements</h1>
            <p className="mt-2 max-w-3xl text-sm text-[var(--color-on-surface-muted)]">Track manually issued Article Processing Charge invoices, waiver approvals, and overdue balances.</p>
          </section>

          <section aria-label="APC financial summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((card) => (
              <article key={card.label} className="rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] p-4 shadow-[var(--shadow-card)]">
                <div className="flex items-center justify-between gap-2 text-xs font-semibold uppercase text-[var(--color-on-surface-muted)]">
                  {card.label}<card.icon className="h-5 w-5 shrink-0 text-[var(--color-primary)]" />
                </div>
                <div className="mt-3 font-serif text-2xl font-bold tabular-nums text-[var(--color-primary)]">{card.value}</div>
                <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{card.detail}</div>
              </article>
            ))}
          </section>

          <section className="overflow-hidden rounded-[var(--radius-card)] border border-[var(--color-outline-variant)] bg-[var(--color-surface-card)] shadow-[var(--shadow-card)]">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-outline-variant)] px-5 py-4">
              <h2 className="font-serif text-xl font-semibold text-[var(--color-primary)]">Invoice Ledger</h2>
              <span className="font-mono text-xs text-[var(--color-on-surface-muted)]">Showing {filteredInvoices.length} of {invoices.length}</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-[var(--color-outline-variant)] bg-[var(--color-surface-subtle)] text-xs uppercase text-[var(--color-on-surface-muted)]">
                    <th className="px-5 py-3">Invoice &amp; Manuscript</th>
                    <th className="px-5 py-3">Payer / Institution</th>
                    <th className="px-5 py-3">Base &amp; Waiver</th>
                    <th className="px-5 py-3">Net due</th>
                    <th className="px-5 py-3">Status / Due date</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--color-outline-variant)]">
                  {filteredInvoices.map((invoice) => {
                    const status = displayStatus(invoice, asOf);
                    return (
                      <tr key={invoice.id} className="text-sm hover:bg-[var(--color-surface)]">
                        <td className="px-5 py-4">
                          <div className="font-mono text-xs font-semibold text-[var(--color-primary)]">{invoice.invoiceNumber}</div>
                          <div className="mt-1 max-w-xs text-xs text-[var(--color-on-surface-muted)]">{invoice.articleTitle}</div>
                          <div className="mt-1 font-mono text-xs text-[var(--color-on-surface-muted)]">{invoice.journalCode}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-semibold">{invoice.institutionName || invoice.payerName}</div>
                          <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{invoice.institutionName ? invoice.payerName : invoice.payerEmail || "Payer"}</div>
                        </td>
                        <td className="px-5 py-4">
                          <div className="font-mono text-xs">{formatMoney(invoice.baseAmountCents, invoice.currency)}</div>
                          <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{invoice.waiverPercent}% waiver · −{formatMoney(invoice.waiverAmountCents, invoice.currency)}</div>
                        </td>
                        <td className="px-5 py-4 font-mono font-semibold text-[var(--color-primary)]">{formatMoney(invoice.netAmountCents, invoice.currency)}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex rounded-sm px-2 py-1 text-xs font-semibold ${statusClass(status)}`}>{statusLabel(status)}</span>
                          <div className="mt-1 text-xs text-[var(--color-on-surface-muted)]">Due {formatDate(invoice.dueAt)}</div>
                        </td>
                        <td className="px-5 py-4 text-right">
                          <button type="button" onClick={() => setSelectedInvoiceId(invoice.id)} className="rounded-[var(--radius-button)] border border-[var(--color-outline-variant)] px-3 py-2 text-xs font-semibold text-[var(--color-primary)] hover:bg-[var(--color-primary-container)]">
                            View invoice
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {filteredInvoices.length === 0 && (
                    <tr>
                      <td colSpan={6} className="px-5 py-12 text-center">
                        <CreditCard className="mx-auto h-8 w-8 text-[var(--color-on-surface-muted)]" />
                        <p className="mt-3 text-sm font-semibold">{invoices.length === 0 ? "No invoices have been issued." : "No invoices match the current filters."}</p>
                        <p className="mt-1 text-xs text-[var(--color-on-surface-muted)]">{invoices.length === 0 ? "Issue an invoice for an accepted or published manuscript to start the ledger." : "Try a different search or status."}</p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <p className="flex items-start gap-2 text-xs text-[var(--color-on-surface-muted)]">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0" />
            This ledger records invoices and manually confirmed payments only; it does not charge cards, receive bank payments, or send email notices. Overdue status is calculated from the due date.
          </p>
        </main>
      </div>
      {isCreateOpen && <CreateInvoiceDialog articles={articles} onClose={() => setCreateOpen(false)} />}
      {selectedInvoice && (
        <InvoiceDetailsDialog
          invoice={selectedInvoice}
          status={displayStatus(selectedInvoice, asOf)}
          onClose={() => setSelectedInvoiceId(null)}
        />
      )}
    </div>
  );
}
