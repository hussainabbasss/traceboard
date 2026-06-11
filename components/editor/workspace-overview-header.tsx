"use client";

import { useOrganization } from "@clerk/nextjs";
import Link from "next/link";

import { OrganizationBrandMark } from "@/components/editor/organization-brand-mark";
import { OrganizationTeamRoster } from "@/components/editor/organization-team-roster";

function OrganizationWorkspaceHeader() {
  const { organization, isLoaded } = useOrganization();

  if (!isLoaded || !organization) {
    return null;
  }

  return (
    <header className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <OrganizationBrandMark size="lg" />
        <div className="min-w-0 space-y-1">
          <h1 className="truncate text-2xl font-bold tracking-tight text-primary">
            {organization.name} Team Workspace
          </h1>
          <p className="text-sm text-secondary">
            Organization Workspace · Team Environment
          </p>
        </div>
      </div>

      <OrganizationTeamRoster />
    </header>
  );
}

function PersonalWorkspaceHeader() {
  return (
    <header className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight text-primary">
        Welcome back
      </h1>
      <p className="text-sm text-secondary">
        Select a project from the sidebar or click a workspace below to open the
        canvas layout.
      </p>
    </header>
  );
}

function ProjectLimitTooltipContent() {
  return (
    <span>
      You&apos;ve reached the Hobby plan limit of 3 projects.{" "}
      <Link href="/workspace/billing" className="text-brand hover:underline">
        Upgrade to Pro
      </Link>{" "}
      for unlimited project spaces.
    </span>
  );
}

export {
  OrganizationWorkspaceHeader,
  PersonalWorkspaceHeader,
  ProjectLimitTooltipContent,
};
