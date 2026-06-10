"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

import { cn } from "@/lib/utils";

interface ToastState {
  message: string;
  visible: boolean;
}

interface ToastContextValue {
  showToast: (message: string) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const TOAST_DURATION_MS = 2500;

function ToastProvider({ children }: { children: ReactNode }) {
  const [toast, setToast] = useState<ToastState>({
    message: "",
    visible: false,
  });
  const hideTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    if (hideTimerRef.current !== null) {
      window.clearTimeout(hideTimerRef.current);
    }

    setToast({ message, visible: true });

    hideTimerRef.current = window.setTimeout(() => {
      setToast((current) => ({ ...current, visible: false }));
      hideTimerRef.current = null;
    }, TOAST_DURATION_MS);
  }, []);

  const value = useMemo(() => ({ showToast }), [showToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        className={cn(
          "pointer-events-none fixed right-4 bottom-4 z-50 rounded-lg border border-default bg-surface px-4 py-2.5 text-sm text-primary shadow-lg transition-all duration-200",
          toast.visible
            ? "translate-y-0 opacity-100"
            : "translate-y-2 opacity-0"
        )}
        role="status"
      >
        {toast.message}
      </div>
    </ToastContext.Provider>
  );
}

function useToast(): ToastContextValue {
  const context = useContext(ToastContext);

  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }

  return context;
}

export { ToastProvider, useToast };
