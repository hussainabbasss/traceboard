"use client";

import { SplineCanvas } from "@/components/landing/spline-canvas";
import { phase } from "@/components/landing/scene-easing";
import { ScrollVisual } from "@/components/landing/scroll-visual";
import { cn } from "@/lib/utils";

interface LandingSceneProps {
  progress: number;
  splineSceneUrl?: string;
  className?: string;
}

export function LandingScene({
  progress,
  splineSceneUrl,
  className,
}: LandingSceneProps) {
  const editorFocus = phase(progress, 0.86, 1);

  return (
    <div className={cn("fixed inset-0 z-0", className)}>
      <div className="absolute inset-0 bg-base" />
      <div
        className="absolute inset-0"
        style={{
          opacity: 1 - editorFocus * 0.55,
          background:
            "radial-gradient(ellipse 80% 60% at 50% 45%, rgb(99 102 241 / 8%), transparent 70%)",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          opacity: editorFocus * 0.45,
          background:
            "radial-gradient(ellipse 70% 55% at 68% 38%, rgb(15 19 26 / 90%), transparent 72%)",
        }}
      />
      {splineSceneUrl ? (
        <SplineCanvas sceneUrl={splineSceneUrl} progress={progress} />
      ) : null}
      <ScrollVisual
        progress={progress}
        className={splineSceneUrl ? "opacity-40 mix-blend-screen" : undefined}
      />
    </div>
  );
}
