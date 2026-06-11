"use client";

import { CheckoutButton } from "@clerk/nextjs/experimental";
import { useSession } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  getClerkCheckoutBillingId,
  getMissingClerkBillingConfigMessage,
} from "@/lib/clerk-billing-config";
import type { ResolvedClerkBillingPlan } from "@/lib/clerk-billing-plans";
import { clerkAppearance } from "@/lib/clerk-appearance";
import { cn } from "@/lib/utils";

interface PlanCheckoutButtonProps {
  target: "pro" | "team";
  label: string;
  className?: string;
  disabled?: boolean;
  resolvedBillingPlan?: ResolvedClerkBillingPlan | null;
  isOrganizationContext?: boolean;
  onMissingConfig?: (message: string) => void;
  onSubscriptionComplete?: () => void;
}

function PlanCheckoutButton({
  target,
  label,
  className,
  disabled = false,
  resolvedBillingPlan,
  isOrganizationContext = false,
  onMissingConfig,
  onSubscriptionComplete,
}: PlanCheckoutButtonProps) {
  const router = useRouter();
  const { session } = useSession();
  const clerkBillingId = resolvedBillingPlan?.id ?? getClerkCheckoutBillingId(target);
  const checkoutFor =
    target === "team" && !isOrganizationContext
      ? "user"
      : resolvedBillingPlan?.forPayerType === "org"
        ? "organization"
        : "user";

  const handleSubscriptionComplete = () => {
    void session?.reload().then(() => {
      router.refresh();
      onSubscriptionComplete?.();
    });
  };

  if (disabled) {
    return (
      <Button type="button" disabled className={cn("w-full rounded-xl", className)}>
        {label}
      </Button>
    );
  }

  if (!clerkBillingId) {
    return (
      <Button
        type="button"
        className={cn("w-full rounded-xl", className)}
        onClick={() =>
          onMissingConfig?.(getMissingClerkBillingConfigMessage(target))
        }
      >
        {label}
      </Button>
    );
  }

  return (
    <CheckoutButton
      planId={clerkBillingId}
      planPeriod="month"
      for={checkoutFor}
      newSubscriptionRedirectUrl="/workspace/billing"
      onSubscriptionComplete={handleSubscriptionComplete}
      checkoutProps={{ appearance: clerkAppearance }}
    >
      <Button type="button" className={cn("w-full rounded-xl", className)}>
        {label}
      </Button>
    </CheckoutButton>
  );
}

export { PlanCheckoutButton };
