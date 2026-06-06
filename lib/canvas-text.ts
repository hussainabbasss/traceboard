export const CANVAS_TEXT_FONT_MIN = 12;
export const CANVAS_TEXT_FONT_MAX = 32;
export const CANVAS_TEXT_FONT_DEFAULT = 14;

export const CANVAS_TEXT_COLORS = [
  { id: "primary", css: "var(--color-text-primary)" },
  { id: "secondary", css: "var(--color-text-secondary)" },
  { id: "brand", css: "var(--color-brand)" },
] as const;

export type CanvasTextColorId = (typeof CANVAS_TEXT_COLORS)[number]["id"];

export function canvasTextColorCss(colorId: string): string {
  const match = CANVAS_TEXT_COLORS.find((entry) => entry.id === colorId);
  return match?.css ?? CANVAS_TEXT_COLORS[0].css;
}

export function clampCanvasFontSize(size: number): number {
  return Math.min(
    CANVAS_TEXT_FONT_MAX,
    Math.max(CANVAS_TEXT_FONT_MIN, Math.round(size))
  );
}
