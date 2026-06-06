import { type ReactNode } from "react";

import { EditorShell } from "@/components/editor/editor-shell";
import { SidebarProvider } from "@/components/editor/sidebar-context";
import { getProjectsForCurrentUser } from "@/lib/projects";

interface MainWorkspaceLayoutProps {
  children: ReactNode;
}

export default async function MainWorkspaceLayout({
  children,
}: MainWorkspaceLayoutProps) {
  const projects = await getProjectsForCurrentUser();

  return (
    <SidebarProvider defaultOpen overlayMode={false}>
      <EditorShell
        projects={projects}
        projectName="Workspace"
        activeAssetName="Overview"
      >
        {children}
      </EditorShell>
    </SidebarProvider>
  );
}
