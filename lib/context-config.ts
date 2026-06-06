export const CONTEXT_FILE_KEYS = [
  "projectOverview",
  "architectureContext",
  "uiContext",
  "codeStandards",
  "aiWorkflowRules",
] as const;

export type ContextFileKey = (typeof CONTEXT_FILE_KEYS)[number];

export interface ContextFileDefinition {
  key: ContextFileKey;
  path: string;
  defaultDirective: string;
}

export const CONTEXT_FILE_DEFINITIONS: ContextFileDefinition[] = [
  {
    key: "projectOverview",
    path: "context/project-overview.md",
    defaultDirective:
      "Product definition, goals, features, and scope.",
  },
  {
    key: "architectureContext",
    path: "context/architecture-context.md",
    defaultDirective:
      "System structure, boundaries, storage model, and invariants.",
  },
  {
    key: "uiContext",
    path: "context/ui-context.md",
    defaultDirective:
      "Theme, colors, typography, canvas design, and component conventions.",
  },
  {
    key: "codeStandards",
    path: "context/code-standards.md",
    defaultDirective: "Implementation rules and conventions.",
  },
  {
    key: "aiWorkflowRules",
    path: "context/ai-workflow-rules.md",
    defaultDirective:
      "Development workflow, scoping rules, and delivery approach.",
  },
];

export type ContextPromptParams = Record<ContextFileKey, string>;

export interface GeneratedContextArtifacts {
  progressTracker: string;
  roadmap: string;
}

export interface ProjectContextConfig {
  files: ContextPromptParams;
  generated: GeneratedContextArtifacts;
}

export const EMPTY_PROGRESS_TRACKER = `# Progress Tracker

## Current Phase

## Current Goal

## Completed

## In Progress

## Next Up

## Open Questions

## Architecture Design

## Session Notes
`;

export function createDefaultContextPromptParams(): ContextPromptParams {
  return CONTEXT_FILE_DEFINITIONS.reduce((accumulator, definition) => {
    accumulator[definition.key] = definition.defaultDirective;
    return accumulator;
  }, {} as ContextPromptParams);
}

export interface RoadmapEntry {
  id: string;
  description: string;
}

const FEATURE_ID_PATTERN = /\b(\d{2}-[a-z0-9-]+)\b/gi;

const ROADMAP_LINE_PATTERNS = [
  /^[-*]\s+\*\*(\d{2}-[\w-]+)\*\*:\s*(.+)$/i,
  /^[-*]\s+(\d{2}-[\w-]+):\s*(.+)$/i,
  /^\*\*(\d{2}-[\w-]+)\*\*:\s*(.+)$/i,
  /^(\d{2}-[\w-]+):\s*(.+)$/i,
];

function normalizeFeatureId(rawId: string): string {
  return rawId.toLowerCase();
}

function cleanDescription(rawDescription: string): string {
  const trimmed = rawDescription.trim().replace(/\.$/, "");

  if (!trimmed) {
    return "Implementation scope pending definition.";
  }

  const sentence =
    trimmed.charAt(0).toUpperCase() + trimmed.slice(1);

  return sentence.endsWith(".") ? sentence : `${sentence}.`;
}

function descriptionFromLine(line: string, featureId: string): string {
  const withoutId = line
    .replace(new RegExp(`\\*\\*?${featureId}\\*\\*?`, "gi"), "")
    .replace(new RegExp(featureId, "gi"), "")
    .replace(/^[-*]\s+/, "")
    .replace(/^#+\s+/, "")
    .replace(/[:—-]\s*$/, "")
    .trim();

  if (!withoutId) {
    return "Implementation scope pending definition.";
  }

  return cleanDescription(withoutId);
}

export function parseRoadmapEntries(sourceText: string): RoadmapEntry[] {
  const entries = new Map<string, RoadmapEntry>();
  const lines = sourceText.split(/\r?\n/);

  for (const line of lines) {
    const trimmedLine = line.trim();

    if (!trimmedLine) {
      continue;
    }

    for (const pattern of ROADMAP_LINE_PATTERNS) {
      const match = trimmedLine.match(pattern);

      if (match) {
        const id = normalizeFeatureId(match[1]);
        entries.set(id, {
          id,
          description: cleanDescription(match[2]),
        });
        break;
      }
    }
  }

  for (let index = 0; index < lines.length; index += 1) {
    const trimmedLine = lines[index]?.trim() ?? "";

    if (!trimmedLine) {
      continue;
    }

    const inlineMatches = [...trimmedLine.matchAll(FEATURE_ID_PATTERN)];

    for (const match of inlineMatches) {
      const id = normalizeFeatureId(match[1]);

      if (entries.has(id)) {
        continue;
      }

      const sameLineDescription = descriptionFromLine(trimmedLine, match[1]);
      const nextLine = lines[index + 1]?.trim() ?? "";
      const description =
        sameLineDescription !== "Implementation scope pending definition."
          ? sameLineDescription
          : nextLine && !nextLine.match(FEATURE_ID_PATTERN)
            ? cleanDescription(nextLine)
            : sameLineDescription;

      entries.set(id, { id, description });
    }
  }

  return [...entries.values()].sort((left, right) =>
    left.id.localeCompare(right.id)
  );
}

export function generateRoadmapMarkdown(files: ContextPromptParams): string {
  const combinedSource = CONTEXT_FILE_KEYS.map((key) => files[key]).join("\n\n");
  const entries = parseRoadmapEntries(combinedSource);

  if (entries.length === 0) {
    return `# Project Roadmap

- **00-define-scope**: Add \`NN-feature-name\` entries across your context configuration to populate this roadmap.
`;
  }

  const items = entries
    .map((entry) => `- **${entry.id}**: ${entry.description}`)
    .join("\n");

  return `# Project Roadmap

${items}
`;
}

export function buildProjectContextConfig(
  files: ContextPromptParams
): ProjectContextConfig {
  return {
    files,
    generated: {
      progressTracker: EMPTY_PROGRESS_TRACKER,
      roadmap: generateRoadmapMarkdown(files),
    },
  };
}

export function isContextFileKey(value: string): value is ContextFileKey {
  return CONTEXT_FILE_KEYS.includes(value as ContextFileKey);
}

export function parseContextPromptParams(
  value: unknown
): ContextPromptParams | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const parsed = createDefaultContextPromptParams();
  let hasValues = false;

  for (const key of CONTEXT_FILE_KEYS) {
    const fieldValue = record[key];

    if (typeof fieldValue === "string") {
      parsed[key] = fieldValue;
      hasValues = true;
    }
  }

  return hasValues ? parsed : null;
}

export function parseGeneratedContextArtifacts(
  value: unknown
): GeneratedContextArtifacts | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;

  if (
    typeof record.progressTracker !== "string" ||
    typeof record.roadmap !== "string"
  ) {
    return null;
  }

  return {
    progressTracker: record.progressTracker,
    roadmap: record.roadmap,
  };
}
