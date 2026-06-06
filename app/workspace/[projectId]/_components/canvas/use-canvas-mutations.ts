"use client";

import { LiveObject } from "@liveblocks/client";

import {
  toStoredCanvasLink,
  toStoredCanvasShape,
  toStoredCanvasStroke,
  toStoredCanvasTextLabel,
} from "@/lib/canvas-storage";
import type {
  CanvasSelectable,
  StoredCanvasLink,
  StoredCanvasShape,
  StoredCanvasStroke,
  StoredCanvasTextLabel,
} from "@/lib/canvas-types";
import { useMutation } from "@/lib/liveblocks";

export function useCanvasMutations() {
  const upsertShape = useMutation(
    ({ storage }, shape: StoredCanvasShape) => {
      storage.get("shapes").set(shape.id, new LiveObject(toStoredCanvasShape(shape)));
    },
    []
  );

  const updateShape = useMutation(
    (
      { storage },
      shapeId: string,
      patch: Partial<
        Pick<
          StoredCanvasShape,
          | "x"
          | "y"
          | "width"
          | "height"
          | "text"
          | "textFontSize"
          | "textColor"
          | "leftConditionText"
          | "rightConditionText"
        >
      >
    ) => {
      const entry = storage.get("shapes").get(shapeId);

      if (!entry) {
        return;
      }

      for (const [key, value] of Object.entries(patch)) {
        entry.set(key as keyof StoredCanvasShape, value);
      }
    },
    []
  );

  const removeShape = useMutation(({ storage }, shapeId: string) => {
    storage.get("shapes").delete(shapeId);

    const links = storage.get("links");
    for (const [linkId, link] of links.entries()) {
      if (
        link.get("fromShapeId") === shapeId ||
        link.get("toShapeId") === shapeId
      ) {
        links.delete(linkId);
      }
    }
  }, []);

  const upsertLink = useMutation(({ storage }, link: StoredCanvasLink) => {
    storage.get("links").set(link.id, new LiveObject(toStoredCanvasLink(link)));
  }, []);

  const updateLink = useMutation(
    (
      { storage },
      linkId: string,
      patch: Partial<
        Pick<
          StoredCanvasLink,
          "fromShapeId" | "fromAnchor" | "toShapeId" | "toAnchor"
        >
      >
    ) => {
      const entry = storage.get("links").get(linkId);

      if (!entry) {
        return;
      }

      for (const [key, value] of Object.entries(patch)) {
        entry.set(key as keyof StoredCanvasLink, value);
      }
    },
    []
  );

  const removeLink = useMutation(({ storage }, linkId: string) => {
    storage.get("links").delete(linkId);
  }, []);

  const upsertStroke = useMutation(({ storage }, stroke: StoredCanvasStroke) => {
    storage
      .get("strokes")
      .set(stroke.id, new LiveObject(toStoredCanvasStroke(stroke)));
  }, []);

  const removeStroke = useMutation(({ storage }, strokeId: string) => {
    storage.get("strokes").delete(strokeId);
  }, []);

  const upsertTextLabel = useMutation(
    ({ storage }, label: StoredCanvasTextLabel) => {
      storage
        .get("textLabels")
        .set(label.id, new LiveObject(toStoredCanvasTextLabel(label)));
    },
    []
  );

  const updateTextLabel = useMutation(
    (
      { storage },
      labelId: string,
      patch: Partial<
        Pick<
          StoredCanvasTextLabel,
          "x" | "y" | "text" | "textFontSize" | "textColor"
        >
      >
    ) => {
      const entry = storage.get("textLabels").get(labelId);

      if (!entry) {
        return;
      }

      for (const [key, value] of Object.entries(patch)) {
        entry.set(key as keyof StoredCanvasTextLabel, value);
      }
    },
    []
  );

  const removeSelection = useMutation(
    ({ storage }, selection: CanvasSelectable) => {
      if (selection.type === "shape") {
        storage.get("shapes").delete(selection.id);

        const links = storage.get("links");
        for (const [linkId, link] of links.entries()) {
          if (
            link.get("fromShapeId") === selection.id ||
            link.get("toShapeId") === selection.id
          ) {
            links.delete(linkId);
          }
        }
        return;
      }

      if (selection.type === "link") {
        storage.get("links").delete(selection.id);
        return;
      }

      if (selection.type === "textLabel") {
        storage.get("textLabels").delete(selection.id);
        return;
      }

      storage.get("strokes").delete(selection.id);
    },
    []
  );

  return {
    upsertShape,
    updateShape,
    removeShape,
    upsertLink,
    updateLink,
    removeLink,
    upsertStroke,
    removeStroke,
    upsertTextLabel,
    updateTextLabel,
    removeSelection,
  };
}
