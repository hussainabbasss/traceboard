"use client";

import {
  Diamond,
  Link2,
  PenLine,
  RectangleHorizontal,
  Square,
  Type,
} from "lucide-react";

import type { CanvasTool } from "@/lib/canvas-types";
import { cn } from "@/lib/utils";

interface CanvasToolbarProps {
  activeTool: CanvasTool;
  onToolChange: (tool: CanvasTool) => void;
}

const tools: { id: CanvasTool; label: string; icon: typeof Square }[] = [
  { id: "square", label: "Page (square)", icon: Square },
  {
    id: "parallelogram",
    label: "Function (parallelogram)",
    icon: RectangleHorizontal,
  },
  { id: "diamond", label: "Decision (diamond)", icon: Diamond },
  { id: "text", label: "Text", icon: Type },
  { id: "linker", label: "Linker", icon: Link2 },
  { id: "pen", label: "Pen", icon: PenLine },
];

function CanvasToolbar({ activeTool, onToolChange }: CanvasToolbarProps) {
  return (
    <div
      data-canvas-overlay=""
      className="absolute left-3 top-1/2 z-30 flex -translate-y-1/2 flex-col gap-1 rounded-lg border border-default bg-sidebar p-1.5 shadow-md"
      role="toolbar"
      aria-label="Canvas tools"
      onPointerDownCapture={(event) => event.stopPropagation()}
      onPointerMoveCapture={(event) => event.stopPropagation()}
      onPointerUpCapture={(event) => event.stopPropagation()}
      onPointerCancelCapture={(event) => event.stopPropagation()}
    >
      {tools.map((tool) => {
        const Icon = tool.icon;
        const isActive = activeTool === tool.id;

        return (
          <button
            key={tool.id}
            type="button"
            title={tool.label}
            aria-label={tool.label}
            aria-pressed={isActive}
            onClick={() => onToolChange(tool.id)}
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-md transition-colors",
              isActive
                ? "bg-brand text-primary"
                : "text-secondary hover:bg-active hover:text-primary"
            )}
          >
            <Icon className="h-4 w-4" />
          </button>
        );
      })}
    </div>
  );
}

export { CanvasToolbar };
