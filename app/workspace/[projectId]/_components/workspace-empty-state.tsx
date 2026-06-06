import { Plus } from "lucide-react";

function WorkspaceEmptyState() {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 bg-base px-6 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-default bg-surface">
        <Plus className="h-5 w-5 text-secondary" aria-hidden />
      </div>
      <p className="max-w-sm text-sm text-secondary">
        No workspace assets open. Use the{" "}
        <span className="text-primary">+</span> button on the tab bar to create
        a document or canvas.
      </p>
    </div>
  );
}

export { WorkspaceEmptyState };
