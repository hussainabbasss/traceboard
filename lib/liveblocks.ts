import {
  createClient,
  LiveList,
  LiveMap,
  LiveObject,
  type JsonObject,
  type LsonObject,
} from "@liveblocks/client";
import { createLiveblocksContext, createRoomContext } from "@liveblocks/react";

import { createCanvasStorageSlice } from "@/lib/canvas-storage";
import type {
  StoredCanvasLink,
  StoredCanvasShape,
  StoredCanvasStroke,
  StoredCanvasTextLabel,
} from "@/lib/canvas-types";
import type { VoicePresenceState } from "@/types/voice";

export type WorkspacePresence = JsonObject & {
  cursor: { x: number; y: number } | null;
  selectedNodeId: string | null;
  draggingShapeId: string | null;
  textCaret: {
    blockId: string;
    anchorOffset: number;
    focusOffset: number;
  } | null;
  isTyping: boolean;
  typingBlockId: string | null;
  voiceState: VoicePresenceState | null;
};

export type StoredWorkspaceTab = LsonObject & {
  id: string;
  title: string;
  type: string;
};

export type WorkspaceStorage = {
  tabs: LiveList<LiveObject<StoredWorkspaceTab>>;
  activeTabId: string | null;
  shapes: LiveMap<string, LiveObject<StoredCanvasShape>>;
  links: LiveMap<string, LiveObject<StoredCanvasLink>>;
  strokes: LiveMap<string, LiveObject<StoredCanvasStroke>>;
  textLabels: LiveMap<string, LiveObject<StoredCanvasTextLabel>>;
};

export type WorkspaceUserMeta = {
  id: string;
  info: {
    name: string;
    avatar: string;
    color: string;
  };
};

export type WorkspaceTabSyncEvent = JsonObject & {
  type: "TAB_CREATED" | "TAB_CLOSED" | "TAB_TITLE_UPDATED" | "TAB_ACTIVATED";
  tab?: {
    id: string;
    title: string;
    type: string;
  };
  tabId?: string;
  title?: string;
  activeTabId?: string | null;
};

export type ContextConfigSyncEvent = JsonObject & {
  type: "CONTEXT_CONFIG_UPDATED";
  updatedAt: string;
};

export type VoiceSignalingEvent = JsonObject & {
  type: "VOICE_SIGNAL";
  signalType: "offer" | "answer" | "ice";
  fromUserId: string;
  toUserId: string;
  payload: string;
};

const client = createClient({
  authEndpoint: "/api/liveblocks-auth",
});

export const {
  RoomProvider,
  useRoom,
  useMyPresence,
  useOthers,
  useSelf,
  useStorage,
  useMutation,
  useBroadcastEvent,
  useEventListener,
} = createRoomContext<
  WorkspacePresence,
  WorkspaceStorage,
  WorkspaceUserMeta,
  WorkspaceTabSyncEvent | ContextConfigSyncEvent | VoiceSignalingEvent
>(client);

export const { LiveblocksProvider } = createLiveblocksContext(client);

export function createEmptyWorkspaceStorage(): WorkspaceStorage {
  const canvasSlice = createCanvasStorageSlice();

  return {
    tabs: new LiveList<LiveObject<StoredWorkspaceTab>>([]),
    activeTabId: null,
    shapes: canvasSlice.shapes,
    links: canvasSlice.links,
    strokes: canvasSlice.strokes,
    textLabels: canvasSlice.textLabels,
  };
}

export function toStoredWorkspaceTab(tab: {
  id: string;
  title: string;
  type: string;
}): StoredWorkspaceTab {
  return {
    id: tab.id,
    title: tab.title,
    type: tab.type,
  };
}
