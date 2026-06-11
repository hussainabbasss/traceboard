export type BillingPlanId = "hobby" | "pro" | "team";

export type ClerkBillingPlanKey =
  | "free_user"
  | "hobby_org"
  | "pro_plan"
  | "pro_user"
  | "team_agency_plan"
  | "team_org";

export interface BillingPlanFeature {
  label: string;
  included: boolean;
}

export interface BillingPlan {
  id: BillingPlanId;
  name: string;
  priceLabel: string;
  priceSubtext: string;
  features: BillingPlanFeature[];
}

export interface PublicPricingTier {
  id: BillingPlanId;
  name: string;
  priceLabel: string;
  priceSubtext: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
}

export interface BillingInvoice {
  id: string;
  date: string;
  amountUsd: string;
  status: "Paid" | "Pending" | "Failed";
}

export const HOBBY_PROJECT_LIMIT = 3;

export const BILLING_PLANS: BillingPlan[] = [
  {
    id: "hobby",
    name: "Hobby",
    priceLabel: "$0",
    priceSubtext: "Forever free",
    features: [
      { label: "3 active projects", included: true },
      { label: "1 workspace canvas view", included: true },
      { label: "Unrestricted traceboard-cli deployment", included: true },
      { label: "Unlimited project spaces", included: false },
      { label: "Priority context parsing", included: false },
      { label: "Team member seats", included: false },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    priceLabel: "$15",
    priceSubtext: "per month",
    features: [
      { label: "Unlimited project spaces", included: true },
      { label: "Infinite canvas generation blocks", included: true },
      { label: "Higher-priority context parsing", included: true },
      { label: "Isolated personal sandbox environments", included: true },
      { label: "Organization-wide context rules", included: false },
      { label: "Unified team billing statement", included: false },
    ],
  },
  {
    id: "team",
    name: "Team / Agency",
    priceLabel: "$100",
    priceSubtext: "per month",
    features: [
      { label: "Enforced across Clerk Organization", included: true },
      { label: "Unlimited team member seats", included: true },
      { label: "Organization-wide context rules", included: true },
      { label: "Unified billing statement", included: true },
      { label: "Collective template injection configs", included: true },
      { label: "Personal sandbox environments", included: false },
    ],
  },
];

export const PUBLIC_PRICING_TIERS: PublicPricingTier[] = [
  {
    id: "hobby",
    name: "Hobby / Free",
    priceLabel: "$0",
    priceSubtext: "/mo",
    features: [
      "3 Active Projects",
      "1 Active Canvas View",
      "Full CLI Sync Pipeline",
    ],
    ctaLabel: "Get Started",
    ctaHref: "/sign-up?redirect_url=%2Fworkspace",
  },
  {
    id: "pro",
    name: "Pro",
    priceLabel: "$15",
    priceSubtext: "- $19 /mo",
    features: [
      "Unlimited Projects",
      "Infinite Canvases",
      "Priority AI Throughput",
    ],
    ctaLabel: "Go Pro Today",
    ctaHref: "/sign-up?redirect_url=%2Fworkspace%2Fbilling%3Fupgrade%3Dpro",
  },
  {
    id: "team",
    name: "Team / Agency",
    priceLabel: "$100",
    priceSubtext: "/mo",
    features: [
      "Unified Org Workspace",
      "Unlimited Team Members",
      "Shared Context Masters",
    ],
    ctaLabel: "Deploy Team",
    ctaHref: "/sign-up?redirect_url=%2Fworkspace%2Fbilling%3Fupgrade%3Dteam",
  },
];

export function mapClerkPlanKeyToBillingPlanId(
  clerkPlanKey: string | undefined,
  _orgId?: string | null | undefined
): BillingPlanId {
  switch (clerkPlanKey) {
    case "pro_plan":
    case "pro_user":
      return "pro";
    case "team_agency_plan":
    case "team_org":
      return "team";
    case "hobby_org":
    case "free_user":
    default:
      return "hobby";
  }
}

export function resolveEffectivePlanId(
  clerkPlanKey: string | undefined,
  orgId: string | null | undefined,
  hasEntitlements: boolean
): BillingPlanId {
  if (!hasEntitlements) {
    return "hobby";
  }

  return mapClerkPlanKeyToBillingPlanId(clerkPlanKey, orgId);
}

export function resolveActivePlanId(
  isOrganizationContext: boolean,
  clerkPlanKey?: string,
  hasEntitlements = true
): BillingPlanId {
  return resolveEffectivePlanId(
    clerkPlanKey ?? "free_user",
    isOrganizationContext ? "org" : null,
    hasEntitlements
  );
}

export function getProjectLimit(planId: BillingPlanId): number | null {
  return planId === "hobby" ? HOBBY_PROJECT_LIMIT : null;
}

export function isAtProjectLimit(
  ownedProjectCount: number,
  planId: BillingPlanId
): boolean {
  const limit = getProjectLimit(planId);
  return limit !== null && ownedProjectCount >= limit;
}
