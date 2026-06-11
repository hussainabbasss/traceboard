"use client";

import { ClerkLoaded, UserButton } from "@clerk/nextjs";
import {
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
} from "lucide-react";
import { usePathname } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  WorkspaceSearchBox,
  type ProjectRow,
} from "@/components/editor/workspace-search-box";
import {
  userButtonAppearance,
  userProfileAppearance,
} from "@/lib/clerk-appearance";
import { cn } from "@/lib/utils";

interface EditorNavbarProps {
  sidebarOpen: boolean;
  onSidebarToggle: () => void;
  projectName: string;
  activeAssetName: string;
  projects: ProjectRow[];
  useMenuIcon?: boolean;
  className?: string;
}

function EditorNavbar({
  sidebarOpen,
  onSidebarToggle,
  projectName,
  activeAssetName,
  projects,
  useMenuIcon = false,
  className,
}: EditorNavbarProps) {
  const pathname = usePathname();
  const resolvedAssetName =
    pathname === "/workspace/billing" ? "Billing" : activeAssetName;

  return (
    <header
      className={cn(
        "flex h-14 w-full shrink-0 items-center gap-4 border-b border-default bg-sidebar px-4",
        className
      )}
    >
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={sidebarOpen ? "Close sidebar" : "Open sidebar"}
          aria-expanded={sidebarOpen}
          onClick={onSidebarToggle}
        >
          {useMenuIcon ? (
            <Menu className="h-5 w-5" />
          ) : sidebarOpen ? (
            <PanelLeftClose className="h-5 w-5" />
          ) : (
            <PanelLeftOpen className="h-5 w-5" />
          )}
        </Button>

        <nav
          aria-label="Workspace breadcrumb"
          className="flex min-w-0 items-center gap-1.5 text-sm"
        >
          <span className="truncate text-primary">{projectName}</span>
          <span className="text-secondary" aria-hidden="true">
            &gt;
          </span>
          <span className="truncate text-secondary">{resolvedAssetName}</span>
        </nav>
      </div>

      <div className="hidden w-full max-w-md px-4 md:block">
        <WorkspaceSearchBox projects={projects} />
      </div>

      <div className="flex shrink-0 items-center gap-2">
        <ClerkLoaded>
          <UserButton
            appearance={userButtonAppearance}
            userProfileProps={{ appearance: userProfileAppearance }}
            afterSignOutUrl="/"
          />
        </ClerkLoaded>
      </div>
    </header>
  );
}

export { EditorNavbar };
export type { EditorNavbarProps };
