import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auditedMutation } from "@/lib/audit";
import { verifyPayment, type PaymentProvider } from "@/lib/payments";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const invoiceId = url.searchParams.get("invoiceId") ?? "";
  const provider = (url.searchParams.get("provider") ?? "") as PaymentProvider;
  const reference =
    url.searchParams.get("reference") ??
    url.searchParams.get("trxref") ??
    url.searchParams.get("tx_ref") ??
    url.searchParams.get("txn_ref") ??
    "";

  const back = new URL("/cms/apc-billing", url.origin);

  if (!invoiceId || !["paystack", "flutterwave", "interswitch"].includes(provider)) {
    back.searchParams.set("payment", "invalid");
    return NextResponse.redirect(back);
  }

  const invoice = await db.invoice.findUnique({ where: { id: invoiceId } });
  if (!invoice) {
    back.searchParams.set("payment", "not-found");
    return NextResponse.redirect(back);
  }

  // Interswitch callback often has no server-verifiable reference without merchant API creds; require manual confirmation.
  if (!reference) {
    back.searchParams.set("payment", "manual");
    back.searchParams.set("invoice", invoice.invoiceNumber);
    return NextResponse.redirect(back);
  }

  const verified = await verifyPayment(provider, reference);
  if (!verified.ok) {
    back.searchParams.set("payment", "failed");
    back.searchParams.set("invoice", invoice.invoiceNumber);
    back.searchParams.set("reason", verified.message.slice(0, 120));
    return NextResponse.redirect(back);
  }

  if (invoice.status === "PENDING") {
    await auditedMutation(
      async (transaction) => {
        const result = await transaction.invoice.updateMany({
          where: { id: invoice.id, status: "PENDING" },
          data: {
            status: "PAID",
            paidAt: new Date(),
            paymentReference: `${provider}:${reference}`,
            paymentProvider: provider.toUpperCase(),
          },
        });
        return result.count === 0 ? null : transaction.invoice.findUnique({ where: { id: invoice.id } });
      },
      (paidInvoice) => paidInvoice === null ? [] : [{
        category: "Billing" as const,
        action: "APC Payment Verified",
        description: `Online payment verified for ${paidInvoice.invoiceNumber} via ${provider}.`,
        targetType: "Invoice",
        targetId: paidInvoice.id,
        actorName: "Payment Gateway",
      }],
    );
  }

  back.searchParams.set("payment", "success");
  back.searchParams.set("invoice", invoice.invoiceNumber);
  return NextResponse.redirect(back);
}
