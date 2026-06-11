import { redirect } from "next/navigation";
import { type ReactNode } from "react";

import { WorkspaceRoomProvider } from "@/app/workspace/[projectId]/_components/room-provider";
import { EditorShell } from "@/components/editor/editor-shell";
import { SidebarProvider } from "@/components/editor/sidebar-context";
import {
  getPersonalProjectCountForCurrentUser,
  getProjectForCurrentUser,
  getProjectsForCurrentUser,
} from "@/lib/projects";
import { getWorkspaceSession } from "@/lib/workspace";

interface ProjectWorkspaceLayoutProps {
  children: ReactNode;
  params: Promise<{ projectId: string }>;
}

export default async function ProjectWorkspaceLayout({
  children,
  params,
}: ProjectWorkspaceLayoutProps) {
  const { projectId } = await params;
  const [projects, project, workspaceSession, ownedProjectCount] =
    await Promise.all([
      getProjectsForCurrentUser(),
      getProjectForCurrentUser(projectId),
      getWorkspaceSession(projectId),
      getPersonalProjectCountForCurrentUser(),
    ]);

  if (!project) {
    redirect("/workspace");
  }

  const activeAssetName =
    workspaceSession?.activeTab?.title ?? "Workspace";

  return (
    <SidebarProvider defaultOpen={false} overlayMode>
      <EditorShell
        projects={projects}
        ownedProjectCount={ownedProjectCount}
        projectName={project.name}
        activeAssetName={activeAssetName}
      >
        <WorkspaceRoomProvider projectId={projectId}>
          {children}
        </WorkspaceRoomProvider>
      </EditorShell>
    </SidebarProvider>
  );
}
