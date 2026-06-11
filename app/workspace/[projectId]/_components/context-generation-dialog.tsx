"use client";

import { Check, Copy, Loader2, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { TerminalCommand } from "@/components/landing/terminal-command";
import { EditorDialogContent } from "@/components/editor/editor-dialog";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  GENERATED_CONTEXT_FILES,
  type ContextGenerationResult,
  type GeneratedContextFileKey,
} from "@/lib/context-generation-types";
import { cn } from "@/lib/utils";

const COMPILATION_PHASES = [
  { threshold: 0, label: "Gathering Canvas Nodes..." },
  { threshold: 20, label: "Bundling Workspace Settings..." },
  { threshold: 40, label: "Compiling Semantic Context Layers..." },
  { threshold: 75, label: "Parsing AI Response..." },
] as const;

function phaseIndex(percent: number): number {
  for (let index = COMPILATION_PHASES.length - 1; index >= 0; index -= 1) {
    if (percent >= COMPILATION_PHASES[index].threshold) {
      return index;
    }
  }

  return 0;
}

function phaseLabel(percent: number): string {
  return COMPILATION_PHASES[phaseIndex(percent)].label;
}

interface CompilationProgressProps {
  progress: number;
}

function CompilationProgress({ progress }: CompilationProgressProps) {
  const activePhase = phaseIndex(progress);
  const roundedProgress = Math.round(progress);

  return (
    <div className="relative overflow-hidden rounded-xl border border-default bg-surface p-5">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-gradient-to-br from-brand/10 via-transparent to-ai/10"
      />

      <div className="relative space-y-5">
        <div className="flex items-start gap-4">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/15 ring-1 ring-brand/30">
            <Loader2
              className="h-5 w-5 animate-spin text-brand"
              aria-hidden
            />
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <p className="text-sm font-medium text-primary">
              Compiling project context
            </p>
            <p className="text-sm text-secondary">{phaseLabel(progress)}</p>
          </div>
          <span className="shrink-0 font-mono text-sm tabular-nums text-brand">
            {roundedProgress}%
          </span>
        </div>

        <div
          className="h-2 overflow-hidden rounded-full bg-base ring-1 ring-default/60"
          role="progressbar"
          aria-valuenow={roundedProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Context compilation progress"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand to-ai transition-[width] duration-200 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>

        <ol className="space-y-2">
          {COMPILATION_PHASES.map((phase, index) => {
            const isComplete = index < activePhase;
            const isActive = index === activePhase;

            return (
              <li
                key={phase.label}
                className={cn(
                  "flex items-center gap-2.5 text-xs transition-colors",
                  isComplete && "text-secondary",
                  isActive && "text-primary",
                  !isComplete && !isActive && "text-secondary/50"
                )}
              >
                <span
                  className={cn(
                    "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border",
                    isComplete && "border-brand/40 bg-brand/15 text-brand",
                    isActive && "border-brand bg-brand/20 text-brand",
                    !isComplete && !isActive && "border-default bg-base"
                  )}
                >
                  {isComplete ? (
                    <Check className="h-3 w-3" aria-hidden />
                  ) : isActive ? (
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-brand" />
                  ) : null}
                </span>
                {phase.label}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

interface ContextGenerationDialogProps {
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface CopyCodeButtonProps {
  content: string;
}

function CopyCodeButton({ content }: CopyCodeButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }, [content]);

  return (
    <Button
      type="button"
      size="sm"
      className={cn(
        "shrink-0 gap-1.5 rounded-md",
        copied
          ? "bg-active text-primary"
          : "bg-brand text-primary hover:bg-brand/90"
      )}
      onClick={handleCopy}
    >
      {copied ? (
        <>
          <Check className="h-4 w-4" />
          Copied!
        </>
      ) : (
        <>
          <Copy className="h-4 w-4" />
          Copy Code
        </>
      )}
    </Button>
  );
}

function MarkdownPreviewPane({ content }: { content: string }) {
  return (
    <ScrollArea className="h-64 rounded-lg border border-default bg-base sm:h-72">
      <pre className="whitespace-pre-wrap p-4 font-mono text-xs leading-relaxed text-primary">
        {content}
      </pre>
    </ScrollArea>
  );
}

function ContextGenerationDialog({
  projectId,
  open,
  onOpenChange,
}: ContextGenerationDialogProps) {
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState<"loading" | "completed" | "error">(
    "loading"
  );
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ContextGenerationResult | null>(null);
  const [activeFile, setActiveFile] = useState<GeneratedContextFileKey>(
    "projectOverview"
  );
  const animationRef = useRef<number | null>(null);
  const startedRef = useRef(false);

  const runGeneration = useCallback(async () => {
    setStatus("loading");
    setError(null);
    setResult(null);
    setProgress(0);

    const startTime = performance.now();

    const tick = () => {
      const elapsed = performance.now() - startTime;
      const simulated = Math.min(92, (elapsed / 12000) * 92);
      setProgress(simulated);
      animationRef.current = window.requestAnimationFrame(tick);
    };

    animationRef.current = window.requestAnimationFrame(tick);

    try {
      const response = await fetch("/api/generate-context", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectId }),
      });

      const payload = (await response.json()) as
        | ContextGenerationResult
        | { error?: string };

      if (!response.ok) {
        throw new Error(
          "error" in payload && payload.error
            ? payload.error
            : "Context generation failed."
        );
      }

      if (animationRef.current !== null) {
        window.cancelAnimationFrame(animationRef.current);
      }

      setProgress(100);
      setResult(payload as ContextGenerationResult);
      setStatus("completed");
    } catch (generationError) {
      if (animationRef.current !== null) {
        window.cancelAnimationFrame(animationRef.current);
      }

      setStatus("error");
      setError(
        generationError instanceof Error
          ? generationError.message
          : "Context generation failed."
      );
    }
  }, [projectId]);

  useEffect(() => {
    if (!open) {
      startedRef.current = false;

      if (animationRef.current !== null) {
        window.cancelAnimationFrame(animationRef.current);
      }

      return;
    }

    if (startedRef.current) {
      return;
    }

    startedRef.current = true;
    void runGeneration();
  }, [open, runGeneration]);

  useEffect(() => {
    return () => {
      if (animationRef.current !== null) {
        window.cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <EditorDialogContent className="sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-primary">
            <Sparkles className="h-5 w-5 text-brand" aria-hidden />
            Context Compilation
          </DialogTitle>
          <DialogDescription className="text-secondary">
            {status === "loading"
              ? "Bundling canvas nodes and workspace directives into AI context files."
              : status === "completed"
                ? "Six context files compiled. Copy any file to your local project."
                : "Compilation failed. Close and try again."}
          </DialogDescription>
        </DialogHeader>

        {status === "loading" ? <CompilationProgress progress={progress} /> : null}

        {status === "error" ? (
          <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        {status === "completed" && result ? (
          <div className="space-y-4">
            <Tabs
              value={activeFile}
              onValueChange={(value) =>
                setActiveFile(value as GeneratedContextFileKey)
              }
            >
              <TabsList className="h-auto w-full flex-wrap justify-start gap-1 bg-surface p-1">
                {GENERATED_CONTEXT_FILES.map((file) => (
                  <TabsTrigger
                    key={file.key}
                    value={file.key}
                    className="rounded-md text-xs"
                  >
                    {file.label}
                  </TabsTrigger>
                ))}
              </TabsList>

              {GENERATED_CONTEXT_FILES.map((file) => (
                <TabsContent key={file.key} value={file.key} className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-mono text-xs text-secondary">
                      {file.path}
                    </p>
                    <CopyCodeButton content={result.files[file.key]} />
                  </div>
                  <MarkdownPreviewPane content={result.files[file.key]} />
                </TabsContent>
              ))}
            </Tabs>

            <div className="rounded-lg border border-default bg-surface p-4">
              <p className="text-sm text-secondary">
                Tired of copying manually? Run{" "}
                <code className="font-mono text-primary">npm i -g traceboard</code>{" "}
                and initialize this project directly from your terminal workspace
                using the Traceboard AI Context Framework.
              </p>
              <div className="mt-3">
                <TerminalCommand command="traceboard init" />
              </div>
            </div>
          </div>
        ) : null}
      </EditorDialogContent>
    </Dialog>
  );
}

export { ContextGenerationDialog };
