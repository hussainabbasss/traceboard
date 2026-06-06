"use server";

import { auth } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";

import {
  buildProjectContextConfig,
  createDefaultContextPromptParams,
  isContextFileKey,
  parseContextPromptParams,
  parseGeneratedContextArtifacts,
  type ContextFileKey,
  type ContextPromptParams,
  type ProjectContextConfig,
} from "@/lib/context-config";
import { db } from "@/lib/db";
import { getProjectForCurrentUser } from "@/lib/projects";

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

function toProjectContextConfig(
  promptParams: unknown,
  styleProperties: unknown
): ProjectContextConfig {
  const files =
    parseContextPromptParams(promptParams) ?? createDefaultContextPromptParams();
  const generated = parseGeneratedContextArtifacts(styleProperties);

  if (generated) {
    return { files, generated };
  }

  return buildProjectContextConfig(files);
}

export async function getProjectContextConfig(
  projectId: string
): Promise<ProjectContextConfig> {
  const { userId } = await auth();

  if (!userId) {
    throw new UnauthorizedError();
  }

  const project = await getProjectForCurrentUser(projectId);

  if (!project) {
    throw new ForbiddenError();
  }

  const rule = await db.transformationRule.findFirst({
    where: { projectId },
    orderBy: { updatedAt: "desc" },
    select: {
      promptParams: true,
      styleProperties: true,
    },
  });

  if (!rule) {
    return buildProjectContextConfig(createDefaultContextPromptParams());
  }

  return toProjectContextConfig(rule.promptParams, rule.styleProperties);
}

export async function saveProjectContextConfig(
  projectId: string,
  files: ContextPromptParams
): Promise<ProjectContextConfig> {
  const { userId } = await auth();

  if (!userId) {
    throw new UnauthorizedError();
  }

  const project = await getProjectForCurrentUser(projectId);

  if (!project) {
    throw new ForbiddenError();
  }

  const sanitizedFiles = createDefaultContextPromptParams();

  for (const [key, value] of Object.entries(files)) {
    if (isContextFileKey(key) && typeof value === "string") {
      sanitizedFiles[key as ContextFileKey] = value;
    }
  }

  const config = buildProjectContextConfig(sanitizedFiles);

  const existingRule = await db.transformationRule.findFirst({
    where: { projectId },
    orderBy: { updatedAt: "desc" },
    select: { id: true },
  });

  if (existingRule) {
    await db.transformationRule.update({
      where: { id: existingRule.id },
      data: {
        promptParams: config.files as Prisma.InputJsonValue,
        styleProperties: config.generated as unknown as Prisma.InputJsonValue,
      },
    });
  } else {
    await db.transformationRule.create({
      data: {
        projectId,
        promptParams: config.files as Prisma.InputJsonValue,
        styleProperties: config.generated as unknown as Prisma.InputJsonValue,
      },
    });
  }

  revalidatePath(`/workspace/${projectId}`);

  return config;
}

export async function initializeProjectContextConfig(projectId: string) {
  const config = buildProjectContextConfig(createDefaultContextPromptParams());

  await db.transformationRule.create({
    data: {
      projectId,
      promptParams: config.files as Prisma.InputJsonValue,
      styleProperties: config.generated as unknown as Prisma.InputJsonValue,
    },
  });

  return config;
}
