import "server-only";

import { db } from "@/lib/db";
import type { DocumentSnapshot } from "@/lib/serialize-documents";

export async function fetchProjectDocumentSnapshots(
  projectId: string
): Promise<DocumentSnapshot[]> {
  const documents = await db.document.findMany({
    where: { projectId, type: "DOCUMENT" },
    select: { title: true, content: true },
    orderBy: { createdAt: "asc" },
  });

  return documents.map((document) => ({
    documentTitle: document.title,
    content: document.content,
  }));
}
