import "server-only";

import { GoogleGenAI } from "@google/genai";

import type { ContextPromptParams } from "@/lib/context-config";
import type { ContextGenerationResult } from "@/lib/context-generation-types";
import type { CanvasSnapshot } from "@/lib/serialize-canvas";
import { serializeCanvasToMarkdown } from "@/lib/serialize-canvas";
import type { DocumentSnapshot } from "@/lib/serialize-documents";
import { serializeDocumentsToMarkdown } from "@/lib/serialize-documents";
import {
  buildNeutralUiContextBoilerplate,
  buildStaticAiWorkflowRules,
  buildStaticCodeStandards,
  buildStaticProgressTracker,
} from "@/lib/static-context-templates";
import { validateGenerationInput } from "@/lib/validate-generation-input";

export type { ContextGenerationResult } from "@/lib/context-generation-types";

interface DynamicContextBlocks {
  projectOverview: string;
  roadmap: string;
  uiContext: string;
}

export interface ContextGenerationInput {
  projectName: string;
  canvasSnapshots: CanvasSnapshot[];
  documentSnapshots: DocumentSnapshot[];
  promptParams: ContextPromptParams;
}

const DELIMITERS = {
  projectOverview: {
    start: "---START_PROJECT_OVERVIEW---",
    end: "---END_PROJECT_OVERVIEW---",
  },
  roadmap: {
    start: "---START_ROADMAP---",
    end: "---END_ROADMAP---",
  },
  uiContext: {
    start: "---START_UI_CONTEXT---",
    end: "---END_UI_CONTEXT---",
  },
} as const;

function extractDelimitedBlock(
  response: string,
  start: string,
  end: string
): string {
  const startIndex = response.indexOf(start);

  if (startIndex === -1) {
    return "";
  }

  const contentStart = startIndex + start.length;
  const endIndex = response.indexOf(end, contentStart);

  if (endIndex === -1) {
    return response.slice(contentStart).trim();
  }

  return response.slice(contentStart, endIndex).trim();
}

export function parseDelimitedGeminiResponse(
  response: string
): DynamicContextBlocks {
  return {
    projectOverview: extractDelimitedBlock(
      response,
      DELIMITERS.projectOverview.start,
      DELIMITERS.projectOverview.end
    ),
    roadmap: extractDelimitedBlock(
      response,
      DELIMITERS.roadmap.start,
      DELIMITERS.roadmap.end
    ),
    uiContext: extractDelimitedBlock(
      response,
      DELIMITERS.uiContext.start,
      DELIMITERS.uiContext.end
    ),
  };
}

function buildGeminiPrompt(
  projectName: string,
  canvasMarkdown: string,
  documentsMarkdown: string,
  promptParams: ContextPromptParams,
  uiBoilerplate: string
): string {
  return `You are a technical product architect compiling AI context files for the user's software project.

## Project Identity

- Project name: ${projectName}
- The canvas nodes and workspace documents below are the authoritative sources of what this product is.

## Critical Rules

1. Describe ONLY the product defined by the canvas nodes, workspace documents, and workspace directives below.
2. Do NOT describe Traceboard, PRD-to-Code, or any context-generation platform.
3. Do NOT invent features that are not represented in the canvas nodes, documents, or directives.
4. Use canvas node labels, connection flows, branch conditions, and document text as primary product evidence.
5. Name the product "${projectName}" unless the workspace content clearly specifies a different product name.

Analyze the canvas node hierarchy, workspace documents, and directive overrides below. Return EXACTLY three markdown documents wrapped in the delimiter blocks shown. Do not include any text outside the delimiter blocks.

## Canvas Nodes

${canvasMarkdown}

## Workspace Documents

${documentsMarkdown}

## Workspace Directive Overrides

### project-overview directive
${promptParams.projectOverview}

### architecture-context directive
${promptParams.architectureContext}

### ui-context directive
${promptParams.uiContext}

### code-standards directive
${promptParams.codeStandards}

### ai-workflow-rules directive
${promptParams.aiWorkflowRules}

## UI Context Boilerplate (remodel this — inject layout theme, typography, and canvas conventions from the ui-context directive and workspace content only)

${uiBoilerplate}

## Required Output Format

Return all three files in a single response using these exact delimiters:

${DELIMITERS.projectOverview.start}
[Full markdown for context/project-overview.md — product definition, goals, features, feature matrices, and explicit scope boundaries synthesized strictly from the canvas nodes and workspace documents for "${projectName}"]
${DELIMITERS.projectOverview.end}

${DELIMITERS.roadmap.start}
[Full markdown for context/roadmap.md — chronological step-by-step developer implementation checklist sequenced from the workspace-defined feature scope]
${DELIMITERS.roadmap.end}

${DELIMITERS.uiContext.start}
[Remodeled ui-context.md — start from the boilerplate structure and inject custom layout theme colors, typography choices, and canvas conventions derived from the ui-context directive and workspace content]
${DELIMITERS.uiContext.end}`;
}

function validateDynamicBlocks(blocks: DynamicContextBlocks): void {
  const missing = (Object.keys(blocks) as (keyof DynamicContextBlocks)[]).filter(
    (key) => !blocks[key].trim()
  );

  if (missing.length > 0) {
    throw new Error(
      `Gemini response missing required sections: ${missing.join(", ")}`
    );
  }
}

export function buildStaticContextFiles(
  promptParams: ContextPromptParams
): Pick<
  ContextGenerationResult["files"],
  "codeStandards" | "aiWorkflowRules" | "progressTracker"
> {
  return {
    codeStandards: buildStaticCodeStandards(promptParams.codeStandards),
    aiWorkflowRules: buildStaticAiWorkflowRules(promptParams.aiWorkflowRules),
    progressTracker: buildStaticProgressTracker(),
  };
}

export async function generateDynamicContext(
  input: ContextGenerationInput
): Promise<DynamicContextBlocks> {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured.");
  }

  validateGenerationInput(input.canvasSnapshots, input.documentSnapshots);

  const ai = new GoogleGenAI({ apiKey });
  const canvasMarkdown = serializeCanvasToMarkdown(input.canvasSnapshots);
  const documentsMarkdown = serializeDocumentsToMarkdown(
    input.documentSnapshots
  );
  const uiBoilerplate = buildNeutralUiContextBoilerplate();
  const prompt = buildGeminiPrompt(
    input.projectName,
    canvasMarkdown,
    documentsMarkdown,
    input.promptParams,
    uiBoilerplate
  );

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
  });

  const text = response.text?.trim();

  if (!text) {
    throw new Error("Gemini returned an empty response.");
  }

  const blocks = parseDelimitedGeminiResponse(text);
  validateDynamicBlocks(blocks);

  return blocks;
}

export async function compileContextFiles(
  input: ContextGenerationInput
): Promise<ContextGenerationResult> {
  const [dynamic, staticFiles] = await Promise.all([
    generateDynamicContext(input),
    Promise.resolve(buildStaticContextFiles(input.promptParams)),
  ]);

  return {
    files: {
      projectOverview: dynamic.projectOverview,
      roadmap: dynamic.roadmap,
      uiContext: dynamic.uiContext,
      codeStandards: staticFiles.codeStandards,
      aiWorkflowRules: staticFiles.aiWorkflowRules,
      progressTracker: staticFiles.progressTracker,
    },
  };
}
