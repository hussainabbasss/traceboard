import { LiveMap, LiveObject } from "@liveblocks/client";

import type {
  StoredCanvasLink,
  StoredCanvasShape,
  StoredCanvasStroke,
  StoredCanvasTextLabel,
} from "@/lib/canvas-types";

export type {
  StoredCanvasShape,
  StoredCanvasLink,
  StoredCanvasStroke,
  StoredCanvasTextLabel,
};

export function toStoredCanvasShape(shape: StoredCanvasShape): StoredCanvasShape {
  return shape;
}

export function toStoredCanvasLink(link: StoredCanvasLink): StoredCanvasLink {
  return link;
}

export function toStoredCanvasStroke(stroke: StoredCanvasStroke): StoredCanvasStroke {
  return stroke;
}

export function toStoredCanvasTextLabel(
  label: StoredCanvasTextLabel
): StoredCanvasTextLabel {
  return label;
}

export function createCanvasStorageSlice(): {
  shapes: LiveMap<string, LiveObject<StoredCanvasShape>>;
  links: LiveMap<string, LiveObject<StoredCanvasLink>>;
  strokes: LiveMap<string, LiveObject<StoredCanvasStroke>>;
  textLabels: LiveMap<string, LiveObject<StoredCanvasTextLabel>>;
} {
  return {
    shapes: new LiveMap<string, LiveObject<StoredCanvasShape>>(),
    links: new LiveMap<string, LiveObject<StoredCanvasLink>>(),
    strokes: new LiveMap<string, LiveObject<StoredCanvasStroke>>(),
    textLabels: new LiveMap<string, LiveObject<StoredCanvasTextLabel>>(),
  };
}
