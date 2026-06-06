"use client";

import dynamic from "next/dynamic";

import { WorkspaceDocumentSkeleton } from "@/app/workspace/[projectId]/_components/workspace-document-skeleton";

const WorkspaceBlockEditor = dynamic(
  () =>
    import("@/app/workspace/[projectId]/_components/workspace-block-editor").then(
      (module) => module.WorkspaceBlockEditor
    ),
  {
    ssr: false,
    loading: () => <WorkspaceDocumentSkeleton />,
  }
);

export { WorkspaceBlockEditor };
