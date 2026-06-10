import "server-only";

import type { ContextGenerationResult } from "@/lib/context-generation-types";
import { db } from "@/lib/db";

export async function upsertContextGenerationSnapshot(
  projectId: string,
  createdByUserId: string,
  files: ContextGenerationResult["files"]
) {
  return db.contextGenerationSnapshot.upsert({
    where: { projectId },
    create: {
      projectId,
      createdByUserId,
      projectOverview: files.projectOverview,
      roadmap: files.roadmap,
      uiContext: files.uiContext,
      codeStandards: files.codeStandards,
      aiWorkflowRules: files.aiWorkflowRules,
      progressTracker: files.progressTracker,
    },
    update: {
      createdByUserId,
      projectOverview: files.projectOverview,
      roadmap: files.roadmap,
      uiContext: files.uiContext,
      codeStandards: files.codeStandards,
      aiWorkflowRules: files.aiWorkflowRules,
      progressTracker: files.progressTracker,
    },
  });
}

export async function getContextGenerationSnapshot(projectId: string) {
  return db.contextGenerationSnapshot.findUnique({
    where: { projectId },
  });
}
