import { CLERK_PLAN_KEYS } from "@/lib/clerk-billing-config";

export interface BillingClaims {
  planKey: string;
  status: string;
  periodEnd?: Date | null;
}

export interface ResolvedClerkBillingPlan {
  id: string;
  slug: string;
  forPayerType: "user" | "org";
}

export interface ClerkCheckoutBillingIds {
  pro: ResolvedClerkBillingPlan | null;
  team: ResolvedClerkBillingPlan | null;
}

export function isPersonalProCheckoutAvailable(
  proBilling: ResolvedClerkBillingPlan | null
): boolean {
  return proBilling?.forPayerType === "user";
}

export function isOrgProBillingPlan(
  proBilling: ResolvedClerkBillingPlan | null
): boolean {
  return proBilling?.forPayerType === "org";
}

export type BillingHasFn = (params: { plan?: string; feature?: string }) => boolean;

export function resolveBillingClaims(input: {
  sessionClaims?: CustomJwtSessionClaims | null;
  has?: BillingHasFn | null;
  orgId?: string | null;
}): BillingClaims {
  const claims: BillingClaims = {
    planKey: input.sessionClaims?.billing?.plan ?? "free_user",
    status: input.sessionClaims?.billing?.status ?? "inactive",
    periodEnd: null,
  };

  const hasFn = input.has;
  if (typeof hasFn !== "function") {
    return claims;
  }

  if (
    input.orgId &&
    (hasFn({ plan: CLERK_PLAN_KEYS.team }) || hasFn({ plan: "team_org" }))
  ) {
    return { planKey: CLERK_PLAN_KEYS.team, status: "active", periodEnd: null };
  }

  if (
    hasFn({ plan: CLERK_PLAN_KEYS.pro }) ||
    hasFn({ plan: "pro_user" })
  ) {
    return { planKey: CLERK_PLAN_KEYS.pro, status: "active", periodEnd: null };
  }

  return claims;
}

export function isBillingSubscriptionActive(status: string): boolean {
  return (
    status === "active" || status === "canceling" || status === "past_due"
  );
}
