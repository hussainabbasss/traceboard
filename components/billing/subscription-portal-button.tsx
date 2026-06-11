"use client";

import { SubscriptionDetailsButton } from "@clerk/nextjs/experimental";
import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { clerkAppearance } from "@/lib/clerk-appearance";

interface SubscriptionPortalButtonProps {
  forOrganization?: boolean;
}

function SubscriptionPortalButton({
  forOrganization = false,
}: SubscriptionPortalButtonProps) {
  return (
    <SubscriptionDetailsButton
      for={forOrganization ? "organization" : "user"}
      subscriptionDetailsProps={{ appearance: clerkAppearance }}
    >
      <Button
        type="button"
        variant="outline"
        className="rounded-xl border-default text-primary hover:bg-active"
      >
        <ExternalLink className="h-4 w-4" />
        Manage Invoices &amp; Payment Methods
      </Button>
    </SubscriptionDetailsButton>
  );
}

export { SubscriptionPortalButton };
