import { canvasSnapshotsHaveContent, type CanvasSnapshot } from "@/lib/serialize-canvas";
import {
  documentsHaveContent,
  type DocumentSnapshot,
} from "@/lib/serialize-documents";

export function validateGenerationInput(
  canvasSnapshots: CanvasSnapshot[],
  documentSnapshots: DocumentSnapshot[]
): void {
  const hasCanvas = canvasSnapshotsHaveContent(canvasSnapshots);
  const hasDocuments = documentsHaveContent(documentSnapshots);

  if (!hasCanvas && !hasDocuments) {
    throw new Error(
      "No workspace content found. Add nodes to a canvas tab or text to a document tab before generating context."
    );
  }
}
