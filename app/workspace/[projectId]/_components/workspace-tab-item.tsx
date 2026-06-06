"use client";

import { FileText, Layout, X } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";

import { updateAssetTitle } from "@/app/actions/workspace";
import { Button } from "@/components/ui/button";
import type { WorkspaceTab } from "@/lib/workspace";
import { cn } from "@/lib/utils";
import type { DocumentType } from "@prisma/client";

interface WorkspaceTabItemProps {
  tab: WorkspaceTab;
  projectId: string;
  isActive: boolean;
  compact?: boolean;
  onSelect: (assetId: string) => void;
  onClose: (event: React.MouseEvent, assetId: string) => void;
  onTitleUpdated: (assetId: string, title: string) => void;
}

function tabIcon(type: DocumentType) {
  if (type === "CANVAS") {
    return Layout;
  }

  return FileText;
}

function WorkspaceTabItem({
  tab,
  projectId,
  isActive,
  compact = false,
  onSelect,
  onClose,
  onTitleUpdated,
}: WorkspaceTabItemProps) {
  const Icon = tabIcon(tab.type);
  const [title, setTitle] = useState(tab.title);
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(tab.title);
  const inputRef = useRef<HTMLInputElement>(null);
  const [, startTransition] = useTransition();

  useEffect(() => {
    setTitle(tab.title);
    setDraftTitle(tab.title);
  }, [tab.id, tab.title]);

  useEffect(() => {
    if (isEditing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isEditing]);

  function beginEditing(event: React.MouseEvent) {
    event.stopPropagation();
    setDraftTitle(title);
    setIsEditing(true);
  }

  function cancelEditing() {
    setDraftTitle(title);
    setIsEditing(false);
  }

  function commitTitle() {
    const nextTitle = draftTitle.trim() || title;

    if (nextTitle === title) {
      setIsEditing(false);
      return;
    }

    setTitle(nextTitle);
    setIsEditing(false);
    onTitleUpdated(tab.id, nextTitle);

    startTransition(async () => {
      try {
        await updateAssetTitle(projectId, tab.id, nextTitle);
      } catch {
        setTitle(tab.title);
        onTitleUpdated(tab.id, tab.title);
      }
    });
  }

  function handleInputKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    event.stopPropagation();

    if (event.key === "Enter") {
      event.preventDefault();
      commitTitle();
    }

    if (event.key === "Escape") {
      event.preventDefault();
      cancelEditing();
    }
  }

  return (
    <div
      className={cn(
        "group flex max-w-xs shrink-0 items-center border-r border-default text-sm transition-colors",
        isActive
          ? "border-b-2 border-b-brand bg-active text-primary"
          : "border-b-2 border-b-transparent text-secondary hover:bg-active/60 hover:text-primary"
      )}
    >
      <button
        type="button"
        onClick={() => onSelect(tab.id)}
        aria-selected={isActive}
        className={cn(
          "flex min-w-0 flex-1 items-center gap-2 py-2",
          compact ? "px-2" : "px-3"
        )}
      >
        <Icon className="h-4 w-4 shrink-0" aria-hidden />
        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={draftTitle}
            onClick={(event) => event.stopPropagation()}
            onChange={(event) => setDraftTitle(event.target.value)}
            onBlur={commitTitle}
            onKeyDown={handleInputKeyDown}
            aria-label={`Rename ${title}`}
            className="min-w-0 flex-1 truncate bg-transparent px-0 py-0 text-sm leading-none text-primary outline-none"
          />
        ) : (
          <span
            className="truncate"
            onDoubleClick={beginEditing}
          >
            {title}
          </span>
        )}
      </button>
      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Close ${title}`}
        onClick={(event) => onClose(event, tab.id)}
        className="mr-1 shrink-0 opacity-0 transition-opacity group-hover:opacity-100"
      >
        <X className="h-3.5 w-3.5" />
      </Button>
    </div>
  );
}

export { WorkspaceTabItem };
