import { Suspense } from "react";

import { BillingDashboard } from "@/app/workspace/(main)/_components/billing-dashboard";
import { getBillingSession } from "@/lib/billing-session";
import { getClerkCheckoutBillingIds } from "@/lib/clerk-billing-plans-server";
import { getPersonalProjectCountForCurrentUser } from "@/lib/projects";

function BillingDashboardFallback() {
  return (
    <div className="flex h-full items-center justify-center bg-base">
      <p className="text-sm text-secondary">Loading billing details…</p>
    </div>
  );
}

export default async function BillingPage() {
  const [ownedProjectCount, clerkBillingIds, billingSession] = await Promise.all([
    getPersonalProjectCountForCurrentUser(),
    getClerkCheckoutBillingIds(),
    getBillingSession(),
  ]);

  return (
    <Suspense fallback={<BillingDashboardFallback />}>
      <BillingDashboard
        ownedProjectCount={ownedProjectCount}
        clerkBillingIds={clerkBillingIds}
        initialBillingPlanId={billingSession?.planId ?? "hobby"}
      />
    </Suspense>
  );
}
