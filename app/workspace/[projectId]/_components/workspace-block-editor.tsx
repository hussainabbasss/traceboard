"use client";

import "@blocknote/core/fonts/inter.css";
import "@blocknote/shadcn/style.css";
import "@liveblocks/react-ui/styles.css";
import "@liveblocks/react-ui/styles/dark/media-query.css";
import "@liveblocks/react-blocknote/styles.css";
import "@liveblocks/react-tiptap/styles.css";

import { BlockNoteView } from "@blocknote/shadcn";
import {
  useCreateBlockNoteWithLiveblocks,
  useIsEditorReady,
} from "@liveblocks/react-blocknote";
import { useEditorChange } from "@blocknote/react";
import { useCallback, useEffect, useMemo, useRef } from "react";

import { updateDocumentContent } from "@/app/actions/workspace";
import { WorkspaceCommentTrigger } from "@/app/workspace/[projectId]/_components/workspace-comment-trigger";
import { WorkspaceDocumentThreads } from "@/app/workspace/[projectId]/_components/workspace-document-threads";
import { WorkspaceEditorTypingPresence } from "@/app/workspace/[projectId]/_components/workspace-editor-typing-presence";
import { parseDocumentBlocks } from "@/lib/document-content";
import { useWorkspacePreferences } from "@/lib/workspace-preferences";
import { cn } from "@/lib/utils";

interface WorkspaceBlockEditorProps {
  projectId: string;
  documentId: string;
  initialContent: string;
}

function WorkspaceBlockEditor({
  projectId,
  documentId,
  initialContent,
}: WorkspaceBlockEditorProps) {
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const documentIdRef = useRef(documentId);
  const wasEditorReadyRef = useRef(false);
  const { developerMode } = useWorkspacePreferences();

  const initialBlocks = useMemo(
    () => parseDocumentBlocks(initialContent),
    [documentId, initialContent]
  );

  const editor = useCreateBlockNoteWithLiveblocks(
    {
      initialContent: initialBlocks,
    },
    {},
    [documentId]
  );

  const isEditorReady = useIsEditorReady();

  if (isEditorReady) {
    wasEditorReadyRef.current = true;
  }

  useEffect(() => {
    documentIdRef.current = documentId;
    wasEditorReadyRef.current = false;

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
        saveTimeoutRef.current = null;
      }
    };
  }, [documentId]);

  const persistContent = useCallback(
    (blocks: unknown) => {
      const targetDocumentId = documentIdRef.current;
      const startedAt = performance.now();

      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(() => {
        if (documentIdRef.current !== targetDocumentId) {
          return;
        }

        void updateDocumentContent(
          projectId,
          targetDocumentId,
          JSON.stringify(blocks)
        ).then(() => {
          if (developerMode) {
            console.debug("[workspace:document-save]", {
              documentId: targetDocumentId,
              durationMs: Math.round(performance.now() - startedAt),
            });
          }
        });
      }, 500);
    },
    [developerMode, projectId]
  );

  useEditorChange((nextEditor) => {
    persistContent(nextEditor.document);

    if (developerMode) {
      console.debug("[workspace:editor-change]", {
        documentId: documentIdRef.current,
        blockCount: nextEditor.document.length,
      });
    }
  }, editor);

  if (!wasEditorReadyRef.current && !isEditorReady) {
    return (
      <div className="flex h-full items-center justify-center bg-base text-secondary">
        Loading editor…
      </div>
    );
  }

  return (
    <div className="flex h-full overflow-hidden bg-base">
      <div className="relative min-w-0 flex-1 overflow-y-auto">
        <div className="relative mx-auto max-w-4xl px-6 py-4">
          <BlockNoteView
            editor={editor}
            theme="dark"
            className={cn("workspace-block-editor min-h-[calc(100vh-8.5rem)]")}
          />

          <WorkspaceEditorTypingPresence editor={editor} />
        </div>

        <WorkspaceCommentTrigger editor={editor} />
      </div>

      <WorkspaceDocumentThreads editor={editor} />
    </div>
  );
}

export { WorkspaceBlockEditor };
