import "server-only";

import {
  buildProjectContextConfig,
  createDefaultContextPromptParams,
  parseContextPromptParams,
  parseGeneratedContextArtifacts,
  type ProjectContextConfig,
} from "@/lib/context-config";
import { db } from "@/lib/db";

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

export async function loadProjectContextConfig(
  projectId: string
): Promise<ProjectContextConfig> {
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
