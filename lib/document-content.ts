import type { PartialBlock } from "@blocknote/core";

export function parseDocumentBlocks(
  content: string
): PartialBlock[] | undefined {
  if (!content.trim()) {
    return undefined;
  }

  try {
    const parsed: unknown = JSON.parse(content);

    if (Array.isArray(parsed)) {
      return parsed as PartialBlock[];
    }
  } catch {
    return [
      {
        type: "paragraph",
        content: content,
      },
    ];
  }

  return undefined;
}

export function serializeDocumentBlocks(blocks: PartialBlock[]): string {
  return JSON.stringify(blocks);
}
