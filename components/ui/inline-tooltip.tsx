"use client";

import { type ReactNode } from "react";

import { cn } from "@/lib/utils";

interface InlineTooltipProps {
  content: ReactNode;
  children: ReactNode;
  className?: string;
  side?: "top" | "bottom";
}

function InlineTooltip({
  content,
  children,
  className,
  side = "top",
}: InlineTooltipProps) {
  return (
    <span className={cn("group/tooltip relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute left-1/2 z-50 w-max max-w-[240px] -translate-x-1/2 rounded-lg border border-default bg-surface px-3 py-2 text-xs leading-snug text-secondary opacity-0 shadow-lg transition-opacity group-hover/tooltip:opacity-100 group-focus-within/tooltip:opacity-100",
          side === "top" && "bottom-full mb-2",
          side === "bottom" && "top-full mt-2"
        )}
      >
        {content}
      </span>
    </span>
  );
}

export { InlineTooltip };
