"use client";

import { ClientSideSuspense } from "@liveblocks/react/suspense";
import {
  AnchoredThreads,
  FloatingComposer,
  FloatingThreads,
} from "@liveblocks/react-blocknote";
import { useThreads } from "@liveblocks/react/suspense";
import type { BlockNoteEditor } from "@blocknote/core";

interface WorkspaceDocumentThreadsProps {
  editor: BlockNoteEditor | null;
}

function WorkspaceDocumentThreadsInner({
  editor,
}: WorkspaceDocumentThreadsProps) {
  const { threads } = useThreads({ query: { resolved: false } });

  if (!editor) {
    return null;
  }

  return (
    <>
      <div className="hidden w-72 shrink-0 border-l border-default bg-sidebar xl:block">
        <div className="sticky top-0 max-h-[calc(100vh-6.5rem)] overflow-y-auto p-3">
          <p className="mb-3 text-xs font-medium uppercase tracking-wide text-secondary">
            Comments
          </p>
          <AnchoredThreads
            editor={editor}
            threads={threads}
            style={{ width: "100%" }}
          />
        </div>
      </div>

      <FloatingThreads
        editor={editor}
        threads={threads}
        className="xl:hidden"
        style={{ width: "min(350px, calc(100vw - 2rem))" }}
      />

      <FloatingComposer
        editor={editor}
        style={{ width: "min(350px, calc(100vw - 2rem))" }}
      />
    </>
  );
}

function WorkspaceDocumentThreads(props: WorkspaceDocumentThreadsProps) {
  return (
    <ClientSideSuspense fallback={null}>
      <WorkspaceDocumentThreadsInner {...props} />
    </ClientSideSuspense>
  );
}

export { WorkspaceDocumentThreads };
