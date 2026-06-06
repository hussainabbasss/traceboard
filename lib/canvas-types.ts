import type { LsonObject } from "@liveblocks/client";

export type CanvasTool =
  | "square"
  | "parallelogram"
  | "diamond"
  | "text"
  | "linker"
  | "pen";

export type CanvasAnchor = "top" | "bottom" | "left" | "right";

export type CanvasShapeKind = "square" | "parallelogram" | "diamond";

export interface CanvasPoint {
  x: number;
  y: number;
}

export type StoredCanvasShape = LsonObject & {
  id: string;
  kind: CanvasShapeKind;
  x: number;
  y: number;
  width: number;
  height: number;
  text: string;
  textFontSize: number;
  textColor: string;
  leftConditionText: string;
  rightConditionText: string;
};

export type StoredCanvasLink = LsonObject & {
  id: string;
  fromShapeId: string;
  fromAnchor: CanvasAnchor;
  toShapeId: string;
  toAnchor: CanvasAnchor;
};

export type StoredCanvasStroke = LsonObject & {
  id: string;
  path: string;
};

export type StoredCanvasTextLabel = LsonObject & {
  id: string;
  x: number;
  y: number;
  text: string;
  textFontSize: number;
  textColor: string;
};

export type CanvasSelectable =
  | { type: "shape"; id: string }
  | { type: "link"; id: string }
  | { type: "stroke"; id: string }
  | { type: "textLabel"; id: string };

export const MIN_SHAPE_SIZE = 24;
export const ANCHOR_HIT_RADIUS = 14;
export const ANCHOR_SNAP_RADIUS = 18;
export const DEFAULT_SHAPE_SIZE = 160;
