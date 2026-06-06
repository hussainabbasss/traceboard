"use client";

import type { BlockNoteEditor } from "@blocknote/core";
import { MessageSquare } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TiptapEditorWithComments {
  chain: () => {
    focus: () => {
      addPendingComment: () => {
        run: () => boolean;
      };
    };
  };
  isActive: (mark: string) => boolean;
}

interface WorkspaceCommentTriggerProps {
  editor: BlockNoteEditor | null;
}

function WorkspaceCommentTrigger({ editor }: WorkspaceCommentTriggerProps) {
  const [visible, setVisible] = useState(false);
  const [position, setPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!editor) {
      return;
    }

    const tiptapEditor = editor._tiptapEditor as unknown as TiptapEditorWithComments;

    function updateVisibility() {
      const selection = window.getSelection();

      if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
        setVisible(false);
        return;
      }

      const range = selection.getRangeAt(0);
      const rect = range.getBoundingClientRect();

      if (rect.width === 0 && rect.height === 0) {
        setVisible(false);
        return;
      }

      setPosition({
        top: rect.top + window.scrollY - 40,
        left: rect.right + window.scrollX + 8,
      });
      setVisible(true);
    }

    editor.onSelectionChange(updateVisibility);
    document.addEventListener("selectionchange", updateVisibility);

    return () => {
      document.removeEventListener("selectionchange", updateVisibility);
    };
  }, [editor]);

  if (!editor || !visible) {
    return null;
  }

  function handleCreateComment() {
    const tiptapEditor = editor?._tiptapEditor as unknown as TiptapEditorWithComments;
    tiptapEditor.chain().focus().addPendingComment().run();
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="icon-sm"
      aria-label="Add comment to selection"
      className={cn(
        "fixed z-40 rounded-md border-default bg-sidebar shadow-md",
        "hover:bg-active"
      )}
      style={{ top: position.top, left: position.left }}
      onClick={handleCreateComment}
    >
      <MessageSquare className="h-4 w-4" />
    </Button>
  );
}

export { WorkspaceCommentTrigger };
