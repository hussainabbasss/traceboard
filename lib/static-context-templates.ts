import "server-only";

import { EMPTY_PROGRESS_TRACKER } from "@/lib/context-config";

function buildDirectiveFile(title: string, directive: string, fallback: string): string {
  const trimmed = directive.trim();

  return `# ${title}\n\n${trimmed || fallback}\n`;
}

export function buildStaticAiWorkflowRules(userDirective: string): string {
  return buildDirectiveFile(
    "Development Workflow",
    userDirective,
    "Define development workflow, scoping rules, and delivery approach for this project."
  );
}

export function buildStaticCodeStandards(userDirective: string): string {
  return buildDirectiveFile(
    "Code Standards",
    userDirective,
    "Define implementation rules and conventions for this project."
  );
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
