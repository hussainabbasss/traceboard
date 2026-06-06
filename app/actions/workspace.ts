"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

import { db } from "@/lib/db";
import { getProjectForCurrentUser } from "@/lib/projects";
import type { DocumentType } from "@prisma/client";

class UnauthorizedError extends Error {
  readonly status = 401;

  constructor(message = "Unauthorized") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

class ForbiddenError extends Error {
  readonly status = 403;

  constructor(message = "Forbidden") {
    super(message);
    this.name = "ForbiddenError";
  }
}

async function assertProjectAccess(projectId: string) {
  const { userId } = await auth();

  if (!userId) {
    throw new UnauthorizedError();
  }

  const project = await getProjectForCurrentUser(projectId);

  if (!project) {
    throw new ForbiddenError();
  }

  return userId;
}

function revalidateWorkspace(projectId: string) {
  revalidatePath(`/workspace/${projectId}`);
}

export async function createWorkspaceAsset(
  projectId: string,
  type: "DOCUMENT" | "CANVAS"
) {
  const userId = await assertProjectAccess(projectId);

  const title =
    type === "DOCUMENT" ? "Untitled Document" : "Untitled Canvas";

  const document = await db.document.create({
    data: {
      projectId,
      title,
      type: type as DocumentType,
    },
    select: { id: true },
  });

  const existing = await db.workspaceState.findUnique({
    where: {
      userId_projectId: { userId, projectId },
    },
    select: { openTabIds: true },
  });

  const openTabIds = [...(existing?.openTabIds ?? []), document.id];

  await db.workspaceState.upsert({
    where: {
      userId_projectId: { userId, projectId },
    },
    create: {
      userId,
      projectId,
      openTabIds,
      activeTabId: document.id,
    },
    update: {
      openTabIds,
      activeTabId: document.id,
    },
  });

  revalidateWorkspace(projectId);

  return { id: document.id, title, type };
}

export async function closeTab(projectId: string, assetId: string) {
  const userId = await assertProjectAccess(projectId);

  const state = await db.workspaceState.findUnique({
    where: {
      userId_projectId: { userId, projectId },
    },
    select: {
      openTabIds: true,
      activeTabId: true,
    },
  });

  if (!state) {
    return;
  }

  const closedIndex = state.openTabIds.indexOf(assetId);

  if (closedIndex === -1) {
    return;
  }

  const openTabIds = state.openTabIds.filter((id) => id !== assetId);

  let activeTabId = state.activeTabId;

  if (state.activeTabId === assetId) {
    if (openTabIds.length === 0) {
      activeTabId = null;
    } else if (closedIndex < openTabIds.length) {
      activeTabId = openTabIds[closedIndex];
    } else {
      activeTabId = openTabIds[openTabIds.length - 1];
    }
  }

  await db.workspaceState.update({
    where: {
      userId_projectId: { userId, projectId },
    },
    data: {
      openTabIds,
      activeTabId,
    },
  });

  revalidateWorkspace(projectId);
}

export async function setActiveTab(projectId: string, assetId: string) {
  const userId = await assertProjectAccess(projectId);

  const state = await db.workspaceState.findUnique({
    where: {
      userId_projectId: { userId, projectId },
    },
    select: { openTabIds: true },
  });

  if (!state?.openTabIds.includes(assetId)) {
    throw new ForbiddenError("Tab is not open");
  }

  await db.workspaceState.upsert({
    where: {
      userId_projectId: { userId, projectId },
    },
    create: {
      userId,
      projectId,
      openTabIds: [assetId],
      activeTabId: assetId,
    },
    update: {
      activeTabId: assetId,
    },
  });

  revalidateWorkspace(projectId);
}

export async function updateAssetTitle(
  projectId: string,
  assetId: string,
  newTitle: string
) {
  await assertProjectAccess(projectId);

  const trimmedTitle = newTitle.trim();

  if (!trimmedTitle) {
    throw new Error("Title is required");
  }

  await db.document.updateMany({
    where: {
      id: assetId,
      projectId,
    },
    data: { title: trimmedTitle },
  });

  revalidateWorkspace(projectId);

  return { title: trimmedTitle };
}

export async function updateDocumentContent(
  projectId: string,
  documentId: string,
  content: string
) {
  await assertProjectAccess(projectId);

  const document = await db.document.findFirst({
    where: {
      id: documentId,
      projectId,
      type: "DOCUMENT",
    },
    select: { id: true },
  });

  if (!document) {
    throw new ForbiddenError("Document not found");
  }

  await db.document.update({
    where: { id: documentId },
    data: { content },
  });
}
