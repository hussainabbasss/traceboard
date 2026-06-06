"use client";

import { useCallback, type ReactNode } from "react";

import { useMyPresence, useOthers } from "@/lib/liveblocks";
import { useWorkspacePreferences } from "@/lib/workspace-preferences";

function CollaboratorCursor({
  x,
  y,
  name,
}: {
  x: number;
  y: number;
  name: string;
}) {
  return (
    <div
      className="pointer-events-none absolute left-0 top-0 z-50"
      style={{ transform: `translate(${x}px, ${y}px)` }}
    >
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="text-brand drop-shadow-md"
        aria-hidden
      >
        <path
          d="M5.5 3.5L18.5 12L11 13.5L8.5 20.5L5.5 3.5Z"
          fill="currentColor"
          stroke="var(--color-text-primary)"
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
      <span className="ml-4 mt-1 inline-block rounded-md bg-surface px-2 py-0.5 text-xs text-primary shadow-sm">
        {name}
      </span>
    </div>
  );
}

interface CollaboratorCursorsOverlayProps {
  children: ReactNode;
}

function CollaboratorCursorsOverlay({
  children,
}: CollaboratorCursorsOverlayProps) {
  const [, updateMyPresence] = useMyPresence();
  const others = useOthers();
  const { showRemoteCursors, developerMode } = useWorkspacePreferences();

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const rect = event.currentTarget.getBoundingClientRect();
      const cursor = {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top,
      };

      updateMyPresence({ cursor });

      if (developerMode) {
        console.debug("[workspace:presence]", cursor);
      }
    },
    [developerMode, updateMyPresence]
  );

  const handlePointerLeave = useCallback(() => {
    updateMyPresence({ cursor: null });
  }, [updateMyPresence]);

  return (
    <div
      className="relative h-full w-full"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {children}

      {showRemoteCursors
        ? others.map((other) => {
            const cursor = other.presence?.cursor;

            if (!cursor) {
              return null;
            }

        const name = other.info?.name ?? "Collaborator";

            return (
              <CollaboratorCursor
                key={other.connectionId}
                x={cursor.x}
                y={cursor.y}
                name={name}
              />
            );
          })
        : null}
    </div>
  );
}

export { CollaboratorCursorsOverlay };
