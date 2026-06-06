import { notFound } from "next/navigation";

import { WorkspaceView } from "@/app/workspace/[projectId]/_components/workspace-view";
import { getWorkspaceSession } from "@/lib/workspace";

interface ProjectWorkspacePageProps {
  params: Promise<{ projectId: string }>;
}

export default async function ProjectWorkspacePage({
  params,
}: ProjectWorkspacePageProps) {
  const { projectId } = await params;
  const session = await getWorkspaceSession(projectId);

  if (!session) {
    notFound();
  }

  return <WorkspaceView projectId={projectId} session={session} />;
}
