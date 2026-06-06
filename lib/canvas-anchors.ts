import { getShapeAnchorPoint } from "@/lib/canvas-routing";
import { getShapeAnchors } from "@/lib/canvas-shape-geometry";
import type { CanvasAnchor, CanvasPoint } from "@/lib/canvas-types";
import { ANCHOR_HIT_RADIUS, ANCHOR_SNAP_RADIUS } from "@/lib/canvas-types";
import type { StoredCanvasShape } from "@/lib/canvas-types";

export interface AnchorTarget {
  shapeId: string;
  anchor: CanvasAnchor;
  point: CanvasPoint;
}

const ANCHOR_SIDE_BIAS = 8;
export const ANCHOR_INTERACTION_RADIUS = 20;

function distance(a: CanvasPoint, b: CanvasPoint): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

function anchorDistanceBias(
  point: CanvasPoint,
  shape: StoredCanvasShape,
  anchor: CanvasAnchor
): number {
  const topBand = shape.y + shape.height * 0.35;
  const bottomBand = shape.y + shape.height * 0.65;
  const leftBand = shape.x + shape.width * 0.35;
  const rightBand = shape.x + shape.width * 0.65;

  if (anchor === "top" && point.y <= topBand) {
    return -ANCHOR_SIDE_BIAS;
  }

  if (anchor === "bottom" && point.y >= bottomBand) {
    return -ANCHOR_SIDE_BIAS;
  }

  if (anchor === "left" && point.x <= leftBand) {
    return -ANCHOR_SIDE_BIAS;
  }

  if (anchor === "right" && point.x >= rightBand) {
    return -ANCHOR_SIDE_BIAS;
  }

  return 0;
}

export function findNearestAnchor(
  point: CanvasPoint,
  shapes: StoredCanvasShape[],
  options?: {
    excludeShapeId?: string;
    maxDistance?: number;
    onlyShapeId?: string;
  }
): AnchorTarget | null {
  const maxDistance = options?.maxDistance ?? ANCHOR_SNAP_RADIUS;
  let nearest: AnchorTarget | null = null;
  let nearestScore = maxDistance;

  const candidates = options?.onlyShapeId
    ? shapes.filter((shape) => shape.id === options.onlyShapeId)
    : shapes;

  for (const shape of candidates) {
    if (shape.id === options?.excludeShapeId) {
      continue;
    }

    for (const anchor of getShapeAnchors(shape.kind)) {
      const anchorPoint = getShapeAnchorPoint(shape, anchor);
      const dist =
        distance(point, anchorPoint) + anchorDistanceBias(point, shape, anchor);

      if (dist <= nearestScore) {
        nearestScore = dist;
        nearest = { shapeId: shape.id, anchor, point: anchorPoint };
      }
    }
  }

  return nearest;
}

export function pickAnchorAtPoint(
  point: CanvasPoint,
  shapes: StoredCanvasShape[],
  options?: {
    excludeShapeId?: string;
    maxDistance?: number;
  }
): AnchorTarget | null {
  return findNearestAnchor(point, shapes, {
    ...options,
    maxDistance: options?.maxDistance ?? ANCHOR_INTERACTION_RADIUS,
  });
}

export function hitTestAnchor(
  point: CanvasPoint,
  shape: StoredCanvasShape
): CanvasAnchor | null {
  return (
    pickAnchorAtPoint(point, [shape], { maxDistance: ANCHOR_HIT_RADIUS })
      ?.anchor ?? null
  );
}

export function hitTestLinkEndpoint(
  point: CanvasPoint,
  fromPoint: CanvasPoint,
  toPoint: CanvasPoint,
  radius = ANCHOR_HIT_RADIUS
): "from" | "to" | null {
  const fromDistance = distance(point, fromPoint);
  const toDistance = distance(point, toPoint);

  if (fromDistance <= radius && fromDistance <= toDistance) {
    return "from";
  }

  if (toDistance <= radius) {
    return "to";
  }

  return null;
}
