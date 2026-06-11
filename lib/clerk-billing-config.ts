/** Clerk Dashboard plan keys (slugs) — must match Subscription plans in Clerk. */
export const CLERK_PLAN_KEYS = {
  free: "free_user",
  pro: "pro_plan",
  team: "team_agency_plan",
} as const;

/** Clerk internal plan IDs (`cplan_…`) from Dashboard → Subscription plans. */
export function getClerkProBillingId(): string | null {
  const value = process.env.NEXT_PUBLIC_CLERK_PRO_PLAN_ID;
  return value?.trim() || null;
}

export function getClerkTeamBillingId(): string | null {
  const value = process.env.NEXT_PUBLIC_CLERK_TEAM_PLAN_ID;
  return value?.trim() || null;
}

export function getClerkCheckoutBillingId(
  target: "pro" | "team"
): string | null {
  return target === "pro" ? getClerkProBillingId() : getClerkTeamBillingId();
}

export function getMissingClerkBillingConfigMessage(
  target: "pro" | "team"
): string {
  const slug =
    target === "pro" ? CLERK_PLAN_KEYS.pro : CLERK_PLAN_KEYS.team;
  const preferredTab =
    target === "pro" ? "Plans for Users" : "Plans for Organizations";

  return `Could not find a Clerk plan with slug "${slug}". In Clerk Dashboard → Subscription plans, add it under ${preferredTab} (or ensure the plan key matches exactly).`;
}
