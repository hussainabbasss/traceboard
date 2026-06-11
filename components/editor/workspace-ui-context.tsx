"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface WorkspaceUiContextValue {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  createProjectOpen: boolean;
  openCreateProject: () => void;
  setCreateProjectOpen: (open: boolean) => void;
}

const WorkspaceUiContext = createContext<WorkspaceUiContextValue | null>(null);

function WorkspaceUiProvider({ children }: { children: ReactNode }) {
  const [searchQuery, setSearchQuery] = useState("");
  const [createProjectOpen, setCreateProjectOpen] = useState(false);

  const openCreateProject = useCallback(() => {
    setCreateProjectOpen(true);
  }, []);

  const value = useMemo(
    () => ({
      searchQuery,
      setSearchQuery,
      createProjectOpen,
      openCreateProject,
      setCreateProjectOpen,
    }),
    [searchQuery, createProjectOpen, openCreateProject]
  );

  return (
    <WorkspaceUiContext.Provider value={value}>
      {children}
    </WorkspaceUiContext.Provider>
  );
}

function useWorkspaceUi() {
  const context = useContext(WorkspaceUiContext);

  if (!context) {
    throw new Error("useWorkspaceUi must be used within WorkspaceUiProvider");
  }

  return context;
}

export { useWorkspaceUi, WorkspaceUiProvider };
