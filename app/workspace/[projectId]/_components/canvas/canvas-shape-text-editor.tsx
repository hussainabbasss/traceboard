"use client";

import { Minus, Plus } from "lucide-react";
import { useCallback, useEffect, useRef } from "react";

import {
  CANVAS_TEXT_COLORS,
  CANVAS_TEXT_FONT_DEFAULT,
  CANVAS_TEXT_FONT_MAX,
  CANVAS_TEXT_FONT_MIN,
  canvasTextColorCss,
  clampCanvasFontSize,
  type CanvasTextColorId,
} from "@/lib/canvas-text";
import type { StoredCanvasShape } from "@/lib/canvas-types";
import { cn } from "@/lib/utils";

interface CanvasShapeTextEditorProps {
  shape: StoredCanvasShape;
  onChange: (
    patch: Partial<Pick<StoredCanvasShape, "text" | "textFontSize" | "textColor">>
  ) => void;
  onClose: () => void;
}

function normalizeShapeStyle(shape: StoredCanvasShape) {
  return {
    textFontSize: shape.textFontSize ?? CANVAS_TEXT_FONT_DEFAULT,
    textColor: shape.textColor ?? "primary",
  };
}

function CanvasShapeTextEditor({
  shape,
  onChange,
  onClose,
}: CanvasShapeTextEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const { textFontSize, textColor } = normalizeShapeStyle(shape);

  useEffect(() => {
    const node = textareaRef.current;

    if (!node) {
      return;
    }

    node.focus();
    node.select();
  }, [shape.id]);

  const adjustFontSize = useCallback(
    (delta: number) => {
      onChange({ textFontSize: clampCanvasFontSize(textFontSize + delta) });
    },
    [onChange, textFontSize]
  );

  return (
    <div
      className="absolute z-30"
      style={{
        left: shape.x,
        top: shape.y,
        width: shape.width,
        height: shape.height,
      }}
      onPointerDown={(event) => event.stopPropagation()}
    >
      <div
        className="absolute -top-10 left-0 flex items-center gap-1 rounded-md border border-default bg-sidebar p-1 shadow-md"
        role="toolbar"
        aria-label="Text formatting"
      >
        <button
          type="button"
          title="Decrease font size"
          aria-label="Decrease font size"
          disabled={textFontSize <= CANVAS_TEXT_FONT_MIN}
          onClick={() => adjustFontSize(-2)}
          className="flex h-7 w-7 items-center justify-center rounded-md text-secondary hover:bg-active hover:text-primary disabled:opacity-40"
        >
          <Minus className="h-3.5 w-3.5" />
        </button>
        <span className="min-w-8 text-center text-xs text-secondary">
          {textFontSize}
        </span>
        <button
          type="button"
          title="Increase font size"
          aria-label="Increase font size"
          disabled={textFontSize >= CANVAS_TEXT_FONT_MAX}
          onClick={() => adjustFontSize(2)}
          className="flex h-7 w-7 items-center justify-center rounded-md text-secondary hover:bg-active hover:text-primary disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
        <div className="mx-0.5 h-5 w-px bg-[var(--color-border-default)]" />
        {CANVAS_TEXT_COLORS.map((color) => (
          <button
            key={color.id}
            type="button"
            title={`Text color: ${color.id}`}
            aria-label={`Text color ${color.id}`}
            aria-pressed={textColor === color.id}
            onClick={() =>
              onChange({ textColor: color.id as CanvasTextColorId })
            }
            className={cn(
              "h-6 w-6 rounded-full border-2 transition-transform",
              textColor === color.id
                ? "scale-110 border-brand"
                : "border-transparent hover:scale-105"
            )}
            style={{ backgroundColor: color.css }}
          />
        ))}
      </div>

      <textarea
        ref={textareaRef}
        value={shape.text}
        onChange={(event) => onChange({ text: event.target.value })}
        className="h-full w-full resize-none overflow-hidden border-0 bg-transparent p-2 outline-none ring-0"
        style={{
          fontSize: textFontSize,
          lineHeight: 1.35,
          color: canvasTextColorCss(textColor),
          fontFamily: "var(--font-sans)",
        }}
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            event.preventDefault();
            onClose();
          }
        }}
      />
    </div>
  );
}

export { CanvasShapeTextEditor };
