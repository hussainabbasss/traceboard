"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

import { LandingNav } from "@/components/landing/landing-nav";
import { LandingScene } from "@/components/landing/landing-scene";
import { LandingSections } from "@/components/landing/landing-sections";
import type { LandingAuthState } from "@/lib/landing";

gsap.registerPlugin(ScrollTrigger);

interface LandingPageProps {
  auth: LandingAuthState;
  splineSceneUrl?: string;
}

export function LandingPage({ auth, splineSceneUrl }: LandingPageProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const targetProgress = useRef(0);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) {
      return;
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: 1.8,
        onUpdate: (self) => {
          targetProgress.current = self.progress;
        },
      });
    }, scrollRef);

    const tick = () => {
      setProgress((current) => {
        const next = current + (targetProgress.current - current) * 0.12;
        if (Math.abs(next - targetProgress.current) < 0.0005) {
          return targetProgress.current;
        }
        return next;
      });
      frameRef.current = requestAnimationFrame(tick);
    };

    frameRef.current = requestAnimationFrame(tick);

    return () => {
      ctx.revert();
      if (frameRef.current !== null) {
        cancelAnimationFrame(frameRef.current);
      }
    };
  }, []);

  return (
    <div className="relative min-h-screen bg-base">
      <LandingNav auth={auth} />
      <LandingScene progress={progress} splineSceneUrl={splineSceneUrl} />
      <div ref={scrollRef} className="relative pt-14">
        <LandingSections progress={progress} />
      </div>
    </div>
  );
}
