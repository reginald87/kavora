export type PaymentProvider = "paystack" | "flutterwave" | "interswitch";

export type PaymentInitResult =
  | { ok: true; authorizationUrl: string; reference: string; provider: PaymentProvider }
  | { ok: false; message: string };

type InitArgs = {
  provider: PaymentProvider;
  invoiceId: string;
  invoiceNumber: string;
  amountCents: number;
  currency: string;
  email: string;
  payerName: string;
  callbackUrl: string;
};

function asJson(value: unknown) {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

export function getConfiguredPaymentProviders(): PaymentProvider[] {
  const providers: PaymentProvider[] = [];
  if (process.env.PAYSTACK_SECRET_KEY) providers.push("paystack");
  if (process.env.FLUTTERWAVE_SECRET_KEY) providers.push("flutterwave");
  if (process.env.INTERSWITCH_MERCHANT_CODE && process.env.INTERSWITCH_PAY_ITEM_ID) providers.push("interswitch");
  return providers;
}

export async function initializePayment(args: InitArgs): Promise<PaymentInitResult> {
  if (args.amountCents <= 0) return { ok: false, message: "This invoice has no payable amount." };
  if (!args.email) return { ok: false, message: "A payer email is required before starting online payment." };

  if (args.provider === "paystack") {
    const key = process.env.PAYSTACK_SECRET_KEY;
    if (!key) return { ok: false, message: "Paystack is not configured." };
    const reference = `KAV-${args.invoiceNumber}-${Date.now()}`;
    const res = await fetch("https://api.paystack.co/transaction/initialize", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        email: args.email,
        amount: args.amountCents,
        currency: args.currency.toUpperCase(),
        reference,
        callback_url: args.callbackUrl,
        metadata: { invoiceId: args.invoiceId, invoiceNumber: args.invoiceNumber, payerName: args.payerName, provider: "paystack" },
      }),
    });
    const json = asJson(await res.json().catch(() => null));
    const data = asJson(json?.data);
    const url = typeof data?.authorization_url === "string" ? data.authorization_url : null;
    const ref = typeof data?.reference === "string" ? data.reference : reference;
    if (!res.ok || !json?.status || !url) {
      return { ok: false, message: typeof json?.message === "string" ? json.message : "Could not initialize Paystack payment." };
    }
    return { ok: true, authorizationUrl: url, reference: ref, provider: "paystack" };
  }

  if (args.provider === "flutterwave") {
    const key = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!key) return { ok: false, message: "Flutterwave is not configured." };
    const reference = `KAV-${args.invoiceNumber}-${Date.now()}`;
    const res = await fetch("https://api.flutterwave.com/v3/payments", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        tx_ref: reference,
        amount: (args.amountCents / 100).toFixed(2),
        currency: args.currency.toUpperCase(),
        redirect_url: args.callbackUrl,
        customer: { email: args.email, name: args.payerName },
        meta: { invoiceId: args.invoiceId, invoiceNumber: args.invoiceNumber, provider: "flutterwave" },
        customizations: { title: "Kavora APC Payment", description: `Invoice ${args.invoiceNumber}` },
      }),
    });
    const json = asJson(await res.json().catch(() => null));
    const data = asJson(json?.data);
    const url = typeof data?.link === "string" ? data.link : null;
    if (!res.ok || json?.status !== "success" || !url) {
      return { ok: false, message: typeof json?.message === "string" ? json.message : "Could not initialize Flutterwave payment." };
    }
    return { ok: true, authorizationUrl: url, reference, provider: "flutterwave" };
  }

  // Interswitch WebPAY/Inline setup varies by merchant integration. We generate a hosted-payment URL when configured.
  const merchantCode = process.env.INTERSWITCH_MERCHANT_CODE;
  const payItemId = process.env.INTERSWITCH_PAY_ITEM_ID;
  const base = process.env.INTERSWITCH_PAYMENT_URL; // e.g. https://newwebpay.interswitchng.com/collections/w/pay
  if (!merchantCode || !payItemId || !base) return { ok: false, message: "Interswitch is not configured." };
  const reference = `KAV-${args.invoiceNumber}-${Date.now()}`;
  const url = new URL(base);
  url.searchParams.set("merchant_code", merchantCode);
  url.searchParams.set("pay_item_id", payItemId);
  url.searchParams.set("txn_ref", reference);
  url.searchParams.set("amount", String(args.amountCents)); // kobo for NGN; confirm with merchant setup
  url.searchParams.set("currency", args.currency === "NGN" ? "566" : args.currency);
  url.searchParams.set("cust_email", args.email);
  url.searchParams.set("cust_name", args.payerName);
  url.searchParams.set("site_redirect_url", args.callbackUrl);
  return { ok: true, authorizationUrl: url.toString(), reference, provider: "interswitch" };
}

export async function verifyPayment(provider: PaymentProvider, reference: string): Promise<{ ok: true; reference: string } | { ok: false; message: string }> {
  if (provider === "paystack") {
    const key = process.env.PAYSTACK_SECRET_KEY;
    if (!key) return { ok: false, message: "Paystack is not configured." };
    const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    const json = asJson(await res.json().catch(() => null));
    const data = asJson(json?.data);
    if (res.ok && json?.status && data?.status === "success") return { ok: true, reference };
    return { ok: false, message: typeof json?.message === "string" ? json.message : "Payment was not verified." };
  }
  if (provider === "flutterwave") {
    const key = process.env.FLUTTERWAVE_SECRET_KEY;
    if (!key) return { ok: false, message: "Flutterwave is not configured." };
    const res = await fetch(`https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${encodeURIComponent(reference)}`, {
      headers: { Authorization: `Bearer ${key}` },
      cache: "no-store",
    });
    const json = asJson(await res.json().catch(() => null));
    const data = asJson(json?.data);
    if (res.ok && json?.status === "success" && data?.status === "successful") return { ok: true, reference };
    return { ok: false, message: typeof json?.message === "string" ? json.message : "Payment was not verified." };
  }
  // Interswitch verification requires merchant credentials + transaction query API; mark as pending manual confirmation.
  return { ok: false, message: "Interswitch payment was returned. Verify it in your Interswitch dashboard, then record payment manually." };
}
