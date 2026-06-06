import type {
  StoredCanvasLink,
  StoredCanvasShape,
  StoredCanvasTextLabel,
} from "@/lib/canvas-types";

export interface CanvasSnapshot {
  canvasTitle: string;
  shapes: StoredCanvasShape[];
  links: StoredCanvasLink[];
  textLabels: StoredCanvasTextLabel[];
}

function shapeKindLabel(kind: StoredCanvasShape["kind"]): string {
  if (kind === "parallelogram") {
    return "Process";
  }

  if (kind === "diamond") {
    return "Decision";
  }

  return "Entity";
}

function formatShape(shape: StoredCanvasShape): string {
  const lines = [
    `### ${shapeKindLabel(shape.kind)}: ${shape.text.trim() || shape.id}`,
    `- Position: (${Math.round(shape.x)}, ${Math.round(shape.y)})`,
    `- Size: ${Math.round(shape.width)}×${Math.round(shape.height)}`,
  ];

  if (shape.leftConditionText.trim()) {
    lines.push(`- Left branch: ${shape.leftConditionText.trim()}`);
  }

  if (shape.rightConditionText.trim()) {
    lines.push(`- Right branch: ${shape.rightConditionText.trim()}`);
  }

  return lines.join("\n");
}

function formatLink(
  link: StoredCanvasLink,
  shapesById: Map<string, StoredCanvasShape>
): string {
  const fromShape = shapesById.get(link.fromShapeId);
  const toShape = shapesById.get(link.toShapeId);
  const fromLabel = fromShape?.text.trim() || link.fromShapeId;
  const toLabel = toShape?.text.trim() || link.toShapeId;

  return `- **${fromLabel}** (${link.fromAnchor}) → **${toLabel}** (${link.toAnchor})`;
}

export function canvasSnapshotsHaveContent(canvases: CanvasSnapshot[]): boolean {
  return canvases.some(
    (canvas) =>
      canvas.shapes.length > 0 ||
      canvas.links.length > 0 ||
      canvas.textLabels.some((label) => label.text.trim().length > 0)
  );
}

export function serializeCanvasToMarkdown(canvases: CanvasSnapshot[]): string {
  if (canvases.length === 0) {
    return "# Canvas Nodes\n\n";
  }

  const sections = canvases.map((canvas) => {
    const shapesById = new Map(canvas.shapes.map((shape) => [shape.id, shape]));
    const shapeBlocks = canvas.shapes.map(formatShape).join("\n\n");
    const linkLines = canvas.links
      .map((link) => formatLink(link, shapesById))
      .join("\n");
    const labelLines = canvas.textLabels
      .map(
        (label) =>
          `- Label at (${Math.round(label.x)}, ${Math.round(label.y)}): ${label.text.trim() || "(empty)"}`
      )
      .join("\n");

    return [
      `## Canvas: ${canvas.canvasTitle}`,
      "",
      "### Nodes",
      shapeBlocks || "_No shapes on this canvas._",
      "",
      "### Connections",
      linkLines || "_No connections on this canvas._",
      "",
      "### Text Labels",
      labelLines || "_No floating text labels._",
    ].join("\n");
  });

  return `# Canvas Nodes\n\n${sections.join("\n\n")}\n`;
}
