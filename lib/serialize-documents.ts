import type { PartialBlock } from "@blocknote/core";

import { parseDocumentBlocks } from "@/lib/document-content";

export interface DocumentSnapshot {
  documentTitle: string;
  content: string;
}

interface InlineTextNode {
  type?: string;
  text?: string;
}

function inlineContentToText(content: unknown): string {
  if (!content) {
    return "";
  }

  if (typeof content === "string") {
    return content;
  }

  if (!Array.isArray(content)) {
    return "";
  }

  return content
    .map((item) => {
      if (typeof item === "string") {
        return item;
      }

      if (item && typeof item === "object" && "text" in item) {
        return String((item as InlineTextNode).text ?? "");
      }

      return "";
    })
    .join("");
}

function headingPrefix(level: number): string {
  return "#".repeat(Math.min(Math.max(level, 1), 6));
}

function serializeBlock(block: PartialBlock, depth = 0): string {
  const type = block.type ?? "paragraph";
  const text = inlineContentToText(block.content).trim();
  const indent = "  ".repeat(depth);
  const props = block.props as { level?: number } | undefined;

  let line = "";

  switch (type) {
    case "heading":
      line = text ? `${headingPrefix(props?.level ?? 1)} ${text}` : "";
      break;
    case "bulletListItem":
      line = text ? `${indent}- ${text}` : "";
      break;
    case "numberedListItem":
      line = text ? `${indent}1. ${text}` : "";
      break;
    case "checkListItem":
      line = text ? `${indent}- [ ] ${text}` : "";
      break;
    case "codeBlock":
      line = text ? `\`\`\`\n${text}\n\`\`\`` : "";
      break;
    case "paragraph":
      line = text;
      break;
    default:
      line = text ? `${indent}${text}` : "";
      break;
  }

  const childLines = (block.children ?? [])
    .map((child) => serializeBlock(child, depth + 1))
    .filter(Boolean);

  if (!line && childLines.length === 0) {
    return "";
  }

  if (childLines.length === 0) {
    return line;
  }

  return [line, ...childLines].filter(Boolean).join("\n");
}

export function serializeDocumentBlocksToMarkdown(
  blocks: PartialBlock[]
): string {
  return blocks
    .map((block) => serializeBlock(block))
    .filter(Boolean)
    .join("\n\n");
}

export function serializeDocumentSnapshot(snapshot: DocumentSnapshot): string {
  const blocks = parseDocumentBlocks(snapshot.content);

  if (blocks?.length) {
    const markdown = serializeDocumentBlocksToMarkdown(blocks);

    if (markdown.trim()) {
      return markdown;
    }
  }

  const trimmed = snapshot.content.trim();

  if (!trimmed) {
    return "";
  }

  return trimmed;
}

export function documentsHaveContent(documents: DocumentSnapshot[]): boolean {
  return documents.some(
    (document) => serializeDocumentSnapshot(document).trim().length > 0
  );
}

export function serializeDocumentsToMarkdown(documents: DocumentSnapshot[]): string {
  if (documents.length === 0) {
    return "# Workspace Documents\n\n";
  }

  const sections = documents.map((document) => {
    const body = serializeDocumentSnapshot(document);

    return [
      `## Document: ${document.documentTitle}`,
      "",
      body || "_No text content in this document._",
    ].join("\n");
  });

  return `# Workspace Documents\n\n${sections.join("\n\n")}\n`;
}
