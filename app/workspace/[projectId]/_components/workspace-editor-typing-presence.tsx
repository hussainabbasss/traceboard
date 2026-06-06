"use client";

import type { BlockNoteEditor } from "@blocknote/core";
import { useCallback, useEffect, useRef } from "react";

import { useMyPresence, useOthers } from "@/lib/liveblocks";
import { cn } from "@/lib/utils";

interface WorkspaceEditorTypingPresenceProps {
  editor: BlockNoteEditor;
}

function getActiveBlockId(editor: BlockNoteEditor): string | null {
  const selection = editor.getSelection();

  if (selection?.blocks.length) {
    return selection.blocks[0]?.id ?? null;
  }

  const textCursor = editor.getTextCursorPosition();
  return textCursor?.block?.id ?? null;
}

function WorkspaceEditorTypingPresence({
  editor,
}: WorkspaceEditorTypingPresenceProps) {
  const [, updateMyPresence] = useMyPresence();
  const others = useOthers();
  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTypingState = useCallback(() => {
    updateMyPresence({
      isTyping: false,
      typingBlockId: null,
    });
  }, [updateMyPresence]);

  useEffect(() => {
    function handleSelectionChange() {
      const blockId = getActiveBlockId(editor);

      updateMyPresence({
        textCaret: blockId
          ? {
              blockId,
              anchorOffset: 0,
              focusOffset: 0,
            }
          : null,
        typingBlockId: blockId,
      });
    }

    const unsubscribe = editor.onSelectionChange(handleSelectionChange);
    handleSelectionChange();

    return unsubscribe;
  }, [editor, updateMyPresence]);

  useEffect(() => {
    function handleChange() {
      const blockId = getActiveBlockId(editor);

      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }

      updateMyPresence({
        isTyping: true,
        typingBlockId: blockId,
      });

      typingTimeoutRef.current = setTimeout(() => {
        clearTypingState();
      }, 1500);
    }

    const unsubscribe = editor.onChange(handleChange);

    return () => {
      unsubscribe();
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
      clearTypingState();
    };
  }, [clearTypingState, editor, updateMyPresence]);

  return (
    <>
      {others.map((other) => {
        const isTyping = other.presence?.isTyping === true;
        const typingBlockId =
          typeof other.presence?.typingBlockId === "string"
            ? other.presence.typingBlockId
            : null;

        if (!isTyping || !typingBlockId) {
          return null;
        }

        const name = other.info?.name ?? "Collaborator";

        return (
          <TypingBlockIndicator
            key={other.connectionId}
            blockId={typingBlockId}
            label={`${name} is typing…`}
          />
        );
      })}
    </>
  );
}

function TypingBlockIndicator({
  blockId,
  label,
}: {
  blockId: string;
  label: string;
}) {
  const indicatorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function positionIndicator() {
      const blockElement = document.querySelector(
        `[data-id="${blockId}"]`
      ) as HTMLElement | null;
      const container = document.querySelector(
        ".workspace-block-editor"
      ) as HTMLElement | null;

      if (!blockElement || !container || !indicatorRef.current) {
        return;
      }

      const rect = blockElement.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      indicatorRef.current.style.top = `${rect.top - containerRect.top - 4}px`;
      indicatorRef.current.style.left = `${rect.right - containerRect.left + 8}px`;
    }

    positionIndicator();

    const blockElement = document.querySelector(`[data-id="${blockId}"]`);
    const observer = new ResizeObserver(positionIndicator);

    if (blockElement) {
      observer.observe(blockElement);
    }

    window.addEventListener("scroll", positionIndicator, true);
    window.addEventListener("resize", positionIndicator);

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", positionIndicator, true);
      window.removeEventListener("resize", positionIndicator);
    };
  }, [blockId]);

  return (
    <div
      ref={indicatorRef}
      className={cn(
        "pointer-events-none absolute z-40 whitespace-nowrap rounded-md",
        "border border-default bg-sidebar px-2 py-0.5 text-xs text-secondary shadow-sm"
      )}
    >
      {label}
    </div>
  );
}

export { WorkspaceEditorTypingPresence };
