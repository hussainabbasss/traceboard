import { cn } from "@/lib/utils";

interface IllustrationProps {
  className?: string;
}

export function WorkspaceIllustration({ className }: IllustrationProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-default bg-sidebar shadow-lg",
        className
      )}
      aria-hidden
    >
      <div className="flex h-48 sm:h-56">
        <div className="w-28 shrink-0 border-r border-default bg-base p-3">
          <div className="mb-4 h-2 w-16 rounded bg-brand/60" />
          <div className="space-y-2">
            <div className="h-2 w-full rounded bg-active" />
            <div className="h-2 w-4/5 rounded bg-surface" />
            <div className="h-2 w-3/4 rounded bg-surface" />
          </div>
          <div className="mt-auto pt-8">
            <div className="rounded-md bg-brand/20 px-2 py-1.5 text-center text-[10px] font-medium text-brand">
              + New Project
            </div>
          </div>
        </div>
        <div className="flex flex-1 flex-col p-4">
          <div className="mb-3 flex items-center gap-2">
            <div className="h-2 w-24 rounded bg-surface" />
            <div className="h-5 w-5 rounded-md bg-surface" />
          </div>
          <div className="grid flex-1 grid-cols-2 gap-2">
            <div className="rounded-lg border border-default bg-surface p-2">
              <div className="mb-2 h-2 w-12 rounded bg-brand/40" />
              <div className="h-16 rounded-md border border-dashed border-default bg-base/50" />
            </div>
            <div className="rounded-lg border border-default bg-surface p-2">
              <div className="mb-2 h-2 w-14 rounded bg-ai/30" />
              <div className="h-16 rounded-md border border-dashed border-default bg-base/50" />
            </div>
          </div>
        </div>
      </div>
      <p className="border-t border-default px-3 py-2 text-xs text-secondary">
        Workspace overview — owned projects and shared-with-me cards
      </p>
    </div>
  );
}

export function SettingsIllustration({ className }: IllustrationProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-default bg-sidebar shadow-lg",
        className
      )}
      aria-hidden
    >
      <div className="border-b border-default px-4 py-3">
        <div className="h-3 w-32 rounded bg-primary/80" />
        <div className="mt-1 h-2 w-48 rounded bg-surface" />
      </div>
      <div className="flex gap-1 overflow-x-auto border-b border-default px-3 py-2">
        {["Collaborators", "Context", "Developer CLI", "Workspace"].map(
          (tab, index) => (
            <div
              key={tab}
              className={cn(
                "shrink-0 rounded-md px-2 py-1 text-[10px]",
                index === 2
                  ? "bg-brand/25 font-medium text-brand"
                  : "bg-surface text-secondary"
              )}
            >
              {tab}
            </div>
          )
        )}
      </div>
      <div className="space-y-3 p-4">
        <div className="h-2 w-40 rounded bg-primary/70" />
        <div className="flex gap-2">
          <div className="h-8 flex-1 rounded-lg border border-default bg-base" />
          <div className="h-8 w-8 rounded-md bg-surface" />
          <div className="h-8 w-8 rounded-md bg-surface" />
        </div>
        <div className="rounded-lg border border-default bg-surface p-3 font-mono text-[10px] text-secondary">
          user_2N••••••••xxxx
        </div>
      </div>
      <p className="border-t border-default px-3 py-2 text-xs text-secondary">
        Project Settings — Developer CLI token with mask and copy controls
      </p>
    </div>
  );
}

export function ContextFilesIllustration({ className }: IllustrationProps) {
  const files = [
    "project-overview.md",
    "architecture-context.md",
    "ui-context.md",
    "code-standards.md",
    "ai-workflow-rules.md",
    "progress-tracker.md",
  ];

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-default bg-sidebar shadow-lg",
        className
      )}
      aria-hidden
    >
      <div className="flex items-center justify-between border-b border-default px-4 py-3">
        <div className="h-3 w-36 rounded bg-primary/80" />
        <div className="rounded-md bg-brand px-2 py-1 text-[10px] font-medium text-primary">
          Convert to Context
        </div>
      </div>
      <div className="space-y-1.5 p-4">
        {files.map((file, index) => (
          <div
            key={file}
            className="flex items-center gap-2 rounded-md border border-default bg-base/60 px-2 py-1.5"
          >
            <span className="font-mono text-[10px] text-brand">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span className="truncate font-mono text-[10px] text-primary">
              context/{file}
            </span>
          </div>
        ))}
      </div>
      <p className="border-t border-default px-3 py-2 text-xs text-secondary">
        Six context files compiled from canvas, documents, and your directives
      </p>
    </div>
  );
}

export function CliIllustration({ className }: IllustrationProps) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-default bg-base font-mono text-xs shadow-lg",
        className
      )}
      aria-hidden
    >
      <div className="flex items-center gap-1.5 border-b border-default bg-sidebar px-3 py-2">
        <span className="size-2 rounded-full bg-destructive/70" />
        <span className="size-2 rounded-full bg-active" />
        <span className="size-2 rounded-full bg-brand/70" />
        <span className="ml-2 text-secondary">traceboard-cli</span>
      </div>
      <div className="space-y-1 p-4 text-primary">
        <p>
          <span className="text-secondary">$</span> npm i -g traceboard-cli
        </p>
        <p>
          <span className="text-secondary">$</span> traceboard init
        </p>
        <p className="text-brand">✔ Token verified</p>
        <p className="text-secondary">Select a workspace:</p>
        <p className="pl-2 text-brand">● my-saas-dashboard</p>
        <p className="pl-2 text-secondary">○ team-api-gateway</p>
        <p className="mt-2 text-brand">
          🎉 Context directory synchronized.
        </p>
      </div>
    </div>
  );
}
