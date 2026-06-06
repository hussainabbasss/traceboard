"use server";

import { getActiveDocumentContent } from "@/lib/workspace";

export async function fetchDocumentContent(
  projectId: string,
  documentId: string
) {
  const document = await getActiveDocumentContent(projectId, documentId);

  if (!document || document.type !== "DOCUMENT") {
    return null;
  }

  return {
    id: document.id,
    content: document.content,
  };
}
