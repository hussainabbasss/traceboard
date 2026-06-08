"use client";

import { ClientSideSuspense } from "@liveblocks/react/suspense";
import { Loader2 } from "lucide-react";
import { type ReactNode } from "react";

import {
  createEmptyWorkspaceStorage,
  LiveblocksProvider,
  RoomProvider,
} from "@/lib/liveblocks";

interface WorkspaceRoomProviderProps {
  projectId: string;
  children: ReactNode;
}

function RoomLoadingFallback() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-base">
      <Loader2
        className="h-8 w-8 animate-spin text-brand"
        aria-hidden
      />
      <div className="h-3 w-48 animate-pulse rounded-md bg-surface" />
      <div className="h-3 w-32 animate-pulse rounded-md bg-surface" />
      <p className="text-sm text-secondary">Connecting to workspace…</p>
    </div>
  );
}

function WorkspaceRoomProvider({
  projectId,
  children,
}: WorkspaceRoomProviderProps) {
  return (
    <LiveblocksProvider>
      <RoomProvider
        id={projectId}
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
        <ClientSideSuspense fallback={<RoomLoadingFallback />}>
          {children}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
}

export { WorkspaceRoomProvider };
