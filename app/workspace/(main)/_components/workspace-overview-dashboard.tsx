"use client";

import { FolderKanban, Plus, Users } from "lucide-react";
import Link from "next/link";

import {
  OrganizationWorkspaceHeader,
  PersonalWorkspaceHeader,
  ProjectLimitTooltipContent,
} from "@/components/editor/workspace-overview-header";
import { useWorkspaceUi } from "@/components/editor/workspace-ui-context";
import { InlineTooltip } from "@/components/ui/inline-tooltip";
import { isAtProjectLimit } from "@/lib/billing-plans";
import { useBillingPlan } from "@/lib/use-billing-plan";
import type {
  OverviewPersonalProject,
  OverviewSharedProject,
} from "@/lib/projects";
import { cn } from "@/lib/utils";

interface WorkspaceOverviewDashboardProps {
  personalProjects: OverviewPersonalProject[];
  sharedProjects: OverviewSharedProject[];
  ownedProjectCount: number;
}

function formatLastEdited(date: Date): string {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function CreateProjectTile({
  onClick,
  disabled,
}: {
  onClick: () => void;
  disabled: boolean;
}) {
  const tile = (
    <button
      type="button"
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={cn(
        "group flex min-h-[104px] w-full flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-default bg-transparent p-4 transition-colors",
        disabled
          ? "cursor-not-allowed opacity-60"
          : "hover:border-brand/50 hover:bg-surface"
      )}
    >
      <Plus
        className={cn(
          "h-5 w-5 text-secondary transition-colors",
          !disabled && "group-hover:text-brand"
        )}
        aria-hidden
      />
      <span
        className={cn(
          "text-sm text-secondary transition-colors",
          !disabled && "group-hover:text-primary"
        )}
      >
        New project
      </span>
    </button>
  );

  if (disabled) {
    return (
      <InlineTooltip content={<ProjectLimitTooltipContent />} side="bottom">
        {tile}
      </InlineTooltip>
    );
  }

  return tile;
}

function WorkspaceOverviewDashboard({
  personalProjects,
  sharedProjects,
  ownedProjectCount,
}: WorkspaceOverviewDashboardProps) {
  const { openCreateProject } = useWorkspaceUi();
  const { planId, isOrganizationContext, isLoaded: isBillingLoaded } =
    useBillingPlan();
  const projectLimitReached =
    isBillingLoaded &&
    !isOrganizationContext &&
    isAtProjectLimit(ownedProjectCount, planId);

  const handleCreateProject = () => {
    if (!projectLimitReached) {
      openCreateProject();
    }
  };

  return (
    <div className="h-full overflow-y-auto bg-base">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-6 py-10 md:px-10">
        {isOrganizationContext ? (
          <OrganizationWorkspaceHeader />
        ) : (
          <PersonalWorkspaceHeader />
        )}

        <section className="space-y-4">
          <h2 className="text-xs font-semibold tracking-wider text-secondary">
            RECENT CANVAS WORKSPACES
          </h2>
          {personalProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {personalProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/workspace/${project.id}`}
                  className="group flex flex-col gap-3 rounded-xl border border-default bg-surface p-4 transition-colors hover:border-brand/50 hover:bg-active"
                >
                  <div className="flex items-center gap-2.5">
                    <FolderKanban
                      className="h-4 w-4 shrink-0 text-secondary"
                      aria-hidden
                    />
                    <span className="truncate font-medium text-primary">
                      {project.name}
                    </span>
                  </div>
                  <p className="text-xs text-secondary">
                    Last edited {formatLastEdited(project.updatedAt)}
                  </p>
                </Link>
              ))}
              <CreateProjectTile
                onClick={handleCreateProject}
                disabled={projectLimitReached}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <CreateProjectTile
                onClick={handleCreateProject}
                disabled={projectLimitReached}
              />
            </div>
          )}
        </section>

        <div
          className="border-t border-default/40"
          role="separator"
          aria-hidden
        />

        <section className="space-y-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-secondary" aria-hidden />
            <h2 className="text-xs font-semibold tracking-wider text-secondary">
              SHARED WITH ME
            </h2>
          </div>

          {sharedProjects.length > 0 ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {sharedProjects.map((project) => (
                <Link
                  key={project.id}
                  href={`/workspace/${project.id}`}
                  className="group flex flex-col gap-2.5 rounded-xl border border-default bg-surface p-4 transition-colors hover:border-emerald-500/40 hover:bg-active"
                >
                  <div className="flex items-center gap-2.5">
                    <Users
                      className="h-4 w-4 shrink-0 text-secondary"
                      aria-hidden
                    />
                    <span className="truncate font-medium text-primary">
                      {project.name}
                    </span>
                  </div>
                  <span className="inline-flex w-fit rounded-md bg-active px-2 py-0.5 text-[10px] font-medium text-secondary">
                    {project.ownerLabel}
                  </span>
                  <p className="text-xs text-secondary">
                    Last edited {formatLastEdited(project.updatedAt)}
                  </p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-default bg-transparent px-6 py-12 text-center text-sm text-secondary">
              No workspaces have been shared with you yet.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}

export { WorkspaceOverviewDashboard };
