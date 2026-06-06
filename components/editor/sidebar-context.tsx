"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

interface SidebarContextValue {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  toggle: () => void;
  overlayMode: boolean;
}

const SidebarContext = createContext<SidebarContextValue | null>(null);

interface SidebarProviderProps {
  children: ReactNode;
  defaultOpen?: boolean;
  overlayMode?: boolean;
}

function SidebarProvider({
  children,
  defaultOpen = true,
  overlayMode = false,
}: SidebarProviderProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  const toggle = useCallback(() => {
    setIsOpen((open) => !open);
  }, []);

  const value = useMemo(
    () => ({
      isOpen,
      setIsOpen,
      toggle,
      overlayMode,
    }),
    [isOpen, overlayMode, toggle]
  );

  return (
    <SidebarContext.Provider value={value}>{children}</SidebarContext.Provider>
  );
}

function useSidebar(): SidebarContextValue {
  const context = useContext(SidebarContext);

  if (!context) {
    return {
      isOpen: true,
      setIsOpen: () => undefined,
      toggle: () => undefined,
      overlayMode: false,
    };
  }

  return context;
}

export { SidebarProvider, useSidebar };
export type { SidebarContextValue, SidebarProviderProps };
