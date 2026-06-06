export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Smooth Hermite ease for scroll-driven interpolation */
export function smoothstep(value: number): number {
  const t = clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

export function easeInOutCubic(value: number): number {
  const t = clamp(value, 0, 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export function phase(progress: number, start: number, end: number): number {
  if (end <= start) {
    return progress >= start ? 1 : 0;
  }
  return smoothstep((progress - start) / (end - start));
}
