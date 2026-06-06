"use client";

import { useEffect, useState } from "react";

import {
  EditorDialog,
} from "@/components/editor/editor-dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ContextFileDefinition } from "@/lib/context-config";

interface ContextFileEditDialogProps {
  definition: ContextFileDefinition | null;
  value: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApply: (value: string) => void;
}

function ContextFileEditDialog({
  definition,
  value,
  open,
  onOpenChange,
  onApply,
}: ContextFileEditDialogProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    if (open) {
      setDraft(value);
    }
  }, [open, value]);

  if (!definition) {
    return null;
  }

  function handleApply() {
    onApply(draft);
    onOpenChange(false);
  }

  return (
    <EditorDialog
      open={open}
      onOpenChange={onOpenChange}
      title={definition.path}
      description={`Default: ${definition.defaultDirective}`}
      confirmLabel="Apply"
      onConfirm={handleApply}
    >
      <div className="space-y-2">
        <Label htmlFor="context-directive-edit">Directive</Label>
        <Textarea
          id="context-directive-edit"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          className="min-h-48 resize-y bg-surface"
          aria-label={`Edit directive for ${definition.path}`}
        />
      </div>
    </EditorDialog>
  );
}

export { ContextFileEditDialog };
