"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { CanvasAnchorLayer } from "@/app/workspace/[projectId]/_components/canvas/canvas-anchor-layer";
import { CanvasDiamondConditions } from "@/app/workspace/[projectId]/_components/canvas/canvas-diamond-conditions";
import { CanvasShapeTextEditor } from "@/app/workspace/[projectId]/_components/canvas/canvas-shape-text-editor";
import { CanvasTextLabelEditor } from "@/app/workspace/[projectId]/_components/canvas/canvas-text-label-editor";
import { CanvasToolbar } from "@/app/workspace/[projectId]/_components/canvas/canvas-toolbar";
import { CanvasZoomControls } from "@/app/workspace/[projectId]/_components/canvas/canvas-zoom-controls";
import { useCanvasMutations } from "@/app/workspace/[projectId]/_components/canvas/use-canvas-mutations";
import {
  findNearestAnchor,
  hitTestLinkEndpoint,
  pickAnchorAtPoint,
} from "@/lib/canvas-anchors";
import { buildOrthogonalPath, getShapeAnchorPoint } from "@/lib/canvas-routing";
import {
  diamondPoints,
  inferAnchorFromPoint,
  pointInConditionLabel,
} from "@/lib/canvas-shape-geometry";
import {
  getTextLabelBounds,
  pointInTextLabel,
} from "@/lib/canvas-text-label";
import {
  CANVAS_TEXT_FONT_DEFAULT,
  canvasTextColorCss,
} from "@/lib/canvas-text";
import {
  CANVAS_ZOOM_WHEEL_SENSITIVITY,
  clampCanvasZoom,
} from "@/lib/canvas-viewport";
import type {
  CanvasAnchor,
  CanvasPoint,
  CanvasSelectable,
  CanvasShapeKind,
  CanvasTool,
  StoredCanvasLink,
  StoredCanvasShape,
  StoredCanvasStroke,
  StoredCanvasTextLabel,
} from "@/lib/canvas-types";
import { MIN_SHAPE_SIZE } from "@/lib/canvas-types";
import { useMyPresence, useOthers, useStorage } from "@/lib/liveblocks";
import { cn } from "@/lib/utils";

const CANVAS_EXTENT = 16000;

interface DraftRect {
  kind: CanvasShapeKind;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface LinkDraft {
  fromShapeId: string;
  fromAnchor: CanvasAnchor;
  start: CanvasPoint;
}

interface LinkRewireDraft {
  linkId: string;
  end: "from" | "to";
}

interface ShapeDragState {
  shapeId: string;
  offsetX: number;
  offsetY: number;
}

interface TextLabelDragState {
  labelId: string;
  offsetX: number;
  offsetY: number;
}

function normalizeShape(shape: StoredCanvasShape): StoredCanvasShape {
  return {
    ...shape,
    textFontSize: shape.textFontSize ?? CANVAS_TEXT_FONT_DEFAULT,
    textColor: shape.textColor ?? "primary",
    leftConditionText: shape.leftConditionText ?? "",
    rightConditionText: shape.rightConditionText ?? "",
  };
}

function normalizeTextLabel(label: StoredCanvasTextLabel): StoredCanvasTextLabel {
  return {
    ...label,
    textFontSize: label.textFontSize ?? CANVAS_TEXT_FONT_DEFAULT,
    textColor: label.textColor ?? "primary",
  };
}

function isShapeDrawTool(tool: CanvasTool): tool is CanvasShapeKind {
  return tool === "square" || tool === "parallelogram" || tool === "diamond";
}

function normalizeRect(
  start: CanvasPoint,
  end: CanvasPoint
): { x: number; y: number; width: number; height: number } {
  const x = Math.min(start.x, end.x);
  const y = Math.min(start.y, end.y);
  const width = Math.abs(end.x - start.x);
  const height = Math.abs(end.y - start.y);

  return { x, y, width, height };
}

function parallelogramPoints(
  x: number,
  y: number,
  width: number,
  height: number
): string {
  const skew = Math.min(width * 0.18, 36);

  return [
    `${x},${y + height}`,
    `${x + skew},${y}`,
    `${x + width + skew},${y}`,
    `${x + width},${y + height}`,
  ].join(" ");
}

function screenToWorld(
  clientX: number,
  clientY: number,
  rect: DOMRect,
  panX: number,
  panY: number,
  zoom: number
): CanvasPoint {
  return {
    x: (clientX - rect.left - panX) / zoom,
    y: (clientY - rect.top - panY) / zoom,
  };
}

function pointInShape(point: CanvasPoint, shape: StoredCanvasShape): boolean {
  return (
    point.x >= shape.x &&
    point.x <= shape.x + shape.width &&
    point.y >= shape.y &&
    point.y <= shape.y + shape.height
  );
}

function CanvasBoard() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [activeTool, setActiveTool] = useState<CanvasTool>("square");
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [selection, setSelection] = useState<CanvasSelectable | null>(null);
  const [draftRect, setDraftRect] = useState<DraftRect | null>(null);
  const [linkDraft, setLinkDraft] = useState<LinkDraft | null>(null);
  const [linkRewireDraft, setLinkRewireDraft] = useState<LinkRewireDraft | null>(
    null
  );
  const [linkPreviewEnd, setLinkPreviewEnd] = useState<CanvasPoint | null>(null);
  const [linkPreviewToAnchor, setLinkPreviewToAnchor] =
    useState<CanvasAnchor | null>(null);
  const [shapeDrag, setShapeDrag] = useState<ShapeDragState | null>(null);
  const [editingShapeId, setEditingShapeId] = useState<string | null>(null);
  const [editingTextLabelId, setEditingTextLabelId] = useState<string | null>(
    null
  );
  const [textLabelDrag, setTextLabelDrag] = useState<TextLabelDragState | null>(
    null
  );
  const [penPoints, setPenPoints] = useState<CanvasPoint[]>([]);
  const [isPanning, setIsPanning] = useState(false);
  const panStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(
    null
  );

  const [, updateMyPresence] = useMyPresence();
  const others = useOthers();
  const {
    upsertShape,
    updateShape,
    upsertLink,
    updateLink,
    upsertStroke,
    upsertTextLabel,
    updateTextLabel,
    removeLink,
    removeSelection,
  } = useCanvasMutations();

  const canvasData = useStorage((root) => {
    if (!root) {
      return null;
    }

    const shapes = (Object.values(root.shapes) as StoredCanvasShape[]).map(
      normalizeShape
    );
    const links = Object.values(root.links) as StoredCanvasLink[];
    const strokes = (Object.values(root.strokes) as StoredCanvasStroke[]).map(
      (stroke) => ({ id: stroke.id, path: stroke.path })
    );
    const textLabels = (
      Object.values(root.textLabels ?? {}) as StoredCanvasTextLabel[]
    ).map(normalizeTextLabel);

    return { shapes, links, strokes, textLabels };
  });

  const shapes = canvasData?.shapes ?? [];
  const links = canvasData?.links ?? [];
  const strokes = canvasData?.strokes ?? [];
  const textLabels = canvasData?.textLabels ?? [];

  const shapesById = useMemo(() => {
    return new Map(shapes.map((shape) => [shape.id, shape]));
  }, [shapes]);

  const textLabelsById = useMemo(() => {
    return new Map(textLabels.map((label) => [label.id, label]));
  }, [textLabels]);

  const draggingByShapeId = useMemo(() => {
    const map = new Map<string, string>();

    for (const other of others) {
      const shapeId = other.presence?.draggingShapeId;

      if (shapeId) {
        map.set(shapeId, other.info?.name ?? "Collaborator");
      }
    }

    return map;
  }, [others]);

  const getWorldPoint = useCallback(
    (clientX: number, clientY: number): CanvasPoint | null => {
      const element = viewportRef.current;

      if (!element) {
        return null;
      }

      return screenToWorld(
        clientX,
        clientY,
        element.getBoundingClientRect(),
        panX,
        panY,
        zoom
      );
    },
    [panX, panY, zoom]
  );

  const resolveLinkPreview = useCallback(
    (point: CanvasPoint, excludeShapeId: string, origin: CanvasPoint) => {
      const snap = findNearestAnchor(point, shapes, {
        excludeShapeId,
      });

      if (snap) {
        return { point: snap.point, anchor: snap.anchor };
      }

      return {
        point,
        anchor: inferAnchorFromPoint(point, origin),
      };
    },
    [shapes]
  );

  const handleAnchorPointerDown = useCallback(
    (
      shapeId: string,
      anchor: CanvasAnchor,
      point: CanvasPoint,
      event: React.PointerEvent<SVGCircleElement>
    ) => {
      event.stopPropagation();

      if (activeTool !== "linker") {
        return;
      }

      setLinkDraft({
        fromShapeId: shapeId,
        fromAnchor: anchor,
        start: point,
      });
      setLinkPreviewEnd(point);
      setLinkPreviewToAnchor(anchor);
      viewportRef.current?.setPointerCapture(event.pointerId);
    },
    [activeTool]
  );

  const tryStartLinkRewire = useCallback(
    (point: CanvasPoint): boolean => {
      const candidateLinks =
        selection?.type === "link"
          ? links.filter((link) => link.id === selection.id)
          : activeTool === "linker"
            ? links
            : [];

      for (const link of candidateLinks) {
        const fromShape = shapesById.get(link.fromShapeId);
        const toShape = shapesById.get(link.toShapeId);

        if (!fromShape || !toShape) {
          continue;
        }

        const fromPoint = getShapeAnchorPoint(fromShape, link.fromAnchor);
        const toPoint = getShapeAnchorPoint(toShape, link.toAnchor);
        const endpoint = hitTestLinkEndpoint(point, fromPoint, toPoint);

        if (endpoint) {
          setLinkRewireDraft({ linkId: link.id, end: endpoint });
          setSelection({ type: "link", id: link.id });
          return true;
        }
      }

      return false;
    },
    [activeTool, links, selection, shapesById]
  );

  const commitDraftRect = useCallback(
    (rect: DraftRect) => {
      if (rect.width < MIN_SHAPE_SIZE || rect.height < MIN_SHAPE_SIZE) {
        return;
      }

      const id = crypto.randomUUID();

      upsertShape({
        id,
        kind: rect.kind,
        x: rect.x,
        y: rect.y,
        width: rect.width,
        height: rect.height,
        text: "",
        textFontSize: CANVAS_TEXT_FONT_DEFAULT,
        textColor: "primary",
        leftConditionText: "",
        rightConditionText: "",
      });
      setSelection({ type: "shape", id });
      setEditingShapeId(id);
    },
    [upsertShape]
  );

  const commitPenStroke = useCallback(
    (points: CanvasPoint[]) => {
      if (points.length < 2) {
        return;
      }

      const path = points
        .map((point, index) =>
          index === 0 ? `M ${point.x} ${point.y}` : `L ${point.x} ${point.y}`
        )
        .join(" ");

      const id = crypto.randomUUID();
      upsertStroke({ id, path });
    },
    [upsertStroke]
  );

  const releaseDragAndCapture = useCallback(
    (pointerId?: number) => {
      setShapeDrag(null);
      setTextLabelDrag(null);
      setIsPanning(false);
      panStartRef.current = null;
      updateMyPresence({ draggingShapeId: null });

      if (
        pointerId !== undefined &&
        viewportRef.current?.hasPointerCapture(pointerId)
      ) {
        viewportRef.current.releasePointerCapture(pointerId);
      }
    },
    [updateMyPresence]
  );

  const clearPointerInteractionState = useCallback(
    (pointerId?: number) => {
      setLinkDraft(null);
      setLinkRewireDraft(null);
      setLinkPreviewEnd(null);
      setLinkPreviewToAnchor(null);
      setDraftRect(null);
      setPenPoints([]);
      releaseDragAndCapture(pointerId);
    },
    [releaseDragAndCapture]
  );

  useEffect(() => {
    function handleWindowPointerEnd(event: PointerEvent) {
      releaseDragAndCapture(event.pointerId);
    }

    window.addEventListener("pointerup", handleWindowPointerEnd);
    window.addEventListener("pointercancel", handleWindowPointerEnd);

    return () => {
      window.removeEventListener("pointerup", handleWindowPointerEnd);
      window.removeEventListener("pointercancel", handleWindowPointerEnd);
    };
  }, [releaseDragAndCapture]);

  const setZoomLevel = useCallback(
    (nextZoom: number) => {
      const clamped = clampCanvasZoom(nextZoom);
      const element = viewportRef.current;

      if (!element) {
        setZoom(clamped);
        return;
      }

      const rect = element.getBoundingClientRect();
      const centerX = rect.width / 2;
      const centerY = rect.height / 2;
      const worldX = (centerX - panX) / zoom;
      const worldY = (centerY - panY) / zoom;

      setZoom(clamped);
      setPanX(centerX - worldX * clamped);
      setPanY(centerY - worldY * clamped);
    },
    [panX, panY, zoom]
  );

  const handleWheel = useCallback(
    (event: React.WheelEvent<HTMLDivElement>) => {
      event.preventDefault();

      const element = viewportRef.current;

      if (!element) {
        return;
      }

      const rect = element.getBoundingClientRect();
      const cursorX = event.clientX - rect.left;
      const cursorY = event.clientY - rect.top;
      const worldX = (cursorX - panX) / zoom;
      const worldY = (cursorY - panY) / zoom;
      const nextZoom = clampCanvasZoom(
        zoom * (1 - event.deltaY * CANVAS_ZOOM_WHEEL_SENSITIVITY)
      );

      setZoom(nextZoom);
      setPanX(cursorX - worldX * nextZoom);
      setPanY(cursorY - worldY * nextZoom);
    },
    [panX, panY, zoom]
  );

  const handlePointerDown = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const target = event.target as Element;

      if (target.closest("[data-canvas-overlay]")) {
        return;
      }

      if (event.button === 1) {
        event.preventDefault();
        setIsPanning(true);
        panStartRef.current = {
          x: event.clientX,
          y: event.clientY,
          panX,
          panY,
        };
        return;
      }

      if (event.button !== 0) {
        return;
      }

      const point = getWorldPoint(event.clientX, event.clientY);

      if (!point) {
        return;
      }

      if (editingShapeId) {
        const shapeBeingEdited = shapesById.get(editingShapeId);

        if (shapeBeingEdited && pointInShape(point, shapeBeingEdited)) {
          return;
        }

        setEditingShapeId(null);
      }

      if (editingTextLabelId) {
        const labelBeingEdited = textLabelsById.get(editingTextLabelId);

        if (labelBeingEdited && pointInTextLabel(point, labelBeingEdited)) {
          return;
        }

        setEditingTextLabelId(null);
      }

      for (const shape of shapes) {
        if (shape.kind !== "diamond") {
          continue;
        }

        if (
          pointInConditionLabel(point, shape, "left") ||
          pointInConditionLabel(point, shape, "right")
        ) {
          setSelection({ type: "shape", id: shape.id });
          return;
        }
      }

      if (activeTool === "linker" || selection?.type === "link") {
        if (tryStartLinkRewire(point)) {
          setLinkPreviewEnd(point);
          event.currentTarget.setPointerCapture(event.pointerId);
          return;
        }
      }

      if (activeTool === "linker") {
        const startAnchor = pickAnchorAtPoint(point, shapes);

        if (startAnchor) {
          setLinkDraft({
            fromShapeId: startAnchor.shapeId,
            fromAnchor: startAnchor.anchor,
            start: startAnchor.point,
          });
          setLinkPreviewEnd(startAnchor.point);
          setLinkPreviewToAnchor(startAnchor.anchor);
          viewportRef.current?.setPointerCapture(event.pointerId);
          return;
        }
      }

      if (activeTool === "text") {
        for (const label of [...textLabels].reverse()) {
          if (pointInTextLabel(point, label)) {
            setSelection({ type: "textLabel", id: label.id });
            setEditingTextLabelId(label.id);
            return;
          }
        }

        const id = crypto.randomUUID();
        upsertTextLabel({
          id,
          x: point.x,
          y: point.y,
          text: "",
          textFontSize: CANVAS_TEXT_FONT_DEFAULT,
          textColor: "primary",
        });
        setSelection({ type: "textLabel", id });
        setEditingTextLabelId(id);
        return;
      }

      if (activeTool === "pen") {
        setPenPoints([point]);
        event.currentTarget.setPointerCapture(event.pointerId);
        return;
      }

      if (isShapeDrawTool(activeTool)) {
        for (const shape of shapes) {
          if (pointInShape(point, shape)) {
            setSelection({ type: "shape", id: shape.id });
            setShapeDrag({
              shapeId: shape.id,
              offsetX: point.x - shape.x,
              offsetY: point.y - shape.y,
            });
            updateMyPresence({ draggingShapeId: shape.id });
            event.currentTarget.setPointerCapture(event.pointerId);
            return;
          }
        }

        setDraftRect({
          kind: activeTool,
          x: point.x,
          y: point.y,
          width: 0,
          height: 0,
        });
        event.currentTarget.setPointerCapture(event.pointerId);
        return;
      }

      for (const shape of [...shapes].reverse()) {
        if (pointInShape(point, shape)) {
          setSelection({ type: "shape", id: shape.id });
          setShapeDrag({
            shapeId: shape.id,
            offsetX: point.x - shape.x,
            offsetY: point.y - shape.y,
          });
          updateMyPresence({ draggingShapeId: shape.id });
          event.currentTarget.setPointerCapture(event.pointerId);
          return;
        }
      }

      for (const label of [...textLabels].reverse()) {
        if (pointInTextLabel(point, label)) {
          setSelection({ type: "textLabel", id: label.id });
          setTextLabelDrag({
            labelId: label.id,
            offsetX: point.x - label.x,
            offsetY: point.y - label.y,
          });
          event.currentTarget.setPointerCapture(event.pointerId);
          return;
        }
      }

      for (const stroke of strokes) {
        const pathElement = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path"
        );
        pathElement.setAttribute("d", stroke.path);

        if (pathElement.isPointInStroke?.(new DOMPoint(point.x, point.y))) {
          setSelection({ type: "stroke", id: stroke.id });
          return;
        }
      }

      setSelection(null);
      setEditingShapeId(null);
      setEditingTextLabelId(null);
    },
    [
      activeTool,
      editingShapeId,
      editingTextLabelId,
      getWorldPoint,
      panX,
      panY,
      shapes,
      shapesById,
      strokes,
      textLabels,
      textLabelsById,
      tryStartLinkRewire,
      updateMyPresence,
      upsertTextLabel,
    ]
  );

  const handlePointerMove = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const target = event.target as Element;

      if (target.closest("[data-canvas-overlay]")) {
        return;
      }

      if (isPanning && panStartRef.current) {
        const deltaX = event.clientX - panStartRef.current.x;
        const deltaY = event.clientY - panStartRef.current.y;
        setPanX(panStartRef.current.panX + deltaX);
        setPanY(panStartRef.current.panY + deltaY);
        return;
      }

      const point = getWorldPoint(event.clientX, event.clientY);

      if (!point) {
        return;
      }

      if (linkRewireDraft) {
        const link = links.find((entry) => entry.id === linkRewireDraft.linkId);

        if (link) {
          const fromShape = shapesById.get(link.fromShapeId);
          const toShape = shapesById.get(link.toShapeId);

          if (!fromShape || !toShape) {
            return;
          }

          const fromPoint = getShapeAnchorPoint(fromShape, link.fromAnchor);
          const toPoint = getShapeAnchorPoint(toShape, link.toAnchor);
          const excludeId =
            linkRewireDraft.end === "from"
              ? link.toShapeId
              : link.fromShapeId;
          const origin =
            linkRewireDraft.end === "from" ? toPoint : fromPoint;
          const preview = resolveLinkPreview(point, excludeId, origin);
          setLinkPreviewEnd(preview.point);
          setLinkPreviewToAnchor(preview.anchor);
        }

        return;
      }

      if (linkDraft) {
        const preview = resolveLinkPreview(
          point,
          linkDraft.fromShapeId,
          linkDraft.start
        );
        setLinkPreviewEnd(preview.point);
        setLinkPreviewToAnchor(preview.anchor);
        return;
      }

      if (penPoints.length > 0 && activeTool === "pen") {
        setPenPoints((previous) => [...previous, point]);
        return;
      }

      if (draftRect) {
        const rect = normalizeRect(
          { x: draftRect.x, y: draftRect.y },
          point
        );
        setDraftRect({ ...draftRect, ...rect });
        return;
      }

      if (shapeDrag) {
        updateShape(shapeDrag.shapeId, {
          x: point.x - shapeDrag.offsetX,
          y: point.y - shapeDrag.offsetY,
        });
      }

      if (textLabelDrag) {
        updateTextLabel(textLabelDrag.labelId, {
          x: point.x - textLabelDrag.offsetX,
          y: point.y - textLabelDrag.offsetY,
        });
      }
    },
    [
      activeTool,
      draftRect,
      getWorldPoint,
      isPanning,
      linkDraft,
      linkRewireDraft,
      links,
      shapesById,
      penPoints.length,
      resolveLinkPreview,
      shapeDrag,
      textLabelDrag,
      updateShape,
      updateTextLabel,
    ]
  );

  const finishPointerInteraction = useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      const target = event.target as Element;

      if (target.closest("[data-canvas-overlay]")) {
        clearPointerInteractionState(event.pointerId);
        return;
      }

      const wasPanning = isPanning;

      const point = getWorldPoint(event.clientX, event.clientY);

      if (!wasPanning && linkRewireDraft && point) {
        const link = links.find((entry) => entry.id === linkRewireDraft.linkId);

        if (link) {
          const excludeId =
            linkRewireDraft.end === "from"
              ? link.toShapeId
              : link.fromShapeId;
          const snap = findNearestAnchor(point, shapes, {
            excludeShapeId: excludeId,
          });

          if (snap) {
            if (linkRewireDraft.end === "from") {
              updateLink(link.id, {
                fromShapeId: snap.shapeId,
                fromAnchor: snap.anchor,
              });
            } else {
              updateLink(link.id, {
                toShapeId: snap.shapeId,
                toAnchor: snap.anchor,
              });
            }
          } else {
            removeLink(link.id);
            setSelection(null);
          }
        }
      } else if (!wasPanning && linkDraft && point) {
        const snap = findNearestAnchor(point, shapes, {
          excludeShapeId: linkDraft.fromShapeId,
        });

        if (snap) {
          const id = crypto.randomUUID();
          upsertLink({
            id,
            fromShapeId: linkDraft.fromShapeId,
            fromAnchor: linkDraft.fromAnchor,
            toShapeId: snap.shapeId,
            toAnchor: snap.anchor,
          });
          setSelection({ type: "link", id });
        }
      }

      if (!wasPanning && draftRect) {
        commitDraftRect(draftRect);
      }

      if (!wasPanning && penPoints.length > 0) {
        commitPenStroke(penPoints);
      }

      clearPointerInteractionState(event.pointerId);
    },
    [
      clearPointerInteractionState,
      commitDraftRect,
      commitPenStroke,
      draftRect,
      getWorldPoint,
      isPanning,
      linkDraft,
      linkRewireDraft,
      links,
      penPoints,
      removeLink,
      shapes,
      updateLink,
      upsertLink,
    ]
  );

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (editingShapeId || editingTextLabelId) {
        return;
      }

      if (event.key !== "Backspace" && event.key !== "Delete") {
        return;
      }

      if (!selection) {
        return;
      }

      event.preventDefault();
      removeSelection(selection);
      setSelection(null);
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [editingShapeId, editingTextLabelId, removeSelection, selection]);

  const showAnchors =
    activeTool === "linker" ||
    selection?.type === "shape" ||
    linkDraft !== null ||
    linkRewireDraft !== null;

  const selectedShapeId =
    selection?.type === "shape" ? selection.id : null;

  const diamondConditionShapeIds = useMemo(() => {
    const ids = new Set<string>();

    for (const shape of shapes) {
      if (shape.kind !== "diamond") {
        continue;
      }

      if (showAnchors || selectedShapeId === shape.id) {
        ids.add(shape.id);
      }
    }

    return ids;
  }, [shapes, showAnchors, selectedShapeId]);

  const handleConditionChange = useCallback(
    (shapeId: string, side: "left" | "right", value: string) => {
      if (side === "left") {
        updateShape(shapeId, { leftConditionText: value });
        return;
      }

      updateShape(shapeId, { rightConditionText: value });
    },
    [updateShape]
  );

  const livePenPath =
    penPoints.length > 1
      ? penPoints
          .map((point, index) =>
            index === 0 ? `M ${point.x} ${point.y}` : `L ${point.x} ${point.y}`
          )
          .join(" ")
      : null;

  const editingShape = editingShapeId
    ? shapesById.get(editingShapeId)
    : undefined;

  const editingTextLabel = editingTextLabelId
    ? textLabelsById.get(editingTextLabelId)
    : undefined;

  const closeTextLabelEditor = useCallback(() => {
    if (!editingTextLabelId) {
      return;
    }

    const label = textLabelsById.get(editingTextLabelId);

    if (label && !label.text.trim()) {
      removeSelection({ type: "textLabel", id: label.id });
      setSelection(null);
    }

    setEditingTextLabelId(null);
  }, [editingTextLabelId, removeSelection, textLabelsById]);

  const rewirePreview = useMemo(() => {
    if (!linkRewireDraft || !linkPreviewEnd) {
      return null;
    }

    const link = links.find((entry) => entry.id === linkRewireDraft.linkId);

    if (!link) {
      return null;
    }

    const fromShape = shapesById.get(link.fromShapeId);
    const toShape = shapesById.get(link.toShapeId);

    if (!fromShape || !toShape) {
      return null;
    }

    const fromPoint = getShapeAnchorPoint(fromShape, link.fromAnchor);
    const toPoint = getShapeAnchorPoint(toShape, link.toAnchor);

    if (linkRewireDraft.end === "from") {
      return {
        from: linkPreviewEnd,
        to: toPoint,
        fromAnchor: linkPreviewToAnchor ?? "bottom",
        toAnchor: link.toAnchor,
      };
    }

    return {
      from: fromPoint,
      to: linkPreviewEnd,
      fromAnchor: link.fromAnchor,
      toAnchor: linkPreviewToAnchor ?? "top",
    };
  }, [
    linkPreviewEnd,
    linkPreviewToAnchor,
    linkRewireDraft,
    links,
    shapesById,
  ]);

  return (
    <div
      ref={viewportRef}
      className="relative h-full w-full overflow-hidden bg-base"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishPointerInteraction}
      onPointerCancel={finishPointerInteraction}
      onContextMenu={(event) => {
        if (event.button === 1) {
          event.preventDefault();
        }
      }}
    >
      <CanvasToolbar activeTool={activeTool} onToolChange={setActiveTool} />
      <CanvasZoomControls
        zoom={zoom}
        onZoomChange={setZoomLevel}
        onInteractionStart={() => releaseDragAndCapture()}
      />

      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{
          transform: `translate(${panX}px, ${panY}px) scale(${zoom})`,
        }}
      >
        <svg
          width={CANVAS_EXTENT}
          height={CANVAS_EXTENT}
          className="block touch-none select-none"
          role="img"
          aria-label="Workspace drawing canvas"
        >
          <defs>
            <pattern
              id="canvas-grid"
              width="24"
              height="24"
              patternUnits="userSpaceOnUse"
            >
              <circle cx="1" cy="1" r="1" className="fill-[var(--color-border-default)]" />
            </pattern>
          </defs>
          <rect
            x={0}
            y={0}
            width={CANVAS_EXTENT}
            height={CANVAS_EXTENT}
            fill="url(#canvas-grid)"
          />

          {strokes.map((stroke) => {
            const isSelected = selection?.type === "stroke" && selection.id === stroke.id;

            return (
              <path
                key={stroke.id}
                d={stroke.path}
                fill="none"
                strokeWidth={isSelected ? 3 : 2}
                className={cn(
                  "stroke-brand",
                  isSelected && "drop-shadow-[0_0_6px_var(--color-brand)]"
                )}
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            );
          })}

          {livePenPath ? (
            <path
              d={livePenPath}
              fill="none"
              strokeWidth={2}
              className="stroke-brand opacity-80"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ) : null}

          {links.map((link) => {
            if (linkRewireDraft?.linkId === link.id) {
              return null;
            }

            const fromShape = shapesById.get(link.fromShapeId);
            const toShape = shapesById.get(link.toShapeId);

            if (!fromShape || !toShape) {
              return null;
            }

            const fromPoint = getShapeAnchorPoint(fromShape, link.fromAnchor);
            const toPoint = getShapeAnchorPoint(toShape, link.toAnchor);
            const path = buildOrthogonalPath(
              fromPoint,
              toPoint,
              link.fromAnchor,
              link.toAnchor
            );
            const isSelected =
              selection?.type === "link" && selection.id === link.id;

            return (
              <g key={link.id}>
                <path
                  d={path}
                  fill="none"
                  stroke="transparent"
                  strokeWidth={14}
                  style={{ pointerEvents: "stroke" }}
                  onPointerDown={(pointerEvent) => {
                    pointerEvent.stopPropagation();
                    setSelection({ type: "link", id: link.id });
                  }}
                />
                <path
                  d={path}
                  fill="none"
                  strokeWidth={isSelected ? 2.5 : 1.5}
                  className={cn(
                    "stroke-secondary",
                    isSelected &&
                      "stroke-brand drop-shadow-[0_0_6px_var(--color-brand)]"
                  )}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle
                  cx={fromPoint.x}
                  cy={fromPoint.y}
                  r={5}
                  className="fill-brand stroke-[var(--color-text-primary)]"
                  strokeWidth={1.5}
                  style={{ pointerEvents: "none" }}
                />
                <circle
                  cx={toPoint.x}
                  cy={toPoint.y}
                  r={5}
                  className="fill-brand stroke-[var(--color-text-primary)]"
                  strokeWidth={1.5}
                  style={{ pointerEvents: "none" }}
                />
              </g>
            );
          })}

          {rewirePreview ? (
            <path
              d={buildOrthogonalPath(
                rewirePreview.from,
                rewirePreview.to,
                rewirePreview.fromAnchor,
                rewirePreview.toAnchor
              )}
              fill="none"
              strokeWidth={1.5}
              className="stroke-brand opacity-80"
              strokeDasharray="6 4"
            />
          ) : null}

          {linkDraft && linkPreviewEnd ? (
            <path
              d={buildOrthogonalPath(
                linkDraft.start,
                linkPreviewEnd,
                linkDraft.fromAnchor,
                linkPreviewToAnchor ??
                  inferAnchorFromPoint(linkPreviewEnd, linkDraft.start)
              )}
              fill="none"
              strokeWidth={1.5}
              className="stroke-brand opacity-80"
              strokeDasharray="6 4"
            />
          ) : null}

          {textLabels.map((label) => {
            if (editingTextLabelId === label.id) {
              return null;
            }

            const isSelected =
              selection?.type === "textLabel" && selection.id === label.id;
            const bounds = getTextLabelBounds(label);

            return (
              <g key={label.id}>
                <rect
                  x={bounds.x}
                  y={bounds.y}
                  width={bounds.width}
                  height={bounds.height}
                  rx={4}
                  fill="transparent"
                  strokeWidth={isSelected ? 2 : 1}
                  className={cn(
                    isSelected
                      ? "stroke-brand drop-shadow-[0_0_6px_var(--color-brand)]"
                      : "stroke-transparent"
                  )}
                  onPointerDown={(pointerEvent) => {
                    pointerEvent.stopPropagation();
                    setSelection({ type: "textLabel", id: label.id });
                  }}
                  onDoubleClick={(pointerEvent) => {
                    pointerEvent.stopPropagation();
                    setEditingTextLabelId(label.id);
                    setSelection({ type: "textLabel", id: label.id });
                  }}
                />
                {label.text ? (
                  <text
                    x={bounds.x + 8}
                    y={bounds.y + bounds.height / 2}
                    dominantBaseline="middle"
                    fill={canvasTextColorCss(label.textColor)}
                    fontSize={label.textFontSize}
                    style={{ pointerEvents: "none" }}
                  >
                    {label.text.split("\n").map((line, index) => (
                      <tspan
                        key={`${label.id}-line-${index}`}
                        x={bounds.x + 8}
                        dy={index === 0 ? 0 : label.textFontSize * 1.35}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                ) : null}
              </g>
            );
          })}

          {shapes.map((shape) => {
            const isSelected =
              selection?.type === "shape" && selection.id === shape.id;
            const isEditing = editingShapeId === shape.id;
            const peerLabel = draggingByShapeId.get(shape.id);

            const shapeStrokeClass = cn(
              "fill-[var(--color-surface)] stroke-[var(--color-border-default)]",
              isSelected &&
                "stroke-[var(--color-brand)] drop-shadow-[0_0_8px_var(--color-brand)]"
            );

            return (
              <g key={shape.id}>
                {shape.kind === "square" ? (
                  <rect
                    x={shape.x}
                    y={shape.y}
                    width={shape.width}
                    height={shape.height}
                    rx={6}
                    className={shapeStrokeClass}
                    strokeWidth={isSelected ? 2 : 1}
                    onDoubleClick={(pointerEvent) => {
                      pointerEvent.stopPropagation();
                      setEditingShapeId(shape.id);
                      setSelection({ type: "shape", id: shape.id });
                    }}
                    onPointerDown={(pointerEvent) => {
                      if (activeTool === "linker" || editingShapeId) {
                        return;
                      }
                      pointerEvent.stopPropagation();
                    }}
                  />
                ) : (
                  <polygon
                    points={
                      shape.kind === "diamond"
                        ? diamondPoints(
                            shape.x,
                            shape.y,
                            shape.width,
                            shape.height
                          )
                        : parallelogramPoints(
                            shape.x,
                            shape.y,
                            shape.width,
                            shape.height
                          )
                    }
                    className={shapeStrokeClass}
                    strokeWidth={isSelected ? 2 : 1}
                    onDoubleClick={(pointerEvent) => {
                      pointerEvent.stopPropagation();
                      setEditingShapeId(shape.id);
                      setSelection({ type: "shape", id: shape.id });
                    }}
                    onPointerDown={(pointerEvent) => {
                      if (activeTool === "linker" || editingShapeId) {
                        return;
                      }
                      pointerEvent.stopPropagation();
                    }}
                  />
                )}

                {!isEditing && shape.text ? (
                  <text
                    x={shape.x + shape.width / 2}
                    y={shape.y + shape.height / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={canvasTextColorCss(shape.textColor)}
                    fontSize={shape.textFontSize}
                    style={{ pointerEvents: "none" }}
                  >
                    {shape.text.split("\n").map((line, index) => (
                      <tspan
                        key={`${shape.id}-line-${index}`}
                        x={shape.x + shape.width / 2}
                        dy={index === 0 ? 0 : shape.textFontSize * 1.35}
                      >
                        {line}
                      </tspan>
                    ))}
                  </text>
                ) : null}

                {peerLabel ? (
                  <foreignObject
                    x={shape.x}
                    y={shape.y - 28}
                    width={Math.max(shape.width, 120)}
                    height={24}
                  >
                    <div className="inline-flex rounded-md border border-default bg-sidebar px-2 py-0.5 text-xs text-primary shadow-sm">
                      {peerLabel}
                    </div>
                  </foreignObject>
                ) : null}
              </g>
            );
          })}

          {draftRect ? (
            <>
              {draftRect.kind === "square" ? (
                <rect
                  x={draftRect.x}
                  y={draftRect.y}
                  width={draftRect.width}
                  height={draftRect.height}
                  rx={6}
                  className="fill-[var(--color-surface)] stroke-brand opacity-70"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              ) : (
                <polygon
                  points={
                    draftRect.kind === "diamond"
                      ? diamondPoints(
                          draftRect.x,
                          draftRect.y,
                          draftRect.width,
                          draftRect.height
                        )
                      : parallelogramPoints(
                          draftRect.x,
                          draftRect.y,
                          draftRect.width,
                          draftRect.height
                        )
                  }
                  className="fill-[var(--color-surface)] stroke-brand opacity-70"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                />
              )}
            </>
          ) : null}

          <CanvasAnchorLayer
            shapes={shapes}
            visible={showAnchors}
            onAnchorPointerDown={handleAnchorPointerDown}
          />
        </svg>

        <CanvasDiamondConditions
          shapes={shapes}
          visibleShapeIds={diamondConditionShapeIds}
          onChange={handleConditionChange}
        />

        {editingShape ? (
          <CanvasShapeTextEditor
            shape={editingShape}
            onChange={(patch) => updateShape(editingShape.id, patch)}
            onClose={() => setEditingShapeId(null)}
          />
        ) : null}

        {editingTextLabel ? (
          <CanvasTextLabelEditor
            label={editingTextLabel}
            onChange={(patch) => updateTextLabel(editingTextLabel.id, patch)}
            onClose={closeTextLabelEditor}
          />
        ) : null}
      </div>
    </div>
  );
}

export { CanvasBoard };
