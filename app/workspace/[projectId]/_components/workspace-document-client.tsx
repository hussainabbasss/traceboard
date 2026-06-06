"use client";

import { useEffect, useState } from "react";

import { fetchDocumentContent } from "@/app/actions/fetch-document-content";
import { DocumentRoomProvider } from "@/app/workspace/[projectId]/_components/document-room-provider";
import { WorkspaceBlockEditor } from "@/app/workspace/[projectId]/_components/workspace-block-editor-loader";
import { WorkspaceDocumentSkeleton } from "@/app/workspace/[projectId]/_components/workspace-document-skeleton";

interface WorkspaceDocumentClientProps {
  projectId: string;
  documentId: string;
}

function WorkspaceDocumentClient({
  projectId,
  documentId,
}: WorkspaceDocumentClientProps) {
  const [content, setContent] = useState<string | null>(null);
  const [loadedDocumentId, setLoadedDocumentId] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    setContent(null);
    setLoadedDocumentId(null);

    void fetchDocumentContent(projectId, documentId).then((document) => {
      if (cancelled) {
        return;
      }

      setContent(document?.content ?? "");
      setLoadedDocumentId(documentId);
    });

    return () => {
      cancelled = true;
    };
  }, [projectId, documentId]);

  if (loadedDocumentId !== documentId || content === null) {
    return <WorkspaceDocumentSkeleton />;
  }

  return (
    <DocumentRoomProvider documentId={documentId}>
      <WorkspaceBlockEditor
        key={documentId}
        projectId={projectId}
        documentId={documentId}
        initialContent={content}
      />
    </DocumentRoomProvider>
  );
}

export { WorkspaceDocumentClient };
