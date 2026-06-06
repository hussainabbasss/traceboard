import "server-only";

import { Liveblocks } from "@liveblocks/node";

import { db } from "@/lib/db";
import type { CanvasSnapshot } from "@/lib/serialize-canvas";
import type {
  StoredCanvasLink,
  StoredCanvasShape,
  StoredCanvasTextLabel,
} from "@/lib/canvas-types";

interface CanvasStorageJson {
  shapes?: Record<string, StoredCanvasShape>;
  links?: Record<string, StoredCanvasLink>;
  textLabels?: Record<string, StoredCanvasTextLabel>;
}

function liveblocksClient(): Liveblocks {
  const secret = process.env.LIVEBLOCKS_SECRET_KEY;

  if (!secret) {
    throw new Error("LIVEBLOCKS_SECRET_KEY is not configured.");
  }

  return new Liveblocks({ secret });
}

function extractCanvasSnapshot(
  canvasTitle: string,
  storage: CanvasStorageJson
): CanvasSnapshot {
  const shapes = Object.values(storage.shapes ?? {});
  const links = Object.values(storage.links ?? {});
  const textLabels = Object.values(storage.textLabels ?? {});

  return { canvasTitle, shapes, links, textLabels };
}

export async function fetchProjectCanvasSnapshots(
  projectId: string
): Promise<CanvasSnapshot[]> {
  const canvasDocuments = await db.document.findMany({
    where: { projectId, type: "CANVAS" },
    select: { id: true, title: true },
    orderBy: { createdAt: "asc" },
  });

  if (canvasDocuments.length === 0) {
    return [];
  }

  const liveblocks = liveblocksClient();
  const snapshots: CanvasSnapshot[] = [];

  for (const document of canvasDocuments) {
    try {
      const storage = (await liveblocks.getStorageDocument(
        document.id,
        "json"
      )) as CanvasStorageJson;

      snapshots.push(extractCanvasSnapshot(document.title, storage));
    } catch {
      snapshots.push({
        canvasTitle: document.title,
        shapes: [],
        links: [],
        textLabels: [],
      });
    }
  }

  return snapshots;
}
