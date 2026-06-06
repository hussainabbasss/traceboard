"use client";

import { useMemo } from "react";

import { easeInOutCubic, phase, smoothstep } from "@/components/landing/scene-easing";
import { cn } from "@/lib/utils";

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
  sceneOffsetX: number;
  heroDecorOpacity: number;
  heroGlowOpacity: number;
  editorFocus: number;
  sceneDim: number;
}

export function getSceneState(progress: number): SceneState {
  const heroFade = 1 - phase(progress, 0.05, 0.22);
  const multiplayer = easeInOutCubic(phase(progress, 0.18, 0.55));
  const context = easeInOutCubic(phase(progress, 0.52, 0.85));
  const editor = easeInOutCubic(phase(progress, 0.82, 1));
  const editorFocus = smoothstep(editor);

  const cameraZoom =
    1 +
    smoothstep(multiplayer) * 1.1 +
    smoothstep(editor) * 0.55;

  const screenRotateY = smoothstep(context) * 180;

  return {
    cameraZoom,
    screenRotateY,
    nodeOpacity:
      0.2 + smoothstep(multiplayer) * 0.5 + smoothstep(context) * 0.15,
    cursorOpacity: smoothstep(multiplayer) * (1 - smoothstep(context) * 0.4),
    pathsOpacity: smoothstep(multiplayer) * (1 - smoothstep(context) * 0.25),
    codeBlocksOpacity: smoothstep(context) * (1 - smoothstep(editor) * 0.4),
    ideOpacity: smoothstep(editor),
    arrowGlow: smoothstep(context) * 0.85 + smoothstep(editor) * 0.15,
    flyThroughZ: smoothstep(editor),
    sceneOffsetX: heroFade * 8,
    heroDecorOpacity: heroFade,
    heroGlowOpacity: heroFade * 0.7 + smoothstep(multiplayer) * 0.3,
    editorFocus,
    sceneDim: 1 - editorFocus * 0.82,
  };
}

interface ScrollVisualProps {
  progress: number;
  className?: string;
}

export function ScrollVisual({ progress, className }: ScrollVisualProps) {
  const state = useMemo(() => getSceneState(progress), [progress]);

  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden
    >
      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          perspective: "1400px",
          transform: `translateX(${state.sceneOffsetX}%) scale(${state.cameraZoom}) translateZ(${state.flyThroughZ * 160}px)`,
          opacity: state.sceneDim,
        }}
      >
        <div
          className="relative"
          style={{
            transformStyle: "preserve-3d",
            transform: `rotateY(${state.screenRotateY}deg)`,
          }}
        >
          <div
            className="relative h-48 w-72 rounded-lg border border-border bg-sidebar shadow-2xl sm:h-56 sm:w-80 md:h-64 md:w-96"
            style={{
              transform: "translateZ(0)",
              backfaceVisibility: "hidden",
            }}
          >
            <div className="absolute inset-3 rounded-md border border-border/60 bg-base/80" />
            <div
              className="absolute inset-0 rounded-lg"
              style={{
                background:
                  "radial-gradient(circle at 50% 40%, rgb(99 102 241 / 12%), transparent 65%)",
                opacity: state.pathsOpacity,
              }}
            />
            {[0, 1, 2].map((index) => (
              <div
                key={index}
                className="absolute h-px bg-brand"
                style={{
                  top: `${30 + index * 18}%`,
                  left: "12%",
                  width: `${40 + index * 15}%`,
                  opacity: state.pathsOpacity,
                  boxShadow: "0 0 12px rgb(99 102 241 / 60%)",
                  transform: `scaleX(${0.35 + state.pathsOpacity * 0.65})`,
                  transformOrigin: "left center",
                }}
              />
            ))}
          </div>

          <div
            className="absolute inset-0 flex items-center justify-center"
            style={{
              transform: "rotateY(180deg) translateZ(2px)",
              backfaceVisibility: "hidden",
            }}
          >
            <div
              className="grid grid-cols-3 gap-2 p-4"
              style={{ opacity: state.codeBlocksOpacity }}
            >
              {[".md", "src/", "lib/", "ctx", "api", "cfg"].map((label, index) => (
                <div
                  key={label}
                  className="rounded-md border border-brand/40 bg-sidebar/90 px-2 py-3 text-center font-mono text-xs text-primary shadow-lg"
                  style={{
                    boxShadow: "0 0 20px rgb(99 102 241 / 25%)",
                    transform: `translateZ(${index * 4}px)`,
                  }}
                >
                  {label}
                </div>
              ))}
            </div>
          </div>
        </div>

        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          style={{ opacity: state.nodeOpacity }}
        >
          {[
            [20, 30, 50, 50],
            [80, 28, 50, 50],
            [22, 72, 50, 50],
            [78, 70, 50, 50],
            [50, 18, 50, 50],
            [50, 82, 50, 50],
            [72, 45, 50, 50],
            [68, 58, 50, 50],
          ].map(([x1, y1, x2, y2], index) => (
            <line
              key={index}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="rgb(99 102 241)"
              strokeWidth="0.15"
              strokeOpacity={index >= 6 ? state.heroDecorOpacity * 0.5 : 0.35}
            />
          ))}
          {[
            [20, 30],
            [80, 28],
            [22, 72],
            [78, 70],
            [50, 18],
            [50, 82],
            [50, 50],
            [72, 45],
            [68, 58],
          ].map(([cx, cy], index) => (
            <circle
              key={index}
              cx={cx}
              cy={cy}
              r={index === 6 ? 0.55 : index >= 7 ? 0.28 : 0.35}
              fill={index === 6 ? "rgb(240 244 249)" : "rgb(99 102 241)"}
              fillOpacity={
                index >= 7
                  ? state.heroDecorOpacity * 0.65
                  : index === 6
                    ? 0.9
                    : 0.5
              }
            />
          ))}
        </svg>

        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="xMidYMid slice"
          style={{ opacity: state.cursorOpacity }}
        >
          <path
            d="M 18 62 Q 35 48 50 50 T 82 38"
            fill="none"
            stroke="rgb(240 244 249)"
            strokeWidth="0.25"
            strokeOpacity="0.7"
          />
          <path
            d="M 75 68 Q 58 54 50 50 T 24 42"
            fill="none"
            stroke="rgb(99 102 241)"
            strokeWidth="0.3"
            strokeOpacity="0.85"
            style={{ filter: "drop-shadow(0 0 4px rgb(99 102 241))" }}
          />
        </svg>

        <div
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            opacity: 0.3 + state.arrowGlow * 0.7,
            filter: `drop-shadow(0 0 ${6 + state.arrowGlow * 18}px rgb(240 244 249 / ${0.25 + state.arrowGlow * 0.55}))`,
          }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
            <path
              d="M5 12h12M13 6l6 6-6 6"
              stroke="rgb(240 244 249)"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <div
          className="absolute right-[14%] top-[38%] w-28 rounded-lg border border-border/50 bg-sidebar/70 p-2 shadow-xl backdrop-blur-sm"
          style={{
            opacity: state.heroDecorOpacity,
            transform: `translateY(${-state.heroDecorOpacity * 8}px)`,
          }}
        >
          <div className="mb-1.5 h-1 w-8 rounded-full bg-brand/60" />
          <div className="space-y-1">
            <div className="h-1 w-full rounded-full bg-border" />
            <div className="h-1 w-[80%] rounded-full bg-border" />
            <div className="h-1 w-[60%] rounded-full bg-brand/40" />
          </div>
        </div>

        <div
          className="absolute right-[10%] top-[58%] rounded-md border border-brand/30 bg-brand/10 px-2 py-1 font-mono text-[10px] text-primary"
          style={{ opacity: state.heroDecorOpacity * 0.9 }}
        >
          + node
        </div>
      </div>

      <div
        className="absolute inset-0"
        style={{
          opacity: state.heroGlowOpacity * 0.35 * state.sceneDim,
          background:
            "radial-gradient(ellipse 45% 40% at 72% 48%, rgb(99 102 241 / 20%), transparent 70%)",
        }}
      />

      <div
        className="absolute inset-0"
        style={{
          opacity: state.editorFocus * 0.72,
          background:
            "linear-gradient(180deg, rgb(11 14 20 / 35%) 0%, rgb(11 14 20 / 68%) 55%, rgb(11 14 20 / 82%) 100%)",
        }}
      />

      <div
        className="absolute inset-0 flex items-center justify-center"
        style={{
          opacity: state.ideOpacity * (1 - state.editorFocus * 0.62),
          transform: `translate(-8%, -${state.editorFocus * 6}%) scale(${1 - state.editorFocus * 0.06})`,
        }}
      >
        <div className="w-full max-w-lg rounded-lg border border-border/50 bg-sidebar/80 p-4 font-mono text-xs shadow-2xl backdrop-blur-sm">
          <div className="mb-3 flex gap-1.5">
            <span className="size-2.5 rounded-full bg-destructive/80" />
            <span className="size-2.5 rounded-full bg-brand/60" />
            <span className="size-2.5 rounded-full bg-ai/60" />
          </div>
          <p className="text-brand">&gt; traceboard --init</p>
          <p className="mt-1 text-secondary">Creating .traceboard/context.json</p>
          <div className="mt-3 space-y-1 text-primary">
            <p>├── context/</p>
            <p>│   ├── architecture-context.md</p>
            <p>│   ├── code-standards.md</p>
            <p>│   └── progress-tracker.md</p>
            <p>└── .cursor/rules/</p>
          </div>
        </div>
      </div>
    </div>
  );
}
