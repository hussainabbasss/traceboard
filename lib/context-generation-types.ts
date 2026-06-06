export const GENERATED_CONTEXT_FILE_KEYS = [
  "projectOverview",
  "roadmap",
  "uiContext",
  "codeStandards",
  "aiWorkflowRules",
  "progressTracker",
] as const;

export type GeneratedContextFileKey =
  (typeof GENERATED_CONTEXT_FILE_KEYS)[number];

export interface GeneratedContextFile {
  key: GeneratedContextFileKey;
  path: string;
  label: string;
}

export const GENERATED_CONTEXT_FILES: GeneratedContextFile[] = [
  {
    key: "projectOverview",
    path: "context/project-overview.md",
    label: "Project Overview",
  },
  {
    key: "roadmap",
    path: "context/roadmap.md",
    label: "Roadmap",
  },
  {
    key: "uiContext",
    path: "context/ui-context.md",
    label: "UI Context",
  },
  {
    key: "codeStandards",
    path: "context/code-standards.md",
    label: "Code Standards",
  },
  {
    key: "aiWorkflowRules",
    path: "context/ai-workflow-rules.md",
    label: "AI Workflow Rules",
  },
  {
    key: "progressTracker",
    path: "context/progress-tracker.md",
    label: "Progress Tracker",
  },
];

export interface ContextGenerationResult {
  files: Record<GeneratedContextFileKey, string>;
}
