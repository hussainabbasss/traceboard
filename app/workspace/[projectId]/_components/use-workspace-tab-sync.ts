"use client";

import { LiveObject } from "@liveblocks/client";
import { useCallback, useEffect, useMemo, useRef } from "react";

import {
  useBroadcastEvent,
  useEventListener,
  useMutation,
  useStorage,
  toStoredWorkspaceTab,
  type StoredWorkspaceTab,
  type WorkspaceTabSyncEvent,
} from "@/lib/liveblocks";
import type { WorkspaceSession, WorkspaceTab } from "@/lib/workspace";

interface UseWorkspaceTabSyncOptions {
  projectId: string;
  initialSession: WorkspaceSession;
}

function useWorkspaceTabSync({
  initialSession,
}: UseWorkspaceTabSyncOptions) {
  const initializedRef = useRef(false);
  const broadcast = useBroadcastEvent();

  const storageSnapshot = useStorage((root) => {
    if (!root) {
      return null;
    }

    return {
      tabs: root.tabs.map((tab) => ({
        id: tab.id,
        title: tab.title,
        type: tab.type as WorkspaceTab["type"],
      })),
      activeTabId: root.activeTabId as string | null,
    };
  });

  const initializeStorage = useMutation(
    ({ storage }, tabs: WorkspaceTab[], activeTabId: string | null) => {
      const tabsList = storage.get("tabs");

      if (tabsList.length > 0) {
        return;
      }

      for (const tab of tabs) {
        tabsList.push(new LiveObject<StoredWorkspaceTab>(toStoredWorkspaceTab(tab)));
      }

      storage.set("activeTabId", activeTabId);
    },
    []
  );

  const addTabToStorage = useMutation(
    ({ storage }, tab: WorkspaceTab, activeTabId: string) => {
      const tabsList = storage.get("tabs");
      const exists = tabsList.find((entry) => entry.get("id") === tab.id);

      if (!exists) {
        tabsList.push(new LiveObject<StoredWorkspaceTab>(toStoredWorkspaceTab(tab)));
      }

      storage.set("activeTabId", activeTabId);
    },
    []
  );

  const removeTabFromStorage = useMutation(
    ({ storage }, tabId: string, activeTabId: string | null) => {
      const tabsList = storage.get("tabs");
      const index = tabsList.findIndex((entry) => entry.get("id") === tabId);

      if (index !== -1) {
        tabsList.delete(index);
      }

      storage.set("activeTabId", activeTabId);
    },
    []
  );

  const updateTabTitleInStorage = useMutation(
    ({ storage }, tabId: string, title: string) => {
      const tabsList = storage.get("tabs");
      const tab = tabsList.find((entry) => entry.get("id") === tabId);

      if (tab) {
        tab.set("title", title);
      }
    },
    []
  );

  const setActiveTabInStorage = useMutation(({ storage }, activeTabId: string) => {
    storage.set("activeTabId", activeTabId);
  }, []);

  useEffect(() => {
    if (initializedRef.current || storageSnapshot === null) {
      return;
    }

    if (
      storageSnapshot.tabs.length === 0 &&
      initialSession.tabs.length > 0
    ) {
      initializeStorage(initialSession.tabs, initialSession.activeTabId);
    }

    initializedRef.current = true;
  }, [initialSession, initializeStorage, storageSnapshot]);

  const applyRemoteEvent = useCallback(
    (event: WorkspaceTabSyncEvent) => {
      if (event.type === "TAB_CREATED" && event.tab && event.activeTabId) {
        addTabToStorage(event.tab as WorkspaceTab, event.activeTabId);
        return;
      }

      if (event.type === "TAB_CLOSED" && event.tabId) {
        removeTabFromStorage(event.tabId, event.activeTabId ?? null);
        return;
      }

      if (
        event.type === "TAB_TITLE_UPDATED" &&
        event.tabId &&
        event.title
      ) {
        updateTabTitleInStorage(event.tabId, event.title);
        return;
      }

      if (event.type === "TAB_ACTIVATED" && event.tabId) {
        setActiveTabInStorage(event.tabId);
      }
    },
    [
      addTabToStorage,
      removeTabFromStorage,
      setActiveTabInStorage,
      updateTabTitleInStorage,
    ]
  );

  useEventListener(({ event }) => {
    if (
      event.type === "TAB_CREATED" ||
      event.type === "TAB_CLOSED" ||
      event.type === "TAB_TITLE_UPDATED" ||
      event.type === "TAB_ACTIVATED"
    ) {
      applyRemoteEvent(event);
    }
  });

  const tabs = useMemo(() => {
    if (storageSnapshot?.tabs && storageSnapshot.tabs.length > 0) {
      return storageSnapshot.tabs;
    }

    return initialSession.tabs;
  }, [initialSession.tabs, storageSnapshot?.tabs]);

  const activeTabId = useMemo(() => {
    if (storageSnapshot) {
      return storageSnapshot.activeTabId;
    }

    return initialSession.activeTabId;
  }, [initialSession.activeTabId, storageSnapshot]);

  const broadcastTabCreated = useCallback(
    (tab: WorkspaceTab, nextActiveTabId: string) => {
      const event: WorkspaceTabSyncEvent = {
        type: "TAB_CREATED",
        tab: {
          id: tab.id,
          title: tab.title,
          type: tab.type,
        },
        activeTabId: nextActiveTabId,
      };
      addTabToStorage(tab, nextActiveTabId);
      broadcast(event);
    },
    [addTabToStorage, broadcast]
  );

  const broadcastTabClosed = useCallback(
    (tabId: string, nextActiveTabId: string | null) => {
      const event: WorkspaceTabSyncEvent = {
        type: "TAB_CLOSED",
        tabId,
        activeTabId: nextActiveTabId,
      };
      removeTabFromStorage(tabId, nextActiveTabId);
      broadcast(event);
    },
    [broadcast, removeTabFromStorage]
  );

  const broadcastTabTitleUpdated = useCallback(
    (tabId: string, title: string) => {
      const event: WorkspaceTabSyncEvent = {
        type: "TAB_TITLE_UPDATED",
        tabId,
        title,
      };
      updateTabTitleInStorage(tabId, title);
      broadcast(event);
    },
    [broadcast, updateTabTitleInStorage]
  );

  const broadcastTabActivated = useCallback(
    (tabId: string) => {
      const event: WorkspaceTabSyncEvent = {
        type: "TAB_ACTIVATED",
        tabId,
        activeTabId: tabId,
      };
      setActiveTabInStorage(tabId);
      broadcast(event);
    },
    [broadcast, setActiveTabInStorage]
  );

  return {
    tabs,
    activeTabId,
    broadcastTabCreated,
    broadcastTabClosed,
    broadcastTabTitleUpdated,
    broadcastTabActivated,
  };
}

export { useWorkspaceTabSync };
