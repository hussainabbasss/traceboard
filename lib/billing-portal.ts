export function getPersonalBillingPortalUrl(): string {
  return "/workspace/billing";
}

export function getOrganizationBillingPortalUrl(): string {
  return "/workspace/billing";
}

export function getBillingPortalUrl(isOrganizationContext: boolean): string {
  return isOrganizationContext
    ? getOrganizationBillingPortalUrl()
    : getPersonalBillingPortalUrl();
}
