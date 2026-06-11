"use client";

import { usePaymentAttempts } from "@clerk/nextjs/experimental";
import { X } from "lucide-react";

import type { BillingInvoice } from "@/lib/billing-plans";
import { cn } from "@/lib/utils";

interface BillingHistorySectionProps {
  forOrganization: boolean;
}

function formatPaymentStatus(
  status: string
): BillingInvoice["status"] {
  if (status === "paid") {
    return "Paid";
  }

  if (status === "pending") {
    return "Pending";
  }

  return "Failed";
}

function formatPaymentDate(payment: {
  paidAt: Date | null;
  failedAt: Date | null;
  updatedAt: Date;
}): string {
  const date = payment.paidAt ?? payment.failedAt ?? payment.updatedAt;

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatPaymentAmount(payment: {
  amount: { amountFormatted: string; currency: string };
}): string {
  const { amountFormatted, currency } = payment.amount;

  if (currency === "USD") {
    return `$${amountFormatted}`;
  }

  return `${currency} ${amountFormatted}`;
}

function BillingHistorySection({ forOrganization }: BillingHistorySectionProps) {
  const { data, isLoading, isFetching } = usePaymentAttempts({
    for: forOrganization ? "organization" : "user",
    pageSize: 20,
  });

  const payments = data ?? [];
  const isLoadingHistory = isLoading || (isFetching && payments.length === 0);

  if (isLoadingHistory) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
        <p className="text-sm text-secondary">Loading billing history…</p>
      </div>
    );
  }

  if (payments.length === 0) {
    return (
      <div className="flex flex-col items-center gap-2 px-6 py-12 text-center">
        <X className="h-5 w-5 text-secondary" aria-hidden />
        <p className="text-sm text-secondary">
          No invoices yet. Billing history appears once you upgrade from the
          free Hobby tier.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[520px] text-left text-sm">
        <thead>
          <tr className="border-b border-default bg-active/40 text-xs uppercase tracking-wide text-secondary">
            <th className="px-4 py-3 font-medium">Invoice ID</th>
            <th className="px-4 py-3 font-medium">Billing Date</th>
            <th className="px-4 py-3 font-medium">Amount</th>
            <th className="px-4 py-3 font-medium">Payment Status</th>
          </tr>
        </thead>
        <tbody>
          {payments.map((payment) => {
            const status = formatPaymentStatus(payment.status);

            return (
              <tr
                key={payment.id}
                className="border-b border-default/60 last:border-0"
              >
                <td className="px-4 py-3 font-mono text-primary">
                  {payment.id}
                </td>
                <td className="px-4 py-3 text-secondary">
                  {formatPaymentDate(payment)}
                </td>
                <td className="px-4 py-3 text-primary">
                  {formatPaymentAmount(payment)}
                </td>
                <td className="px-4 py-3">
                  <span
                    className={cn(
                      "inline-flex rounded-md px-2 py-0.5 text-xs font-medium",
                      status === "Paid" &&
                        "bg-emerald-500/10 text-emerald-400",
                      status === "Pending" &&
                        "bg-amber-500/10 text-amber-400",
                      status === "Failed" &&
                        "bg-destructive/10 text-destructive"
                    )}
                  >
                    {status}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export { BillingHistorySection };
