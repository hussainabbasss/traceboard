"use client";

import { Loader2 } from "lucide-react";

import { CanvasBoard } from "@/app/workspace/[projectId]/_components/canvas/canvas-board";
import { DocumentRoomProvider } from "@/app/workspace/[projectId]/_components/document-room-provider";

interface WorkspaceCanvasClientProps {
  documentId: string;
}

function WorkspaceCanvasClient({ documentId }: WorkspaceCanvasClientProps) {
  return (
    <DocumentRoomProvider documentId={documentId}>
      <CanvasBoard />
    </DocumentRoomProvider>
  );
}

function WorkspaceCanvasLoading() {
  return (
    <div className="flex h-full items-center justify-center bg-base">
      <Loader2 className="h-6 w-6 animate-spin text-brand" aria-hidden />
    </div>
  );
}

export { WorkspaceCanvasClient, WorkspaceCanvasLoading };
