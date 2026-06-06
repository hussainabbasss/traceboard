"use client";

import {
  CONDITION_LABEL_HEIGHT,
  CONDITION_LABEL_WIDTH,
  getConditionLabelPosition,
} from "@/lib/canvas-shape-geometry";
import type { StoredCanvasShape } from "@/lib/canvas-types";

interface CanvasDiamondConditionsProps {
  shapes: StoredCanvasShape[];
  visibleShapeIds: Set<string>;
  onChange: (
    shapeId: string,
    side: "left" | "right",
    value: string
  ) => void;
}

function CanvasDiamondConditions({
  shapes,
  visibleShapeIds,
  onChange,
}: CanvasDiamondConditionsProps) {
  const diamonds = shapes.filter(
    (shape) => shape.kind === "diamond" && visibleShapeIds.has(shape.id)
  );

  if (diamonds.length === 0) {
    return null;
  }

  return (
    <>
      {diamonds.map((shape) => {
        const leftPosition = getConditionLabelPosition(shape, "left");
        const rightPosition = getConditionLabelPosition(shape, "right");

        return (
          <div key={`conditions-${shape.id}`} className="contents">
            <div
              className="absolute z-20"
              style={{
                left: leftPosition.x,
                top: leftPosition.y,
                width: CONDITION_LABEL_WIDTH,
                height: CONDITION_LABEL_HEIGHT,
              }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <input
                type="text"
                value={shape.leftConditionText}
                placeholder="Condition"
                aria-label="Left branch condition"
                onChange={(event) =>
                  onChange(shape.id, "left", event.target.value)
                }
                className="h-full w-full rounded-md border border-default bg-sidebar px-2 text-xs text-primary outline-none placeholder:text-secondary focus:border-brand"
              />
            </div>
            <div
              className="absolute z-20"
              style={{
                left: rightPosition.x,
                top: rightPosition.y,
                width: CONDITION_LABEL_WIDTH,
                height: CONDITION_LABEL_HEIGHT,
              }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <input
                type="text"
                value={shape.rightConditionText}
                placeholder="Condition"
                aria-label="Right branch condition"
                onChange={(event) =>
                  onChange(shape.id, "right", event.target.value)
                }
                className="h-full w-full rounded-md border border-default bg-sidebar px-2 text-xs text-primary outline-none placeholder:text-secondary focus:border-brand"
              />
            </div>
          </div>
        );
      })}
    </>
  );
}

export { CanvasDiamondConditions };
