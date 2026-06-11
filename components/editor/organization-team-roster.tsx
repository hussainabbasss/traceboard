"use client";

import {
  OrganizationProfile,
  useAuth,
  useOrganization,
} from "@clerk/nextjs";
import { ChevronDown, UserPlus, X } from "lucide-react";
import Image from "next/image";
import { useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { InlineTooltip } from "@/components/ui/inline-tooltip";
import { organizationProfileAppearance } from "@/lib/clerk-appearance";
import { cn } from "@/lib/utils";

interface RosterMember {
  id: string;
  name: string;
  email: string;
  imageUrl: string;
  role: string;
}

function formatRole(role: string): string {
  return role === "org:admin" ? "Admin" : "Member";
}

function MemberAvatar({
  member,
  className,
}: {
  member: RosterMember;
  className?: string;
}) {
  return (
    <InlineTooltip
      content={
        <span className="flex flex-col gap-0.5 text-left">
          <span className="font-medium text-primary">{member.name}</span>
          <span>{member.email}</span>
          <span className="text-brand">{formatRole(member.role)}</span>
        </span>
      }
    >
      <span
        tabIndex={0}
        className={cn(
          "inline-flex h-8 w-8 shrink-0 overflow-hidden rounded-full ring-2 ring-base focus:outline-none focus-visible:ring-brand",
          className
        )}
      >
        {member.imageUrl ? (
          <Image
            src={member.imageUrl}
            alt={member.name}
            width={32}
            height={32}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center bg-active text-xs font-medium text-primary">
            {member.name.charAt(0).toUpperCase()}
          </span>
        )}
      </span>
    </InlineTooltip>
  );
}

function OrganizationTeamRoster() {
  const { orgRole } = useAuth();
  const { organization, memberships, isLoaded } = useOrganization({
    memberships: {
      pageSize: 100,
      keepPreviousData: true,
    },
  });
  const [orgProfileOpen, setOrgProfileOpen] = useState(false);

  const isAdmin = orgRole === "org:admin";

  if (!isLoaded) {
    return (
      <div className="h-8 w-48 animate-pulse rounded-lg bg-active" aria-hidden />
    );
  }

  if (!organization) {
    return null;
  }

  const rosterMembers: RosterMember[] =
    memberships?.data?.map((membership) => {
      const user = membership.publicUserData;

      return {
        id: membership.id,
        name:
          [user?.firstName, user?.lastName].filter(Boolean).join(" ") ||
          user?.identifier ||
          "Member",
        email: user?.identifier ?? "",
        imageUrl: user?.imageUrl ?? "",
        role: membership.role,
      };
    }) ?? [];

  const inlineMembers =
    rosterMembers.length <= 4
      ? rosterMembers
      : rosterMembers.slice(0, 3);
  const overflowMembers =
    rosterMembers.length <= 4 ? [] : rosterMembers.slice(3);
  const overflowCount = overflowMembers.length;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-semibold tracking-wider text-secondary">
          TEAM ROSTER
        </p>
        {isAdmin ? (
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="h-7 rounded-lg border-default text-xs text-primary hover:bg-active"
            onClick={() => setOrgProfileOpen(true)}
          >
            <UserPlus className="h-3.5 w-3.5" />
            Invite Member
          </Button>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {inlineMembers.map((member) => (
          <MemberAvatar key={member.id} member={member} />
        ))}

        {overflowCount > 0 ? (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 gap-1 rounded-full border-default px-2.5 text-xs text-primary hover:bg-active"
                />
              }
            >
              +{overflowCount} More
              <ChevronDown className="h-3.5 w-3.5" aria-hidden />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="start"
              className="max-h-64 min-w-56 overflow-y-auto"
            >
              {overflowMembers.map((member) => (
                <DropdownMenuItem
                  key={member.id}
                  className="flex items-center gap-2.5 py-2"
                  disabled={!isAdmin}
                  onClick={() => {
                    if (isAdmin) {
                      setOrgProfileOpen(true);
                    }
                  }}
                >
                  <MemberAvatar member={member} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm text-primary">
                      {member.name}
                    </span>
                    <span className="block truncate text-xs text-secondary">
                      {member.email} · {formatRole(member.role)}
                    </span>
                  </span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        ) : null}
      </div>

      {isAdmin ? (
        <p className="text-xs text-secondary">
          Admins can change roles or remove members from the organization
          profile.
        </p>
      ) : null}

      {orgProfileOpen ? (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/60 p-4 sm:items-center">
          <div className="relative w-full max-w-4xl min-w-[min(100%,20rem)] sm:max-w-[56rem]">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Close organization profile"
              className="absolute -top-10 right-0 text-primary"
              onClick={() => setOrgProfileOpen(false)}
            >
              <X className="h-5 w-5" />
            </Button>
            <OrganizationProfile
              appearance={organizationProfileAppearance}
              afterLeaveOrganizationUrl="/workspace"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}

export { OrganizationTeamRoster };
