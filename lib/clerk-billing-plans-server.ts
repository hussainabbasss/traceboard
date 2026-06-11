import "server-only";

import { clerkClient } from "@clerk/nextjs/server";

import {
  CLERK_PLAN_KEYS,
  getClerkProBillingId,
  getClerkTeamBillingId,
} from "@/lib/clerk-billing-config";
import type {
  ClerkCheckoutBillingIds,
  ResolvedClerkBillingPlan,
} from "@/lib/clerk-billing-plans";

export type { ClerkCheckoutBillingIds, ResolvedClerkBillingPlan };

type ClerkBillingPlanRecord = {
  slug: string;
  id: string;
  forPayerType: "user" | "org";
};

function findBillingPlanBySlug(
  plans: ClerkBillingPlanRecord[],
  slug: string,
  preferredPayerType?: "user" | "org"
): ResolvedClerkBillingPlan | null {
  const matches = plans.filter((plan) => plan.slug === slug);

  if (matches.length === 0) {
    return null;
  }

  if (preferredPayerType) {
    const preferred = matches.find(
      (plan) => plan.forPayerType === preferredPayerType
    );

    if (preferred) {
      return {
        id: preferred.id,
        slug: preferred.slug,
        forPayerType: preferred.forPayerType,
      };
    }
  }

  const [first] = matches;

  return {
    id: first.id,
    slug: first.slug,
    forPayerType: first.forPayerType,
  };
}

function resolvedBillingPlanFromEnv(
  planId: string,
  slug: string,
  forPayerType: "user" | "org"
): ResolvedClerkBillingPlan {
  return { id: planId, slug, forPayerType };
}

export async function getClerkCheckoutBillingIds(): Promise<ClerkCheckoutBillingIds> {
  const proEnvId = getClerkProBillingId();
  const teamEnvId = getClerkTeamBillingId();

  try {
    const client = await clerkClient();
    const [userPlans, orgPlans] = await Promise.all([
      client.billing.getPlanList({ payerType: "user", limit: 20 }),
      client.billing.getPlanList({ payerType: "org", limit: 20 }),
    ]);

    const allPlans: ClerkBillingPlanRecord[] = [
      ...userPlans.data.map((plan) => ({
        slug: plan.slug,
        id: plan.id,
        forPayerType: plan.forPayerType,
      })),
      ...orgPlans.data.map((plan) => ({
        slug: plan.slug,
        id: plan.id,
        forPayerType: plan.forPayerType,
      })),
    ];

    return {
      pro:
        (proEnvId
          ? resolvedBillingPlanFromEnv(proEnvId, CLERK_PLAN_KEYS.pro, "user")
          : null) ??
        findBillingPlanBySlug(allPlans, CLERK_PLAN_KEYS.pro, "user") ??
        findBillingPlanBySlug(allPlans, CLERK_PLAN_KEYS.pro, "org"),
      team:
        (teamEnvId
          ? resolvedBillingPlanFromEnv(teamEnvId, CLERK_PLAN_KEYS.team, "org")
          : null) ??
        findBillingPlanBySlug(allPlans, CLERK_PLAN_KEYS.team, "org") ??
        findBillingPlanBySlug(allPlans, CLERK_PLAN_KEYS.team, "user"),
    };
  } catch {
    return {
      pro: proEnvId
        ? resolvedBillingPlanFromEnv(proEnvId, CLERK_PLAN_KEYS.pro, "user")
        : null,
      team: teamEnvId
        ? resolvedBillingPlanFromEnv(teamEnvId, CLERK_PLAN_KEYS.team, "org")
        : null,
    };
  }
}
