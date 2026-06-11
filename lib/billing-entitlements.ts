import { CLERK_PLAN_KEYS } from "@/lib/clerk-billing-config";
import type { BillingClaims } from "@/lib/clerk-billing-plans";

export type BillingEntitlementStatus =
  | "active"
  | "canceling"
  | "past_due"
  | "inactive";

interface SubscriptionItemLike {
  status: string;
  periodEnd?: number | Date | null;
  endedAt?: number | Date | null;
  canceledAt?: number | Date | null;
  plan?: { slug?: string } | null;
}

function toTimestamp(value: number | Date | null | undefined): number | null {
  if (value == null) {
    return null;
  }

  return value instanceof Date ? value.getTime() : value;
}

export function isPaidPlanSlug(slug: string | undefined | null): boolean {
  if (!slug || slug === CLERK_PLAN_KEYS.free) {
    return false;
  }

  return slug === CLERK_PLAN_KEYS.pro || slug === CLERK_PLAN_KEYS.team;
}

export function isSubscriptionItemEntitled(item: SubscriptionItemLike): boolean {
  const slug = item.plan?.slug;

  if (!isPaidPlanSlug(slug)) {
    return false;
  }

  const now = Date.now();
  const periodEnd = toTimestamp(item.periodEnd);
  const endedAt = toTimestamp(item.endedAt);

  if (endedAt !== null && endedAt <= now) {
    return false;
  }

  if (periodEnd !== null && periodEnd <= now) {
    return false;
  }

  if (item.status === "active" || item.status === "past_due") {
    return true;
  }

  if (item.status === "canceled") {
    return periodEnd === null || periodEnd > now;
  }

  return false;
}

export function resolveEntitlementStatus(
  item: SubscriptionItemLike
): BillingEntitlementStatus {
  if (!isSubscriptionItemEntitled(item)) {
    return "inactive";
  }

  if (item.status === "past_due") {
    return "past_due";
  }

  if (item.status === "canceled" || toTimestamp(item.canceledAt) !== null) {
    return "canceling";
  }

  return "active";
}

export function resolveClaimsFromSubscriptionItems(
  items: SubscriptionItemLike[]
): BillingClaims {
  const entitledItems = items.filter(isSubscriptionItemEntitled);

  if (entitledItems.length === 0) {
    return {
      planKey: CLERK_PLAN_KEYS.free,
      status: "inactive",
      periodEnd: null,
    };
  }

  const paidItem =
    entitledItems.find((item) => item.plan?.slug === CLERK_PLAN_KEYS.team) ??
    entitledItems.find((item) => item.plan?.slug === CLERK_PLAN_KEYS.pro) ??
    entitledItems[0];

  const periodEndValue = paidItem.periodEnd;
  const periodEnd =
    periodEndValue instanceof Date
      ? periodEndValue
      : periodEndValue
        ? new Date(periodEndValue)
        : null;

  return {
    planKey: paidItem.plan?.slug ?? CLERK_PLAN_KEYS.free,
    status: resolveEntitlementStatus(paidItem),
    periodEnd,
  };
}

export function hasBillingEntitlements(claims: BillingClaims): boolean {
  return (
    claims.status === "active" ||
    claims.status === "canceling" ||
    claims.status === "past_due"
  );
}

export function formatEntitlementEndDate(periodEnd: Date | null | undefined): string | null {
  if (!periodEnd) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(periodEnd);
}
