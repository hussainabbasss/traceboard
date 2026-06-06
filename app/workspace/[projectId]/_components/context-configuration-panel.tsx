"use client";

import { useCallback, useEffect, useState, useTransition } from "react";

import {
  getProjectContextConfig,
  saveProjectContextConfig,
} from "@/app/actions/context-config";
import { ContextFileEditDialog } from "@/app/workspace/[projectId]/_components/context-file-edit-dialog";
import { ContextGenerationDialog } from "@/app/workspace/[projectId]/_components/context-generation-dialog";
import { useContextConfigSync } from "@/app/workspace/[projectId]/_components/use-context-config-sync";
import { Button } from "@/components/ui/button";
import {
  CONTEXT_FILE_DEFINITIONS,
  createDefaultContextPromptParams,
  type ContextFileDefinition,
  type ContextFileKey,
  type ContextPromptParams,
} from "@/lib/context-config";
import { cn } from "@/lib/utils";

interface ContextConfigurationPanelProps {
  projectId: string;
  active: boolean;
}

function previewDirective(text: string, maxLength = 64): string {
  const singleLine = text.replace(/\s+/g, " ").trim();

  if (!singleLine) {
    return "—";
  }

  if (singleLine.length <= maxLength) {
    return singleLine;
  }

  return `${singleLine.slice(0, maxLength)}…`;
}

function ContextConfigurationPanel({
  projectId,
  active,
}: ContextConfigurationPanelProps) {
  const [files, setFiles] = useState<ContextPromptParams>(
    createDefaultContextPromptParams
  );
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [editingDefinition, setEditingDefinition] =
    useState<ContextFileDefinition | null>(null);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [generationDialogOpen, setGenerationDialogOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const loadConfig = useCallback(() => {
    void getProjectContextConfig(projectId)
      .then((config) => {
        setFiles(config.files);
        setLoaded(true);
      })
      .catch(() => {
        setError("Unable to load context configuration.");
        setLoaded(true);
      });
  }, [projectId]);

  useEffect(() => {
    if (!active || loaded) {
      return;
    }

    loadConfig();
  }, [active, loaded, loadConfig]);

  const { broadcastContextConfigUpdated } = useContextConfigSync({
    onRemoteUpdate: () => {
      setSaveMessage("Context configuration updated by a collaborator.");
      loadConfig();
    },
  });

  function openEditor(definition: ContextFileDefinition) {
    setEditingDefinition(definition);
    setEditDialogOpen(true);
  }

  function handleApplyEdit(value: string) {
    if (!editingDefinition) {
      return;
    }

    setFiles((current) => ({
      ...current,
      [editingDefinition.key]: value,
    }));
    setSaveMessage(null);
  }

  function handleSave() {
    setError(null);
    setSaveMessage(null);

    startTransition(async () => {
      try {
        const saved = await saveProjectContextConfig(projectId, files);
        setFiles(saved.files);
        setSaveMessage("Context configuration saved.");
        broadcastContextConfigUpdated();
      } catch (saveError) {
        setError(
          saveError instanceof Error
            ? saveError.message
            : "Unable to save context configuration."
        );
      }
    });
  }

  if (!loaded) {
    return (
      <p className="py-8 text-center text-sm text-secondary">
        Loading context configuration…
      </p>
    );
  }

  const editingValue = editingDefinition
    ? files[editingDefinition.key as ContextFileKey]
    : "";

  return (
    <div className="space-y-4 pt-2">
      <div className="flex flex-col gap-3 rounded-lg border border-default bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <p className="text-sm font-medium text-primary">Convert to Context</p>
          <p className="text-xs text-secondary">
            Bundle canvas nodes and workspace directives into six AI-ready
            context files.
          </p>
        </div>
        <Button
          type="button"
          className="shrink-0 bg-ai text-primary hover:bg-ai/90"
          onClick={() => setGenerationDialogOpen(true)}
        >
          Convert to Context
        </Button>
      </div>

      <p className="text-xs text-secondary">
        Define custom AI scoping directives for each blueprint context file.
        Double-click a row to edit. Saving resets the progress tracker template
        and regenerates{" "}
        <span className="font-mono text-primary">roadmap.md</span>.
      </p>

      <div className="overflow-hidden rounded-lg border border-default">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-default bg-surface">
            <tr>
              <th
                scope="col"
                className="w-12 px-3 py-2 text-xs font-medium uppercase tracking-wide text-secondary"
              >
                #
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-xs font-medium uppercase tracking-wide text-secondary"
              >
                File
              </th>
              <th
                scope="col"
                className="px-3 py-2 text-xs font-medium uppercase tracking-wide text-secondary"
              >
                Directive
              </th>
            </tr>
          </thead>
          <tbody>
            {CONTEXT_FILE_DEFINITIONS.map((definition, index) => (
              <tr
                key={definition.key}
                className={cn(
                  "cursor-pointer border-b border-default last:border-b-0",
                  "transition-colors hover:bg-active/40"
                )}
                onDoubleClick={() => openEditor(definition)}
                tabIndex={0}
                role="button"
                aria-label={`Edit ${definition.path}`}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    openEditor(definition);
                  }
                }}
              >
                <td className="px-3 py-2.5 font-mono text-xs text-secondary">
                  {String(index + 1).padStart(2, "0")}
                </td>
                <td className="px-3 py-2.5 font-mono text-xs text-primary">
                  {definition.path}
                </td>
                <td className="max-w-0 truncate px-3 py-2.5 text-secondary">
                  {previewDirective(files[definition.key])}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="min-h-5 flex-1">
          {error ? (
            <p className="text-sm text-destructive" role="alert">
              {error}
            </p>
          ) : saveMessage ? (
            <p className="text-sm text-secondary">{saveMessage}</p>
          ) : null}
        </div>
        <Button
          type="button"
          className="shrink-0 bg-brand text-primary hover:bg-brand/90"
          disabled={isPending}
          onClick={handleSave}
        >
          {isPending ? "Saving…" : "Save Context"}
        </Button>
      </div>

      <ContextFileEditDialog
        definition={editingDefinition}
        value={editingValue}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onApply={handleApplyEdit}
      />

      <ContextGenerationDialog
        projectId={projectId}
        open={generationDialogOpen}
        onOpenChange={setGenerationDialogOpen}
      />
    </div>
  );
}

export { ContextConfigurationPanel };
