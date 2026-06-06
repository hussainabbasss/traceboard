import { auth } from "@clerk/nextjs/server";

import { db } from "@/lib/db";
import { getProjectForCurrentUser } from "@/lib/projects";
import type { DocumentType } from "@prisma/client";

export interface WorkspaceTab {
  id: string;
  title: string;
  type: DocumentType;
}

export interface WorkspaceSession {
  openTabIds: string[];
  activeTabId: string | null;
  tabs: WorkspaceTab[];
  activeTab: WorkspaceTab | null;
}

export async function getWorkspaceSession(
  projectId: string
): Promise<WorkspaceSession | null> {
  const project = await getProjectForCurrentUser(projectId);

  if (!project) {
    return null;
  }

  const { userId } = await auth();

  if (!userId) {
    return null;
  }

  const state = await db.workspaceState.findUnique({
    where: {
      userId_projectId: { userId, projectId },
    },
    select: {
      openTabIds: true,
      activeTabId: true,
    },
  });

  const openTabIds = state?.openTabIds ?? [];
  const activeTabId = state?.activeTabId ?? null;

  if (openTabIds.length === 0) {
    return {
      openTabIds,
      activeTabId,
      tabs: [],
      activeTab: null,
    };
  }

  const documents = await db.document.findMany({
    where: {
      id: { in: openTabIds },
      projectId,
    },
    select: {
      id: true,
      title: true,
      type: true,
    },
  });

  const documentById = new Map(documents.map((doc) => [doc.id, doc]));

  const tabs: WorkspaceTab[] = openTabIds
    .map((id) => documentById.get(id))
    .filter((doc): doc is WorkspaceTab => doc !== undefined);

  const activeTab = activeTabId
    ? (tabs.find((tab) => tab.id === activeTabId) ?? null)
    : null;

  return {
    openTabIds,
    activeTabId,
    tabs,
    activeTab,
  };
}

export async function getActiveDocumentContent(
  projectId: string,
  documentId: string
): Promise<{ id: string; title: string; content: string; type: DocumentType } | null> {
  const project = await getProjectForCurrentUser(projectId);

  if (!project) {
    return null;
  }

  return db.document.findFirst({
    where: {
      id: documentId,
      projectId,
    },
    select: {
      id: true,
      title: true,
      content: true,
      type: true,
    },
  });
}