"use client";

import {
  CreateOrganization,
  useOrganization,
} from "@clerk/nextjs";
import {
  Check,
  Minus,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { PlanCheckoutButton } from "@/components/billing/plan-checkout-button";
import { BillingHistorySection } from "@/components/billing/billing-history-section";
import { SubscriptionPortalButton } from "@/components/billing/subscription-portal-button";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { clerkAppearance } from "@/lib/clerk-appearance";
import {
  BILLING_PLANS,
  getProjectLimit,
  isAtProjectLimit,
  type BillingPlanId,
} from "@/lib/billing-plans";
import { useBillingPlan } from "@/lib/use-billing-plan";
import { formatEntitlementEndDate } from "@/lib/billing-entitlements";
import {
  isOrgProBillingPlan,
  isPersonalProCheckoutAvailable,
  type ClerkCheckoutBillingIds,
} from "@/lib/clerk-billing-plans";
import { cn } from "@/lib/utils";

interface BillingDashboardProps {
  ownedProjectCount: number;
  clerkBillingIds: ClerkCheckoutBillingIds;
  initialBillingPlanId?: BillingPlanId;
}

function PlanBadge({ planId }: { planId: BillingPlanId }) {
  const labels: Record<BillingPlanId, string> = {
    hobby: "Hobby",
    pro: "Pro",
    team: "Team / Agency",
  };

  return (
    <span className="inline-flex items-center rounded-md border border-brand/30 bg-brand/10 px-2.5 py-0.5 text-xs font-medium text-brand">
      {labels[planId]}
    </span>
  );
}

function UsageGauge({
  label,
  used,
  limit,
}: {
  label: string;
  used: number;
  limit: number | null;
}) {
  const isUnlimited = limit === null;
  const isAtLimit = !isUnlimited && used >= limit;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-secondary">{label}</span>
        <span
          className={cn(
            "font-medium",
            isAtLimit ? "text-destructive" : "text-primary"
          )}
        >
          {isUnlimited ? (
            <span className="inline-flex items-center gap-1 text-emerald-400">
              Unlimited
            </span>
          ) : (
            `${used} / ${limit}`
          )}
        </span>
      </div>
      {isUnlimited ? (
        <div className="h-1.5 overflow-hidden rounded-full bg-active">
          <div className="h-full w-full rounded-full bg-emerald-500/60" />
        </div>
      ) : (
        <div className="h-1.5 overflow-hidden rounded-full bg-active">
          <div
            className={cn(
              "h-full rounded-full transition-all",
              isAtLimit ? "bg-destructive" : "bg-brand"
            )}
            style={{ width: `${Math.min((used / limit) * 100, 100)}%` }}
          />
        </div>
      )}
    </div>
  );
}

function PlanActionButton({
  planId,
  activePlanId,
  isOrganizationContext,
  clerkBillingIds,
  onSelectOrganization,
  onMissingConfig,
  onTeamSubscriptionComplete,
}: {
  planId: BillingPlanId;
  activePlanId: BillingPlanId;
  isOrganizationContext: boolean;
  clerkBillingIds: ClerkCheckoutBillingIds;
  onSelectOrganization: () => void;
  onMissingConfig: (message: string) => void;
  onTeamSubscriptionComplete?: () => void;
}) {
  if (planId === activePlanId) {
    return (
      <PlanCheckoutButton
        target="pro"
        label="Current Plan"
        disabled
        className="bg-active text-secondary hover:bg-active"
      />
    );
  }

  if (planId === "hobby") {
    return (
      <PlanCheckoutButton
        target="pro"
        label="Included"
        disabled
        className="bg-active text-secondary hover:bg-active"
      />
    );
  }

  if (planId === "team" && !isOrganizationContext) {
    return (
      <PlanCheckoutButton
        target="team"
        label="Upgrade Team Workspace"
        resolvedBillingPlan={clerkBillingIds.team}
        isOrganizationContext={isOrganizationContext}
        className="bg-brand text-primary-foreground hover:bg-brand/90"
        onMissingConfig={onMissingConfig}
        onSubscriptionComplete={onTeamSubscriptionComplete}
      />
    );
  }

  if (planId === "pro" && isOrganizationContext) {
    return (
      <PlanCheckoutButton
        target="pro"
        label="Personal plans only"
        disabled
        className="bg-active text-secondary hover:bg-active"
      />
    );
  }

  if (planId === "pro") {
    if (isOrgProBillingPlan(clerkBillingIds.pro) && !isOrganizationContext) {
      return (
        <Button
          type="button"
          className="w-full rounded-xl bg-brand text-primary-foreground hover:bg-brand/90"
          onClick={onSelectOrganization}
        >
          Select Organization to Upgrade
        </Button>
      );
    }

    return (
      <PlanCheckoutButton
        target="pro"
        label="Upgrade to Pro"
        resolvedBillingPlan={clerkBillingIds.pro}
        isOrganizationContext={isOrganizationContext}
        className="bg-brand text-primary-foreground hover:bg-brand/90"
        onMissingConfig={onMissingConfig}
      />
    );
  }

  return (
    <PlanCheckoutButton
      target="team"
      label="Upgrade Team Workspace"
      resolvedBillingPlan={clerkBillingIds.team}
      isOrganizationContext={isOrganizationContext}
      className="bg-brand text-primary-foreground hover:bg-brand/90"
      onMissingConfig={onMissingConfig}
      onSubscriptionComplete={onTeamSubscriptionComplete}
    />
  );
}

function BillingDashboard({
  ownedProjectCount,
  clerkBillingIds,
  initialBillingPlanId,
}: BillingDashboardProps) {
  const { organization, isLoaded: isOrgLoaded } = useOrganization();
  const {
    planId: clientPlanId,
    isOrganizationContext,
    isLoaded: isBillingLoaded,
    planStatus,
    periodEnd,
  } = useBillingPlan();
  const searchParams = useSearchParams();
  const [createOrgOpen, setCreateOrgOpen] = useState(false);
  const [upgradeNotice, setUpgradeNotice] = useState<string | null>(null);

  const activePlanId = isBillingLoaded
    ? clientPlanId
    : (initialBillingPlanId ?? "hobby");
  const entitlementEndLabel = formatEntitlementEndDate(periodEnd);
  const projectLimit = getProjectLimit(activePlanId);
  const atProjectLimit = isAtProjectLimit(ownedProjectCount, activePlanId);
  const checkoutPlanReady = isOrganizationContext
    ? Boolean(clerkBillingIds.team)
    : isPersonalProCheckoutAvailable(clerkBillingIds.pro) ||
      isOrgProBillingPlan(clerkBillingIds.pro);
  const showOrgProMisconfig =
    !isOrganizationContext && isOrgProBillingPlan(clerkBillingIds.pro);

  useEffect(() => {
    const upgrade = searchParams.get("upgrade");

    if (upgrade === "pro") {
      setUpgradeNotice(
        "Complete checkout opens below — click Upgrade to Pro to subscribe securely through Clerk."
      );
    }

    if (upgrade === "team") {
      setUpgradeNotice(
        "Complete your Team / Agency subscription below. After payment, you'll create your organization workspace."
      );
    }
  }, [searchParams]);

  const contextScopeText = isOrganizationContext
    ? `Billing for ${organization?.name ?? "organization"} workspace`
    : "Personal account billing";

  const handleTeamSubscriptionComplete = () => {
    if (!isOrganizationContext) {
      setCreateOrgOpen(true);
    }
  };

  if (!isOrgLoaded || !isBillingLoaded) {
    return (
      <div className="flex h-full items-center justify-center bg-base">
        <p className="text-sm text-secondary">Loading billing details…</p>
      </div>
    );
  }

  return (
    <div className="h-full overflow-y-auto bg-base">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:px-10">
        <header className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight text-primary">
            Billing
          </h1>
          <p className="text-sm text-secondary">
            Review your subscription tier, usage limits, and billing history.
          </p>
        </header>

        <Card className="border-default bg-card ring-default/20">
          <CardHeader className="border-b border-default">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-2">
                <CardTitle className="text-lg text-primary">
                  Current subscription
                </CardTitle>
                <CardDescription>{contextScopeText}</CardDescription>
              </div>
              <PlanBadge planId={activePlanId} />
            </div>
          </CardHeader>
          <CardContent className="grid gap-6 pt-6 sm:grid-cols-2">
            <UsageGauge
              label="Projects used"
              used={ownedProjectCount}
              limit={projectLimit}
            />
            <UsageGauge
              label="Workspace canvases"
              used={ownedProjectCount}
              limit={projectLimit}
            />
          </CardContent>
          {atProjectLimit ? (
            <CardFooter className="border-t border-default bg-destructive/5 text-sm text-destructive">
              You have reached the Hobby tier project limit. Upgrade to Pro for
              unlimited project spaces.
            </CardFooter>
          ) : null}
        </Card>

        {upgradeNotice ? (
          <div
            role="status"
            className="rounded-lg border border-default bg-surface px-4 py-3 text-sm text-secondary"
          >
            {upgradeNotice}
          </div>
        ) : null}

        {planStatus === "canceling" && entitlementEndLabel ? (
          <div
            role="status"
            className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-200/90"
          >
            Your subscription is canceled. You keep full plan benefits until{" "}
            <strong>{entitlementEndLabel}</strong>, then your account returns to
            the free tier.
          </div>
        ) : null}

        {showOrgProMisconfig ? (
          <div
            role="status"
            className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-200/90"
          >
            Your <code className="font-mono text-xs">pro_plan</code> is under{" "}
            <strong>Organization Plans</strong> in Clerk. For personal checkout,
            move Pro to <strong>Plans for Users</strong>, or create/select an
            organization and upgrade from the Team card.
          </div>
        ) : null}

        {!checkoutPlanReady ? (
          <div
            role="status"
            className="rounded-lg border border-amber-500/30 bg-amber-500/5 px-4 py-3 text-sm text-amber-200/90"
          >
            Clerk checkout could not find a{" "}
            {isOrganizationContext ? "Team / Agency" : "Pro"} plan with slug{" "}
            <code className="font-mono text-xs">
              {isOrganizationContext ? "team_agency_plan" : "pro_plan"}
            </code>
            . Check Subscription plans in the Clerk Dashboard.
          </div>
        ) : null}

        <section className="space-y-4">
          <h2 className="text-xs font-semibold tracking-wider text-secondary">
            AVAILABLE PLANS
          </h2>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            {BILLING_PLANS.map((plan) => {
              const isCurrent = plan.id === activePlanId;
              const isDimmed =
                isOrganizationContext &&
                (plan.id === "hobby" || plan.id === "pro");

              return (
                <Card
                  key={plan.id}
                  className={cn(
                    "flex flex-col border-default bg-card ring-default/20 transition-opacity",
                    isDimmed && "opacity-50",
                    isCurrent && "ring-1 ring-brand/40"
                  )}
                >
                  <CardHeader>
                    <CardTitle className="text-primary">{plan.name}</CardTitle>
                    <div className="flex items-baseline gap-1 pt-1">
                      <span className="text-3xl font-bold text-primary">
                        {plan.priceLabel}
                      </span>
                      <span className="text-sm text-secondary">
                        {plan.priceSubtext}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent className="flex-1 space-y-3">
                    <ul className="space-y-2.5">
                      {plan.features.map((feature) => (
                        <li
                          key={feature.label}
                          className={cn(
                            "flex items-start gap-2 text-sm",
                            feature.included
                              ? "text-primary"
                              : "text-secondary/60"
                          )}
                        >
                          {feature.included ? (
                            <Check
                              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400"
                              aria-hidden
                            />
                          ) : (
                            <Minus
                              className="mt-0.5 h-4 w-4 shrink-0 text-secondary/40"
                              aria-hidden
                            />
                          )}
                          <span>{feature.label}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                  <CardFooter className="border-t border-default">
                    <PlanActionButton
                      planId={plan.id}
                      activePlanId={activePlanId}
                      isOrganizationContext={isOrganizationContext}
                      clerkBillingIds={clerkBillingIds}
                      onSelectOrganization={() => setCreateOrgOpen(true)}
                      onMissingConfig={setUpgradeNotice}
                      onTeamSubscriptionComplete={handleTeamSubscriptionComplete}
                    />
                  </CardFooter>
                </Card>
              );
            })}
          </div>
          {!isOrganizationContext ? (
            <p className="text-xs text-secondary">
              Team / Agency billing is completed on this page. Subscribe first,
              then create your organization workspace after checkout.
            </p>
          ) : null}
        </section>

        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xs font-semibold tracking-wider text-secondary">
              BILLING HISTORY
            </h2>
            <SubscriptionPortalButton forOrganization={isOrganizationContext} />
          </div>

          <Card className="overflow-hidden border-default bg-card ring-default/20">
            <BillingHistorySection forOrganization={isOrganizationContext} />
          </Card>
        </section>
      </div>

      {createOrgOpen ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="relative w-full max-w-md">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close organization dialog"
              className="absolute -top-10 right-0 text-primary"
              onClick={() => setCreateOrgOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
            <CreateOrganization
              appearance={clerkAppearance}
              afterCreateOrganizationUrl="/workspace/billing"
              skipInvitationScreen
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export { BillingDashboard };
