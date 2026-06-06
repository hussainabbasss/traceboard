"use client";

import { type ReactNode } from "react";

import { EditorNavbar } from "@/components/editor/editor-navbar";
import {
  ProjectSidebar,
  type ProjectRow,
} from "@/components/editor/project-sidebar";
import { useSidebar } from "@/components/editor/sidebar-context";

interface EditorShellProps {
  projects: ProjectRow[];
  projectName: string;
  activeAssetName: string;
  children: ReactNode;
}

function EditorShell({
  projects,
  projectName,
  activeAssetName,
  children,
}: EditorShellProps) {
  const { isOpen, toggle, overlayMode, setIsOpen } = useSidebar();

  return (
    <div className="relative flex h-screen overflow-hidden bg-base">
      <ProjectSidebar
        projects={projects}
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
          useMenuIcon={overlayMode}
        />

        <main className="h-[calc(100vh-3.5rem)] flex-1 overflow-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}

export { EditorShell };
export type { EditorShellProps };
