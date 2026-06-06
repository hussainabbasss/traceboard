"use client";

import { WorkspaceCanvasClient } from "@/app/workspace/[projectId]/_components/workspace-canvas-client";

interface WorkspaceCanvasProps {
  documentId: string;
}

function WorkspaceCanvas({ documentId }: WorkspaceCanvasProps) {
  return <WorkspaceCanvasClient documentId={documentId} />;
}

export { WorkspaceCanvas };
