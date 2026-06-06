"use client";

import { Check, Copy } from "lucide-react";
import { useCallback, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TerminalCommandProps {
  command: string;
  className?: string;
}

export function TerminalCommand({ command, className }: TerminalCommandProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [command]);

  return (
    <div
      className={cn(
        "flex items-center gap-2 rounded-lg border border-border bg-sidebar px-4 py-3 font-mono text-sm text-primary shadow-sm",
        className
      )}
    >
      <span className="text-secondary">$</span>
      <code className="flex-1 truncate">{command}</code>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        onClick={handleCopy}
        aria-label={copied ? "Copied" : "Copy command"}
        className="shrink-0 text-secondary hover:text-primary"
      >
        {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
      </Button>
    </div>
  );
}
