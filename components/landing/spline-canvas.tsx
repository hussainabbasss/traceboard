"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useState } from "react";
import type { Application } from "@splinetool/runtime";

import { getSceneState } from "@/components/landing/scroll-visual";
import { cn } from "@/lib/utils";

const Spline = dynamic(
  () => import("@splinetool/react-spline/next").then((mod) => mod.default),
  {
    ssr: false,
    loading: () => <SplineSkeleton />,
  }
);

export function SplineSkeleton({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "absolute inset-0 animate-pulse bg-gradient-to-b from-base via-sidebar to-base",
        className
      )}
    >
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="h-48 w-72 rounded-lg border border-border bg-sidebar/50 sm:h-56 sm:w-80" />
      </div>
    </div>
  );
}

interface SplineCanvasProps {
  sceneUrl: string;
  progress: number;
  className?: string;
}

export function SplineCanvas({ sceneUrl, progress, className }: SplineCanvasProps) {
  const [splineApp, setSplineApp] = useState<Application | null>(null);
  const [loaded, setLoaded] = useState(false);

  const applyProgress = useCallback(
    (app: Application, scrollProgress: number) => {
      const state = getSceneState(scrollProgress);

      const screen = app.findObjectByName("Screen");
      if (screen) {
        screen.rotation.y = (state.screenRotateY * Math.PI) / 180;
        screen.scale.x = 1 + (state.cameraZoom - 1) * 0.15;
        screen.scale.y = 1 + (state.cameraZoom - 1) * 0.15;
      }

      const camera = app.findObjectByName("Camera");
      if (camera) {
        camera.position.z = 800 - state.cameraZoom * 120 - state.flyThroughZ * 200;
      }
    },
    []
  );

  const handleLoad = useCallback(
    (app: Application) => {
      setSplineApp(app);
      setLoaded(true);
      applyProgress(app, progress);
    },
    [applyProgress, progress]
  );

  useEffect(() => {
    if (splineApp) {
      applyProgress(splineApp, progress);
    }
  }, [applyProgress, progress, splineApp]);

  return (
    <div className={cn("absolute inset-0", className)}>
      {!loaded ? <SplineSkeleton /> : null}
      <Spline
        scene={sceneUrl}
        onLoad={handleLoad}
        className={cn(
          "h-full w-full transition-opacity duration-500",
          loaded ? "opacity-100" : "opacity-0"
        )}
      />
    </div>
  );
}
