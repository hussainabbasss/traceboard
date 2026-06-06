"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface WorkspacePreferences {
  showRemoteCursors: boolean;
  compactTabBar: boolean;
  developerMode: boolean;
}

interface WorkspacePreferencesContextValue extends WorkspacePreferences {
  setShowRemoteCursors: (value: boolean) => void;
  setCompactTabBar: (value: boolean) => void;
  setDeveloperMode: (value: boolean) => void;
}

const defaultPreferences: WorkspacePreferences = {
  showRemoteCursors: true,
  compactTabBar: false,
  developerMode: false,
};

const WorkspacePreferencesContext =
  createContext<WorkspacePreferencesContextValue | null>(null);

function storageKey(projectId: string) {
  return `workspace-preferences:${projectId}`;
}

function readStoredPreferences(projectId: string): WorkspacePreferences {
  if (typeof window === "undefined") {
    return defaultPreferences;
  }

  try {
    const raw = window.localStorage.getItem(storageKey(projectId));

    if (!raw) {
      return defaultPreferences;
    }

    const parsed = JSON.parse(raw) as Partial<WorkspacePreferences>;

    return {
      showRemoteCursors:
        parsed.showRemoteCursors ?? defaultPreferences.showRemoteCursors,
      compactTabBar: parsed.compactTabBar ?? defaultPreferences.compactTabBar,
      developerMode: parsed.developerMode ?? defaultPreferences.developerMode,
    };
  } catch {
    return defaultPreferences;
  }
}

interface WorkspacePreferencesProviderProps {
  projectId: string;
  children: ReactNode;
}

function WorkspacePreferencesProvider({
  projectId,
  children,
}: WorkspacePreferencesProviderProps) {
  const [preferences, setPreferences] = useState<WorkspacePreferences>(() =>
    readStoredPreferences(projectId)
  );

  useEffect(() => {
    setPreferences(readStoredPreferences(projectId));
  }, [projectId]);

  useEffect(() => {
    window.localStorage.setItem(
      storageKey(projectId),
      JSON.stringify(preferences)
    );
  }, [projectId, preferences]);

  const setShowRemoteCursors = useCallback((value: boolean) => {
    setPreferences((current) => ({ ...current, showRemoteCursors: value }));
  }, []);

  const setCompactTabBar = useCallback((value: boolean) => {
    setPreferences((current) => ({ ...current, compactTabBar: value }));
  }, []);

  const setDeveloperMode = useCallback((value: boolean) => {
    setPreferences((current) => ({ ...current, developerMode: value }));
  }, []);

  const value = useMemo(
    () => ({
      ...preferences,
      setShowRemoteCursors,
      setCompactTabBar,
      setDeveloperMode,
    }),
    [preferences, setShowRemoteCursors, setCompactTabBar, setDeveloperMode]
  );

  return (
    <WorkspacePreferencesContext.Provider value={value}>
      {children}
    </WorkspacePreferencesContext.Provider>
  );
}

function useWorkspacePreferences() {
  const context = useContext(WorkspacePreferencesContext);

  if (!context) {
    throw new Error(
      "useWorkspacePreferences must be used within WorkspacePreferencesProvider"
    );
  }

  return context;
}

export {
  WorkspacePreferencesProvider,
  useWorkspacePreferences,
  type WorkspacePreferences,
};
