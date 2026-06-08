"use client";

import { FileText, Layout, Plus } from "lucide-react";
import { useTransition } from "react";

import {
  closeTab,
  createWorkspaceAsset,
  setActiveTab,
} from "@/app/actions/workspace";
import { CollaboratorCursorsOverlay } from "@/app/workspace/[projectId]/_components/collaborator-cursors";
import { useWorkspaceTabSync } from "@/app/workspace/[projectId]/_components/use-workspace-tab-sync";
import { WorkspaceCanvas } from "@/app/workspace/[projectId]/_components/workspace-canvas";
import { WorkspaceDocumentClient } from "@/app/workspace/[projectId]/_components/workspace-document-client";
import { WorkspaceEmptyState } from "@/app/workspace/[projectId]/_components/workspace-empty-state";
import { WorkspaceSettingsTrigger } from "@/app/workspace/[projectId]/_components/workspace-settings-dialog";
import { VoiceConnectControls } from "@/app/workspace/[projectId]/_components/voice-connect-controls";
import { WorkspaceTabItem } from "@/app/workspace/[projectId]/_components/workspace-tab-item";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  WorkspacePreferencesProvider,
  useWorkspacePreferences,
} from "@/lib/workspace-preferences";
import type { WorkspaceSession, WorkspaceTab } from "@/lib/workspace";
import type { DocumentType } from "@prisma/client";

interface WorkspaceShellProps {
  projectId: string;
  initialSession: WorkspaceSession;
}

function createOptimisticTab(type: "DOCUMENT" | "CANVAS"): WorkspaceTab {
  return {
    id: `optimistic-${crypto.randomUUID()}`,
    title: type === "DOCUMENT" ? "Untitled Document" : "Untitled Canvas",
    type: type as DocumentType,
  };
}

function WorkspaceShellContent({
  projectId,
  initialSession,
}: WorkspaceShellProps) {
  const [, startTransition] = useTransition();
  const { compactTabBar } = useWorkspacePreferences();
  const {
    tabs,
    activeTabId,
    broadcastTabCreated,
    broadcastTabClosed,
    broadcastTabTitleUpdated,
    broadcastTabActivated,
  } = useWorkspaceTabSync({ projectId, initialSession });

  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? null;
  const isRealDocumentId =
    activeTabId !== null && !activeTabId.startsWith("optimistic-");

  function handleCreate(type: "DOCUMENT" | "CANVAS") {
    const optimisticTab = createOptimisticTab(type);
    const previousActiveTabId = activeTabId;

    broadcastTabCreated(optimisticTab, optimisticTab.id);

    startTransition(async () => {
      try {
        const created = await createWorkspaceAsset(projectId, type);
        const createdTab: WorkspaceTab = {
          id: created.id,
          title: created.title,
          type: created.type as DocumentType,
        };

        broadcastTabClosed(optimisticTab.id, created.id);
        broadcastTabCreated(createdTab, created.id);
      } catch {
        broadcastTabClosed(optimisticTab.id, previousActiveTabId);
      }
    });
  }

  function handleSelectTab(assetId: string) {
    if (assetId === activeTabId) {
      return;
    }

    broadcastTabActivated(assetId);

    if (assetId.startsWith("optimistic-")) {
      return;
    }

    startTransition(async () => {
      await setActiveTab(projectId, assetId);
    });
  }

  function handleCloseTab(event: React.MouseEvent, assetId: string) {
    event.stopPropagation();

    const closedIndex = tabs.findIndex((tab) => tab.id === assetId);
    const nextTabs = tabs.filter((tab) => tab.id !== assetId);

    let nextActiveTabId: string | null = activeTabId;

    if (activeTabId === assetId) {
      if (nextTabs.length === 0) {
        nextActiveTabId = null;
      } else if (closedIndex < nextTabs.length) {
        nextActiveTabId = nextTabs[closedIndex].id;
      } else {
        nextActiveTabId = nextTabs[nextTabs.length - 1].id;
      }
    }

    broadcastTabClosed(assetId, nextActiveTabId);

    if (assetId.startsWith("optimistic-")) {
      return;
    }

    startTransition(async () => {
      await closeTab(projectId, assetId);
    });
  }

  function handleTitleUpdated(assetId: string, title: string) {
    broadcastTabTitleUpdated(assetId, title);
  }

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-10 shrink-0 items-stretch border-b border-default bg-sidebar">
        <div className="flex min-w-0 flex-1 items-stretch overflow-x-auto">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label="Create workspace asset"
                  className="mx-1 my-1 shrink-0 rounded-md"
                />
              }
            >
              <Plus className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="min-w-48">
              <DropdownMenuItem onClick={() => handleCreate("DOCUMENT")}>
                <FileText className="h-4 w-4" />
                Create Document
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleCreate("CANVAS")}>
                <Layout className="h-4 w-4" />
                Create Canvas
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          {tabs.map((tab) => (
            <WorkspaceTabItem
              key={tab.id}
              tab={tab}
              projectId={projectId}
              isActive={tab.id === activeTabId}
              compact={compactTabBar}
              onSelect={handleSelectTab}
              onClose={handleCloseTab}
              onTitleUpdated={handleTitleUpdated}
            />
          ))}
        </div>

        <div className="flex shrink-0 items-center border-l border-default">
          <VoiceConnectControls />
          <WorkspaceSettingsTrigger projectId={projectId} />
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-hidden">
        <CollaboratorCursorsOverlay>
          {tabs.length === 0 ? (
            <WorkspaceEmptyState />
          ) : activeTab?.type === "CANVAS" && isRealDocumentId ? (
            <WorkspaceCanvas documentId={activeTabId} />
          ) : activeTab?.type === "DOCUMENT" && isRealDocumentId ? (
            <WorkspaceDocumentClient
              key={activeTabId}
              projectId={projectId}
              documentId={activeTabId}
            />
          ) : (
            <WorkspaceEmptyState />
          )}
        </CollaboratorCursorsOverlay>
      </div>
    </div>
  );
}

function WorkspaceShell(props: WorkspaceShellProps) {
  return (
    <WorkspacePreferencesProvider projectId={props.projectId}>
      <WorkspaceShellContent {...props} />
    </WorkspacePreferencesProvider>
  );
}

export { WorkspaceShell };
