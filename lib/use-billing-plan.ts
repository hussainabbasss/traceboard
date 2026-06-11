"use client";

import { useAuth, useOrganization } from "@clerk/nextjs";
import { useSubscription } from "@clerk/nextjs/experimental";

import {
  hasBillingEntitlements,
  resolveClaimsFromSubscriptionItems,
} from "@/lib/billing-entitlements";
import {
  isBillingSubscriptionActive,
  resolveBillingClaims,
  type BillingHasFn,
} from "@/lib/clerk-billing-plans";
import {
  resolveEffectivePlanId,
  type BillingPlanId,
} from "@/lib/billing-plans";

export function useBillingPlan(): {
  planId: BillingPlanId;
  isOrganizationContext: boolean;
  isLoaded: boolean;
  planKey: string;
  planStatus: string;
  hasEntitlements: boolean;
  periodEnd: Date | null;
} {
  const { sessionClaims, has, isLoaded: isAuthLoaded } = useAuth();
  const { organization, isLoaded: isOrgLoaded } = useOrganization();

  const isOrganizationContext = isOrgLoaded && Boolean(organization);
  const orgId = isOrganizationContext ? organization?.id : null;
  const hasFn: BillingHasFn | null =
    typeof has === "function"
      ? (params) =>
          (
            has as (params: { plan?: string }) => boolean
          )({ plan: params.plan })
      : null;

  const { data: subscription, isLoading: isSubscriptionLoading } =
    useSubscription({
      for: isOrganizationContext ? "organization" : "user",
    });

  const subscriptionClaims = subscription
    ? resolveClaimsFromSubscriptionItems(
        subscription.subscriptionItems.map((item) => ({
          status: item.status,
          periodEnd: item.periodEnd,
          canceledAt: item.canceledAt,
          plan: item.plan ? { slug: item.plan.slug } : null,
        }))
      )
    : null;

  const sessionClaimsResolved = resolveBillingClaims({
    sessionClaims,
    has: hasFn,
    orgId: orgId ?? null,
  });

  const claims = subscriptionClaims ?? sessionClaimsResolved;

  const entitled = hasBillingEntitlements(claims);
  const planId = resolveEffectivePlanId(claims.planKey, orgId, entitled);

  return {
    planId,
    isOrganizationContext,
    isLoaded: isAuthLoaded && isOrgLoaded && !isSubscriptionLoading,
    planKey: claims.planKey,
    planStatus: claims.status,
    hasEntitlements: entitled,
    periodEnd: claims.periodEnd ?? null,
  };
}

export { isBillingSubscriptionActive };
