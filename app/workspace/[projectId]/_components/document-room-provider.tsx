"use client";

import { ClientSideSuspense } from "@liveblocks/react/suspense";
import { Loader2 } from "lucide-react";
import { type ReactNode } from "react";

import { RoomProvider, createEmptyWorkspaceStorage } from "@/lib/liveblocks";

interface DocumentRoomProviderProps {
  documentId: string;
  children: ReactNode;
}

function DocumentRoomLoadingFallback() {
  return (
    <div className="flex h-full items-center justify-center bg-base">
      <Loader2 className="h-6 w-6 animate-spin text-brand" aria-hidden />
    </div>
  );
}

function DocumentRoomProvider({
  documentId,
  children,
}: DocumentRoomProviderProps) {
  return (
    <RoomProvider
      id={documentId}
      initialPresence={{
        cursor: null,
        selectedNodeId: null,
        draggingShapeId: null,
        textCaret: null,
        isTyping: false,
        typingBlockId: null,
        voiceState: null,
      }}
      initialStorage={createEmptyWorkspaceStorage}
    >
      <ClientSideSuspense fallback={<DocumentRoomLoadingFallback />}>
        {children}
      </ClientSideSuspense>
    </RoomProvider>
  );
}

export { DocumentRoomProvider };
