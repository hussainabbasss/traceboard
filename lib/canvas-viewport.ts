export const CANVAS_MIN_ZOOM = 0.25;
export const CANVAS_MAX_ZOOM = 2.5;
export const CANVAS_DEFAULT_ZOOM = 1;
export const CANVAS_ZOOM_STEP = 0.1;
export const CANVAS_ZOOM_WHEEL_SENSITIVITY = 0.0012;

export function clampCanvasZoom(zoom: number): number {
  return Math.min(CANVAS_MAX_ZOOM, Math.max(CANVAS_MIN_ZOOM, zoom));
}

export function zoomToPercent(zoom: number): number {
  return Math.round(zoom * 100);
}

export function percentToZoom(percent: number): number {
  return clampCanvasZoom(percent / 100);
}
