import type { StoredCanvasTextLabel } from "@/lib/canvas-types";
import type { CanvasPoint } from "@/lib/canvas-types";

export const TEXT_LABEL_MIN_WIDTH = 140;
export const TEXT_LABEL_MIN_HEIGHT = 36;
export const TEXT_LABEL_PADDING = 8;

export function getTextLabelBounds(label: StoredCanvasTextLabel): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const lineCount = Math.max(1, label.text.split("\n").length);
  const longestLine = label.text
    .split("\n")
    .reduce((max, line) => Math.max(max, line.length), 0);

  const width = Math.max(
    TEXT_LABEL_MIN_WIDTH,
    longestLine * label.textFontSize * 0.58 + TEXT_LABEL_PADDING * 2
  );
  const height = Math.max(
    TEXT_LABEL_MIN_HEIGHT,
    lineCount * label.textFontSize * 1.4 + TEXT_LABEL_PADDING * 2
  );

  return {
    x: label.x,
    y: label.y,
    width,
    height,
  };
}

export function pointInTextLabel(
  point: CanvasPoint,
  label: StoredCanvasTextLabel
): boolean {
  const bounds = getTextLabelBounds(label);

  return (
    point.x >= bounds.x &&
    point.x <= bounds.x + bounds.width &&
    point.y >= bounds.y &&
    point.y <= bounds.y + bounds.height
  );
}
