import type { CanvasAnchor, CanvasPoint } from "@/lib/canvas-types";

const ROUTING_OFFSET = 24;

export function getShapeAnchorPoint(
  shape: { x: number; y: number; width: number; height: number },
  anchor: CanvasAnchor
): CanvasPoint {
  const centerX = shape.x + shape.width / 2;
  const centerY = shape.y + shape.height / 2;

  switch (anchor) {
    case "top":
      return { x: centerX, y: shape.y };
    case "bottom":
      return { x: centerX, y: shape.y + shape.height };
    case "left":
      return { x: shape.x, y: centerY };
    case "right":
      return { x: shape.x + shape.width, y: centerY };
  }
}

function outwardOffsetPoint(point: CanvasPoint, anchor: CanvasAnchor): CanvasPoint {
  switch (anchor) {
    case "top":
      return { x: point.x, y: point.y - ROUTING_OFFSET };
    case "bottom":
      return { x: point.x, y: point.y + ROUTING_OFFSET };
    case "left":
      return { x: point.x - ROUTING_OFFSET, y: point.y };
    case "right":
      return { x: point.x + ROUTING_OFFSET, y: point.y };
  }
}

function isVerticalAnchor(anchor: CanvasAnchor): boolean {
  return anchor === "top" || anchor === "bottom";
}

function pathSegments(points: CanvasPoint[]): string {
  return points
    .map((point, index) =>
      index === 0 ? `M ${point.x} ${point.y}` : `L ${point.x} ${point.y}`
    )
    .join(" ");
}

export function buildOrthogonalPath(
  from: CanvasPoint,
  to: CanvasPoint,
  fromAnchor: CanvasAnchor,
  toAnchor: CanvasAnchor
): string {
  const exit = outwardOffsetPoint(from, fromAnchor);
  const entry = outwardOffsetPoint(to, toAnchor);
  const fromVertical = isVerticalAnchor(fromAnchor);
  const toVertical = isVerticalAnchor(toAnchor);

  if (fromVertical && toVertical) {
    const midY = (exit.y + entry.y) / 2;
    return pathSegments([
      from,
      exit,
      { x: exit.x, y: midY },
      { x: entry.x, y: midY },
      entry,
      to,
    ]);
  }

  if (!fromVertical && !toVertical) {
    const midX = (exit.x + entry.x) / 2;
    return pathSegments([
      from,
      exit,
      { x: midX, y: exit.y },
      { x: midX, y: entry.y },
      entry,
      to,
    ]);
  }

  if (fromVertical) {
    return pathSegments([from, exit, { x: entry.x, y: exit.y }, entry, to]);
  }

  return pathSegments([from, exit, { x: exit.x, y: entry.y }, entry, to]);
}
