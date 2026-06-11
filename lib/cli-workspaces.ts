import "server-only";

import { db } from "@/lib/db";
import { userCanAccessProject } from "@/lib/projects";
import {
  type BillingClaims,
} from "@/lib/billing-session";
import { hasBillingEntitlements } from "@/lib/billing-entitlements";
import { resolveEffectivePlanId } from "@/lib/billing-plans";

export interface CliWorkspaceSummary {
  id: string;
  name: string;
}

export async function getCliWorkspacesForUser(
  userId: string,
  orgId: string | null,
  claims: BillingClaims
): Promise<CliWorkspaceSummary[]> {
  const entitled = hasBillingEntitlements(claims);
  const planId = resolveEffectivePlanId(claims.planKey, orgId, entitled);

  if (orgId && entitled && planId === "team") {
    return db.project.findMany({
      where: { orgId },
      select: { id: true, name: true },
      orderBy: { updatedAt: "desc" },
    });
  }

  return db.project.findMany({
    where: { ownerId: userId, orgId: null },
    take: planId === "pro" ? undefined : 3,
    select: { id: true, name: true },
    orderBy: { updatedAt: "desc" },
  });
}

export async function userCanAccessCliWorkspace(
  userId: string,
  workspaceId: string,
  orgId?: string | null
): Promise<boolean> {
  return userCanAccessProject(userId, workspaceId, orgId);
}
