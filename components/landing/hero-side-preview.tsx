"use client";

import { FileText, Network, Sparkles, Users } from "lucide-react";

import { phase } from "@/components/landing/scene-easing";
import { cn } from "@/lib/utils";

interface HeroSidePreviewProps {
  progress: number;
  className?: string;
}

export function HeroSidePreview({ progress, className }: HeroSidePreviewProps) {
  const visibility = 1 - phase(progress, 0.04, 0.2);
  const drift = phase(progress, 0, 0.22);

  if (visibility <= 0.01) {
    return null;
  }

  return (
    <div
      className={cn("relative hidden md:block", className)}
      style={{
        opacity: visibility,
        transform: `translateY(${drift * 48}px) scale(${1 - drift * 0.08})`,
        filter: `blur(${drift * 6}px)`,
      }}
    >
      <div className="relative mx-auto w-full max-w-md">
        <div
          className="absolute -right-4 -top-6 h-32 w-32 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgb(99 102 241 / 18%), transparent 70%)",
          }}
        />

        <div className="rounded-xl border border-border/60 bg-sidebar/80 p-4 shadow-2xl backdrop-blur-md">
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-secondary">
              Fresh project
            </span>
            <span className="inline-flex items-center gap-1 rounded-md border border-border bg-base/80 px-2 py-0.5 text-xs text-primary">
              <span className="size-1.5 animate-pulse rounded-full bg-brand" />
              Ready to scope
            </span>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-3 rounded-lg border border-border/50 bg-base/60 px-3 py-2.5">
              <FileText className="size-4 shrink-0 text-brand" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-primary">product-requirements.md</p>
                <p className="text-xs text-secondary">Drop your PRD here</p>
              </div>
            </div>
            <div className="flex items-center gap-3 rounded-lg border border-border/50 bg-base/60 px-3 py-2.5">
              <Network className="size-4 shrink-0 text-brand" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-primary">system-flow.canvas</p>
                <p className="text-xs text-secondary">Sketch architecture paths</p>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-lg border border-dashed border-brand/30 bg-brand/5 p-3">
            <div className="flex items-center gap-2 text-xs text-secondary">
              <Sparkles className="size-3.5 text-brand" />
              <span>Context compiles on save</span>
            </div>
            <p className="mt-2 font-mono text-xs text-primary">
              .traceboard/context.json
            </p>
          </div>
        </div>

        <div className="absolute -bottom-5 -left-6 rounded-lg border border-border bg-sidebar/90 px-3 py-2 shadow-lg backdrop-blur-sm">
          <div className="flex items-center gap-2">
            <Users className="size-3.5 text-brand" />
            <span className="text-xs text-primary">Invite your team</span>
          </div>
        </div>

        <div className="absolute -right-8 top-1/2 flex flex-col gap-2">
          {["Node", "Link", "Doc"].map((label, index) => (
            <div
              key={label}
              className="rounded-md border border-brand/25 bg-brand/10 px-2 py-1 text-[10px] font-medium text-primary"
              style={{
                animation: `hero-float ${3 + index * 0.4}s ease-in-out infinite`,
                animationDelay: `${index * 0.35}s`,
              }}
            >
              {label}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
