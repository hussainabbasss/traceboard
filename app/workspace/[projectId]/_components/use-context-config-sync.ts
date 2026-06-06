"use client";

import { useCallback } from "react";

import {
  useBroadcastEvent,
  useEventListener,
  type ContextConfigSyncEvent,
} from "@/lib/liveblocks";

interface UseContextConfigSyncOptions {
  onRemoteUpdate: () => void;
}

function useContextConfigSync({ onRemoteUpdate }: UseContextConfigSyncOptions) {
  useEventListener(({ event }) => {
    if (event.type === "CONTEXT_CONFIG_UPDATED") {
      onRemoteUpdate();
    }
  });

  const broadcast = useBroadcastEvent();

  const broadcastContextConfigUpdated = useCallback(() => {
    const event: ContextConfigSyncEvent = {
      type: "CONTEXT_CONFIG_UPDATED",
      updatedAt: new Date().toISOString(),
    };
    broadcast(event);
  }, [broadcast]);

  return { broadcastContextConfigUpdated };
}

export { useContextConfigSync };
