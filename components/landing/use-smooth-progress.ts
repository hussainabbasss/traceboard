"use client";

import gsap from "gsap";
import { useEffect, useRef, useState } from "react";

export function useSmoothProgress(target: number, duration = 0.85): number {
  const progressRef = useRef({ value: 0 });
  const quickToRef = useRef<gsap.QuickToFunc | null>(null);
  const [smoothProgress, setSmoothProgress] = useState(0);

  useEffect(() => {
    quickToRef.current = gsap.quickTo(progressRef.current, "value", {
      duration,
      ease: "power2.out",
      onUpdate: () => {
        setSmoothProgress(progressRef.current.value);
      },
    });

    return () => {
      quickToRef.current = null;
    };
  }, [duration]);

  useEffect(() => {
    quickToRef.current?.(target);
  }, [target]);

  return smoothProgress;
}
