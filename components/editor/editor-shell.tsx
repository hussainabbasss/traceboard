"use client";

import { type ReactNode } from "react";

import { CreateProjectDialog } from "@/components/editor/create-project-dialog";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import {
  ProjectSidebar,
  type ProjectRow,
} from "@/components/editor/project-sidebar";
import { useSidebar } from "@/components/editor/sidebar-context";
import {
  useWorkspaceUi,
  WorkspaceUiProvider,
} from "@/components/editor/workspace-ui-context";

interface EditorShellProps {
  projects: ProjectRow[];
  ownedProjectCount: number;
  projectName: string;
  activeAssetName: string;
  children: ReactNode;
}

function EditorShellContent({
  projects,
  ownedProjectCount,
  projectName,
  activeAssetName,
  children,
}: EditorShellProps) {
  const { isOpen, toggle, overlayMode, setIsOpen } = useSidebar();
  const { createProjectOpen, setCreateProjectOpen } = useWorkspaceUi();

  return (
    <div className="relative flex h-screen overflow-hidden bg-base">
      <ProjectSidebar
        projects={projects}
        ownedProjectCount={ownedProjectCount}
        isOpen={isOpen}
        overlayMode={overlayMode}
        onClose={() => setIsOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <EditorNavbar
          sidebarOpen={isOpen}
          onSidebarToggle={toggle}
          projectName={projectName}
          activeAssetName={activeAssetName}
          projects={projects}
          useMenuIcon={overlayMode}
        />

        <main className="h-[calc(100vh-3.5rem)] flex-1 overflow-hidden">
          {children}
        </main>
      </div>

      <CreateProjectDialog
        open={createProjectOpen}
        onOpenChange={setCreateProjectOpen}
      />
    </div>
  );
}

function EditorShell(props: EditorShellProps) {
  return (
    <WorkspaceUiProvider>
      <EditorShellContent {...props} />
    </WorkspaceUiProvider>
  );
}

export { EditorShell };
export type { EditorShellProps };
