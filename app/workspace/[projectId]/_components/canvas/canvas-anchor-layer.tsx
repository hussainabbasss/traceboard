"use client";

import { getShapeAnchorPoint } from "@/lib/canvas-routing";
import { getShapeAnchors } from "@/lib/canvas-shape-geometry";
import type { CanvasAnchor, CanvasPoint } from "@/lib/canvas-types";
import { ANCHOR_INTERACTION_RADIUS } from "@/lib/canvas-anchors";
import type { StoredCanvasShape } from "@/lib/canvas-types";

interface CanvasAnchorLayerProps {
  shapes: StoredCanvasShape[];
  visible: boolean;
  onAnchorPointerDown: (
    shapeId: string,
    anchor: CanvasAnchor,
    point: CanvasPoint,
    event: React.PointerEvent<SVGCircleElement>
  ) => void;
}

function CanvasAnchorLayer({
  shapes,
  visible,
  onAnchorPointerDown,
}: CanvasAnchorLayerProps) {
  if (!visible) {
    return null;
  }

  return (
    <g className="canvas-anchor-layer" aria-hidden={!visible}>
      {shapes.map((shape) =>
        getShapeAnchors(shape.kind).map((anchor) => {
          const anchorPoint = getShapeAnchorPoint(shape, anchor);

          return (
            <g key={`${shape.id}-${anchor}`}>
              <circle
                cx={anchorPoint.x}
                cy={anchorPoint.y}
                r={ANCHOR_INTERACTION_RADIUS}
                fill="transparent"
                className="cursor-crosshair"
                onPointerDown={(event) => {
                  onAnchorPointerDown(shape.id, anchor, anchorPoint, event);
                }}
              />
              <circle
                cx={anchorPoint.x}
                cy={anchorPoint.y}
                r={5}
                className="fill-brand stroke-[var(--color-text-primary)]"
                strokeWidth={1.5}
                style={{ pointerEvents: "none" }}
              />
            </g>
          );
        })
      )}
    </g>
  );
}

export { CanvasAnchorLayer };
