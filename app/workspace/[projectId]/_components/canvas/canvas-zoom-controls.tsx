"use client";

import { Minus, Plus } from "lucide-react";
import { useCallback } from "react";

import {
  CANVAS_MAX_ZOOM,
  CANVAS_MIN_ZOOM,
  CANVAS_ZOOM_STEP,
  clampCanvasZoom,
  percentToZoom,
  zoomToPercent,
} from "@/lib/canvas-viewport";
import { cn } from "@/lib/utils";

function blockCanvasPointerBubble(event: React.PointerEvent) {
  event.stopPropagation();
}

interface CanvasZoomControlsProps {
  zoom: number;
  onZoomChange: (zoom: number) => void;
  onInteractionStart?: () => void;
}

function CanvasZoomControls({
  zoom,
  onZoomChange,
  onInteractionStart,
}: CanvasZoomControlsProps) {
  const percent = zoomToPercent(zoom);
  const minPercent = zoomToPercent(CANVAS_MIN_ZOOM);
  const maxPercent = zoomToPercent(CANVAS_MAX_ZOOM);

  const stepZoom = useCallback(
    (direction: -1 | 1) => {
      onZoomChange(clampCanvasZoom(zoom + direction * CANVAS_ZOOM_STEP));
    },
    [onZoomChange, zoom]
  );

  return (
    <div
      data-canvas-overlay=""
      className="absolute bottom-4 right-4 z-30 flex items-center gap-2 rounded-lg border border-default bg-sidebar px-3 py-2 shadow-md"
      role="group"
      aria-label="Canvas zoom"
      onPointerDownCapture={(event) => {
        blockCanvasPointerBubble(event);
        onInteractionStart?.();
      }}
      onPointerMoveCapture={blockCanvasPointerBubble}
      onPointerUpCapture={blockCanvasPointerBubble}
      onPointerCancelCapture={blockCanvasPointerBubble}
    >
      <button
        type="button"
        title="Zoom out"
        aria-label="Zoom out"
        disabled={zoom <= CANVAS_MIN_ZOOM}
        onClick={() => stepZoom(-1)}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-md text-secondary transition-colors",
          "hover:bg-active hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
        )}
      >
        <Minus className="h-4 w-4" />
      </button>

      <div className="flex min-w-36 flex-col gap-1">
        <div className="flex items-center justify-between text-xs text-secondary">
          <span>Zoom</span>
          <span className="tabular-nums text-primary">{percent}%</span>
        </div>
        <input
          type="range"
          min={minPercent}
          max={maxPercent}
          step={5}
          value={percent}
          aria-label="Zoom level"
          onChange={(event) =>
            onZoomChange(percentToZoom(Number(event.target.value)))
          }
          className="h-1.5 w-full cursor-pointer appearance-none rounded-full bg-active accent-brand"
        />
      </div>

      <button
        type="button"
        title="Zoom in"
        aria-label="Zoom in"
        disabled={zoom >= CANVAS_MAX_ZOOM}
        onClick={() => stepZoom(1)}
        className={cn(
          "flex h-8 w-8 items-center justify-center rounded-md text-secondary transition-colors",
          "hover:bg-active hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
        )}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}

export { CanvasZoomControls };
