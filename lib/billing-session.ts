import "server-only";

import { auth, clerkClient } from "@clerk/nextjs/server";

import {
  hasBillingEntitlements,
  resolveClaimsFromSubscriptionItems,
} from "@/lib/billing-entitlements";
import {
  isBillingSubscriptionActive,
  resolveBillingClaims,
  type BillingClaims,
} from "@/lib/clerk-billing-plans";
import {
  resolveEffectivePlanId,
  type BillingPlanId,
} from "@/lib/billing-plans";

export type { BillingClaims };

export interface BillingSession {
  userId: string;
  orgId: string | null;
  claims: BillingClaims;
  planId: BillingPlanId;
  isActive: boolean;
}

const DEFAULT_PLAN_KEY = "free_user";
const DEFAULT_STATUS = "inactive";

export function extractBillingClaims(
  sessionClaims: CustomJwtSessionClaims | null | undefined
): BillingClaims {
  const billing = sessionClaims?.billing;

  return {
    planKey: billing?.plan ?? DEFAULT_PLAN_KEY,
    status: billing?.status ?? DEFAULT_STATUS,
    periodEnd: null,
  };
}

export function shouldEnforcePersonalProjectLimit(
  orgId: string | null | undefined,
  planId: BillingPlanId,
  isActive = false
): boolean {
  if (orgId) {
    return false;
  }

  if (planId === "pro" && isActive) {
    return false;
  }

  return planId === "hobby" || planId === "pro";
}

async function fetchBillingClaimsFromClerkApi(
  userId: string,
  orgId: string | null
): Promise<BillingClaims | null> {
  try {
    const client = await clerkClient();
    const subscription = orgId
      ? await client.billing.getOrganizationBillingSubscription(orgId)
      : await client.billing.getUserBillingSubscription(userId);

    return resolveClaimsFromSubscriptionItems(
      subscription.subscriptionItems.map((item) => ({
        status: item.status,
        periodEnd: item.periodEnd,
        endedAt: item.endedAt,
        canceledAt: item.canceledAt,
        plan: item.plan ? { slug: item.plan.slug } : null,
      }))
    );
  } catch {
    return null;
  }
}

export async function getBillingSession(): Promise<BillingSession | null> {
  const authResult = await auth();
  const { userId, orgId, sessionClaims } = authResult;

  if (!userId) {
    return null;
  }

  const hasFn = (
    authResult as { has?: (params: { plan?: string }) => boolean }
  ).has;

  const sessionClaimsResolved = resolveBillingClaims({
    sessionClaims,
    has: typeof hasFn === "function" ? hasFn : null,
    orgId: orgId ?? null,
  });

  const apiClaims = await fetchBillingClaimsFromClerkApi(userId, orgId ?? null);
  const claims = apiClaims ?? sessionClaimsResolved;

  const planId = resolveEffectivePlanId(
    claims.planKey,
    orgId ?? null,
    hasBillingEntitlements(claims)
  );

  return {
    userId,
    orgId: orgId ?? null,
    claims,
    planId,
    isActive: isBillingSubscriptionActive(claims.status),
  };
}

export async function getBillingSessionForUserId(
  userId: string
): Promise<BillingClaims> {
  const apiClaims = await fetchBillingClaimsFromClerkApi(userId, null);

  if (apiClaims) {
    return apiClaims;
  }

  return {
    planKey: DEFAULT_PLAN_KEY,
    status: DEFAULT_STATUS,
    periodEnd: null,
  };
}
