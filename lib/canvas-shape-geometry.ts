import { getShapeAnchorPoint } from "@/lib/canvas-routing";
import type { CanvasAnchor, CanvasPoint, CanvasShapeKind } from "@/lib/canvas-types";
import type { StoredCanvasShape } from "@/lib/canvas-types";

const VERTICAL_ANCHORS: CanvasAnchor[] = ["top", "bottom"];
const DIAMOND_ANCHORS: CanvasAnchor[] = ["top", "bottom", "left", "right"];

export function getShapeAnchors(kind: CanvasShapeKind): CanvasAnchor[] {
  if (kind === "diamond") {
    return DIAMOND_ANCHORS;
  }

  return VERTICAL_ANCHORS;
}

export function diamondPoints(
  x: number,
  y: number,
  width: number,
  height: number
): string {
  const centerX = x + width / 2;
  const centerY = y + height / 2;

  return [
    `${centerX},${y}`,
    `${x + width},${centerY}`,
    `${centerX},${y + height}`,
    `${x},${centerY}`,
  ].join(" ");
}

export function inferAnchorFromPoint(
  point: CanvasPoint,
  origin: CanvasPoint
): CanvasAnchor {
  const dx = point.x - origin.x;
  const dy = point.y - origin.y;

  if (Math.abs(dx) > Math.abs(dy)) {
    return dx > 0 ? "right" : "left";
  }

  return dy > 0 ? "bottom" : "top";
}

export const CONDITION_LABEL_WIDTH = 108;
export const CONDITION_LABEL_HEIGHT = 28;
export const CONDITION_LABEL_GAP = 10;

export function pointInConditionLabel(
  point: CanvasPoint,
  shape: StoredCanvasShape,
  side: "left" | "right"
): boolean {
  if (shape.kind !== "diamond") {
    return false;
  }

  const position = getConditionLabelPosition(shape, side);

  return (
    point.x >= position.x &&
    point.x <= position.x + CONDITION_LABEL_WIDTH &&
    point.y >= position.y &&
    point.y <= position.y + CONDITION_LABEL_HEIGHT
  );
}

export function getConditionLabelPosition(
  shape: StoredCanvasShape,
  side: "left" | "right"
): { x: number; y: number } {
  const anchor = getShapeAnchorPoint(shape, side);

  if (side === "left") {
    return {
      x: anchor.x - CONDITION_LABEL_WIDTH - CONDITION_LABEL_GAP,
      y: anchor.y - CONDITION_LABEL_HEIGHT / 2,
    };
  }

  return {
    x: anchor.x + CONDITION_LABEL_GAP,
    y: anchor.y - CONDITION_LABEL_HEIGHT / 2,
  };
}
