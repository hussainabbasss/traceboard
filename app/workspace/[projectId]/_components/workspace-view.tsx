import { WorkspaceShell } from "@/app/workspace/[projectId]/_components/workspace-shell";
import type { WorkspaceSession } from "@/lib/workspace";

interface WorkspaceViewProps {
  projectId: string;
  session: WorkspaceSession;
}

function WorkspaceView({ projectId, session }: WorkspaceViewProps) {
  return <WorkspaceShell projectId={projectId} initialSession={session} />;
}

export { WorkspaceView };
