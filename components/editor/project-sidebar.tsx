"use client";

import { OrganizationSwitcher } from "@clerk/nextjs";
import { CreditCard, FolderKanban, LayoutDashboard, MoreVertical, Plus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTransition } from "react";

import { deleteProject } from "@/app/actions/projects";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ProjectLimitTooltipContent } from "@/components/editor/workspace-overview-header";
import { useWorkspaceUi } from "@/components/editor/workspace-ui-context";
import { InlineTooltip } from "@/components/ui/inline-tooltip";
import { isAtProjectLimit } from "@/lib/billing-plans";
import { useBillingPlan } from "@/lib/use-billing-plan";
import { organizationSwitcherAppearance } from "@/lib/clerk-appearance";
import { cn } from "@/lib/utils";

interface ProjectRow {
  id: string;
  name: string;
}

interface ProjectSidebarProps {
  projects: ProjectRow[];
  ownedProjectCount: number;
  isOpen: boolean;
  overlayMode?: boolean;
  onClose?: () => void;
  className?: string;
}

function ProjectSidebar({
  projects,
  ownedProjectCount,
  isOpen,
  overlayMode = false,
  onClose,
  className,
}: ProjectSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { openCreateProject } = useWorkspaceUi();
  const { planId, isOrganizationContext, isLoaded: isBillingLoaded } =
    useBillingPlan();
  const [isDeleting, startDeleteTransition] = useTransition();

  const projectLimitReached =
    isBillingLoaded &&
    !isOrganizationContext &&
    isAtProjectLimit(ownedProjectCount, planId);

  const pathSegments = pathname.split("/");
  const activeProjectId =
    pathSegments[1] === "workspace" &&
    pathSegments[2] &&
    pathSegments[2] !== "billing"
      ? pathSegments[2]
      : undefined;
  const isOverviewActive = pathname === "/workspace";
  const isBillingActive = pathname === "/workspace/billing";

  const handleDeleteProject = (projectId: string) => {
    startDeleteTransition(async () => {
      await deleteProject(projectId, { activeProjectId });
      router.refresh();
    });
  };

  return (
    <>
      <aside
        aria-hidden={!isOpen}
        className={cn(
          "flex h-screen w-[260px] shrink-0 flex-col border-r border-default bg-sidebar transition-transform duration-300 ease-in-out",
          overlayMode && "fixed inset-y-0 left-0 z-40 shadow-xl",
          overlayMode && !isOpen && "-translate-x-full",
          !overlayMode && !isOpen && "hidden",
          className
        )}
      >
        <ScrollArea className="flex-1">
          <div className="space-y-4 p-3">
            <div className="border-b border-default px-2 pb-4">
              <Image
                src="/logo.png"
                alt="Traceboard"
                width={1432}
                height={459}
                className="h-8 w-auto max-w-full"
                priority
              />
            </div>

            <nav aria-label="Workspace">
              <h2 className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-secondary">
                Dashboard
              </h2>
              <ul className="mt-1 space-y-1">
                <li>
                  <Link
                    href="/workspace"
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-primary transition-colors hover:bg-active",
                      isOverviewActive && "bg-active"
                    )}
                  >
                    <LayoutDashboard className="h-4 w-4 shrink-0 text-secondary" />
                    <span>Overview</span>
                  </Link>
                </li>
                <li>
                  <Link
                    href="/workspace/billing"
                    className={cn(
                      "flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-primary transition-colors hover:bg-active",
                      isBillingActive && "bg-active"
                    )}
                  >
                    <CreditCard className="h-4 w-4 shrink-0 text-secondary" />
                    <span>Billing</span>
                  </Link>
                </li>
              </ul>
            </nav>

            <nav aria-label="Team">
              <h2 className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-secondary">
                Team
              </h2>
              <div className="px-1">
                <OrganizationSwitcher
                  appearance={organizationSwitcherAppearance}
                  hidePersonal={false}
                  afterSelectOrganizationUrl="/workspace"
                  afterSelectPersonalUrl="/workspace"
                />
              </div>
            </nav>

            <nav aria-label="Projects">
              <h2 className="px-2 py-1.5 text-xs font-medium uppercase tracking-wide text-secondary">
                Projects
              </h2>
              <ul className="mt-1 space-y-1">
                {projects.length > 0 ? (
                  projects.map((project) => {
                    const isActive = project.id === activeProjectId;

                    return (
                      <li key={project.id}>
                        <div
                          className={cn(
                            "group relative flex items-center rounded-lg",
                            isActive && "bg-active"
                          )}
                        >
                          <Link
                            href={`/workspace/${project.id}`}
                            className={cn(
                              "flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-primary transition-colors hover:bg-active",
                              isActive && "bg-active"
                            )}
                          >
                            <FolderKanban className="h-4 w-4 shrink-0 text-secondary" />
                            <span className="truncate">{project.name}</span>
                          </Link>

                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button
                                  type="button"
                                  variant="ghost"
                                  size="icon-xs"
                                  aria-label={`${project.name} options`}
                                  className="absolute top-1/2 right-1 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100"
                                />
                              }
                            >
                              <MoreVertical className="h-4 w-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end" className="min-w-40">
                              <DropdownMenuItem>Edit Name</DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                disabled={isDeleting}
                                onClick={() => handleDeleteProject(project.id)}
                              >
                                Delete Project
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </li>
                    );
                  })
                ) : (
                  <li className="px-2 py-3 text-xs text-secondary">
                    No projects yet.
                  </li>
                )}
              </ul>
            </nav>
          </div>
        </ScrollArea>

        <div className="border-t border-default p-3">
          {projectLimitReached ? (
            <InlineTooltip
              content={<ProjectLimitTooltipContent />}
              className="w-full"
              side="top"
            >
              <Button
                type="button"
                className="w-full rounded-xl bg-active text-secondary hover:bg-active cursor-not-allowed"
                disabled
              >
                <Plus className="h-4 w-4" />
                New Project (Hobby Limit Reached)
              </Button>
            </InlineTooltip>
          ) : (
            <Button
              type="button"
              className="w-full rounded-xl bg-brand text-primary-foreground hover:bg-brand/90"
              onClick={openCreateProject}
            >
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          )}
        </div>
      </aside>

      {overlayMode && isOpen ? (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-30 bg-black/40 transition-opacity duration-300"
          onClick={onClose}
        />
      ) : null}
    </>
  );
}

export { ProjectSidebar };
export type { ProjectRow, ProjectSidebarProps };
