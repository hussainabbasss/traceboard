import { type ReactNode } from "react";

import { EditorShell } from "@/components/editor/editor-shell";
import { SidebarProvider } from "@/components/editor/sidebar-context";
import { getPersonalProjectCountForCurrentUser, getProjectsForCurrentUser } from "@/lib/projects";

interface MainWorkspaceLayoutProps {
  children: ReactNode;
}

export default async function MainWorkspaceLayout({
  children,
}: MainWorkspaceLayoutProps) {
  const [projects, ownedProjectCount] = await Promise.all([
    getProjectsForCurrentUser(),
    getPersonalProjectCountForCurrentUser(),
  ]);

  return (
    <SidebarProvider defaultOpen overlayMode={false}>
      <EditorShell
        projects={projects}
        ownedProjectCount={ownedProjectCount}
        projectName="Workspace"
        activeAssetName="Overview"
      >
        {children}
      </EditorShell>
    </SidebarProvider>
  );
}
