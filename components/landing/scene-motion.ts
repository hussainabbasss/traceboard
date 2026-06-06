export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function smoothstep(edge0: number, edge1: number, value: number): number {
  const t = clamp((value - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

export interface SceneState {
  cameraZoom: number;
  screenRotateY: number;
  nodeOpacity: number;
  cursorOpacity: number;
  pathsOpacity: number;
  codeBlocksOpacity: number;
  ideOpacity: number;
  arrowGlow: number;
  flyThroughZ: number;
  heroAccentOpacity: number;
  sceneTranslateX: number;
  sceneTranslateY: number;
}

export function getSceneState(progress: number): SceneState {
  const hero = 1 - smoothstep(0.08, 0.22, progress);
  const multiplayer = smoothstep(0.18, 0.55, progress);
  const context = smoothstep(0.52, 0.85, progress);
  const editor = smoothstep(0.82, 1, progress);

  return {
    cameraZoom: 1 + multiplayer * 1.15 + editor * 0.65,
    screenRotateY: context * 180,
    nodeOpacity: 0.25 + multiplayer * 0.45 + context * 0.2,
    cursorOpacity: multiplayer * (1 - context * 0.35),
    pathsOpacity: multiplayer * (1 - context * 0.2),
    codeBlocksOpacity: context * (1 - editor * 0.35),
    ideOpacity: editor,
    arrowGlow: context * 0.85 + editor * 0.15,
    flyThroughZ: editor,
    heroAccentOpacity: hero,
    sceneTranslateX: hero * 22,
    sceneTranslateY: hero * -2 + multiplayer * 1.5,
  };
}
