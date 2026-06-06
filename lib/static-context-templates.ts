import "server-only";

import { readFileSync } from "node:fs";
import { join } from "node:path";

import { EMPTY_PROGRESS_TRACKER } from "@/lib/context-config";

const CONTEXT_DIR = join(process.cwd(), "context");

function readContextFile(filename: string): string {
  return readFileSync(join(CONTEXT_DIR, filename), "utf-8");
}

const AI_WORKFLOW_RULES_BASE = readContextFile("ai-workflow-rules.md");
const CODE_STANDARDS_BASE = readContextFile("code-standards.md");

function appendUserDirective(base: string, directive: string): string {
  const trimmed = directive.trim();

  if (!trimmed) {
    return base;
  }

  return `${base.trimEnd()}\n\n## Project-Specific Rules\n\n${trimmed}\n`;
}

export function buildStaticAiWorkflowRules(userDirective: string): string {
  return appendUserDirective(AI_WORKFLOW_RULES_BASE, userDirective);
}

export function buildStaticCodeStandards(userDirective: string): string {
  return appendUserDirective(CODE_STANDARDS_BASE, userDirective);
}

export function buildStaticProgressTracker(): string {
  return EMPTY_PROGRESS_TRACKER;
}

export function buildNeutralUiContextBoilerplate(): string {
  return `# UI Context

## Theme

Describe the color palette, surface layers, and contrast rules for this product.

## Typography

Describe font families, scale, and weight hierarchy.

## Border Radius

Describe radius conventions by component depth (inline elements, cards, modals).

## Component Library & Icons

Describe the UI primitive library and icon set.

## Layout Structure & Interaction

Describe navigation, headers, workspace containers, and canvas conventions.
`;
}
