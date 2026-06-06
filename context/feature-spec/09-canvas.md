# 009-Canvas

Read `AGENTS.md` before starting.

Replace the static placeholder view of the Workspace Canvas with a high-performance, interactive vector drawing board. This canvas is designed for rapid product architectural layout, enabling users to map visual pages, program functions, sketch loose ideas, and build structural flowcharts collaboratively.

---

## 1. Technical Foundations, Viewport, & Persistence

To guarantee fluid rendering and permanent storage, implement the canvas using a deeply reactive, absolute-positioned SVG viewport tree or HTML5 `<canvas>` layer synchronized with our database and real-time storage engine.

### Requirements:

* **Viewport Transform State:** Track coordinate space mutations (`panX`, `panY`, `zoomFactor`) globally. Support mouse-wheel zooming and middle-click workspace panning across an infinite dotted grid canvas background matrix.
* **Persistent Data Engine:**
* All canvas elements (`shapes`, `lines`, `freehand sketches`) must be saved automatically to ensure that when a user leaves the page and reopens it later, the complete layout restores perfectly.
* Use a Liveblocks `LiveMap` or `LiveList` within the active room's **Storage** block. This guarantees that data is permanently managed, synced live, and saved back down to our database automatically without manual save actions.



---

## 2. Sidebar Controllers (The Toolbox)

The toolbox must run as a floating, dark-palette vertical toolbar pinned cleanly to the **left edge** of the canvas workspace viewport container.

### Component Element Definitions:

1. **Square (Page Representation):**
* **Interaction Mechanics:** Selecting this tool allows a user to click and drag across the canvas. This actions an absolute bounding box element preview that stretches fluidly following the vector paths of the client's mouse position until release.
* **Text Integration:** Double-clicking inside an established square element transforms its interior into a focused, borderless text input block. Text must wrap dynamically within the box bounds.
* **Connection Anchors:** Every generated square must expose two explicit, high-contrast magnetic node anchors: one centered at the **top edge** and one centered at the **bottom edge**. These nodes toggle visible focus rings whenever a user selects the connection tracking linker tool.


2. **Linker (Auto-Routing Right-Angle Connections):**
* **Interaction Mechanics:** Selecting this tool enables the user to drag a vector path starting from any element's magnetic node anchor. As they drag, paint a live dynamic path line chasing their active mouse cursor coordinates.
* **Node Snap-Locking:** Releasing the pointer directly over an anchor node on a different element instantly snaps the line end-cap onto that anchor point, creating a permanent relationship link.
* **Auto-Routing Path Mechanics:** Lines must render as **orthogonal right-angle lines** (Manhattan-style routing). As shapes are moved around, the line must automatically calculate and break into clean 90-degree steps to circumvent visual collision and keep flowchart structures sharp.


3. **Parallelogram (System Functions):**
* **Visual Profile:** Renders a distinct skewed parallelogram block to signal system actions, operations, or calculations (distinguishing background logic flows from visual interface pages).
* **Functionality Parity:** Inherits identical drag-to-size transformations, deletion tracking, double-click inline text modifications, and top/bottom anchor nodes tracking as the standard Square component.


4. **Pen Tool (Freehand Sketching):**
* **Interaction Mechanics:** Implements a direct freehand vector drawing path layer. Tracking continuous pointer movements translates coordinates into smooth SVG path arrays or canvas coordinates in real-time.



---

## 3. Element Deletion Interaction

Users must be able to cleanly delete any asset on the workspace canvas when it is no longer needed.

### Requirements:

* **Selection State:** Clicking directly on a shape or connection line must apply an active selection border highlight or accent-colored glow around it.
* **Key Bindings:** When an element is selected, pressing the **`Backspace`** or **`Delete`** key must instantly purge that item from the active real-time storage state. If a shape is deleted, any attached linker lines connected to its top or bottom anchors must automatically be removed to prevent floating orphan vectors.

---

## 4. Multi-User Presence & Real-Time Sync

The state of all drawn canvas assets and user actions must update live and automatically propagate to invited project collaborators.

### Requirements:

* **Collaborative Storage Synchronization:** New canvas elements populate on peer screens instantly as they are drawn. When User A grabs an existing shape handle and moves it across the grid canvas, its geometry updates in real-time. User B's screen must animate that specific element moving smoothly, accompanied by a small floating boundary badge displaying User A's profile name tag.
* **Real-Time Multiplayer Cursors:** Track and display live cursor movements for everyone inside the room using Liveblocks presence hooks (`useOthers`). For each peer connection, render an absolute-positioned cursor element accompanied by a small floating label showing their name and avatar profile color to track exactly where they are working on the drawing board.

---

## Final Checklist:

1. Selecting the Square or Parallelogram tools enables smooth click-and-drag element instantiation across the active grid surface.
2. Moving an element that is actively tied to a Linker vector line automatically stretches, recalculates, and rerenders that connection using clean right-angle breaks without breaking anchors.
3. Pressing Backspace or Delete accurately clears out selected lines or shapes and updates the background canvas state immediately.
4. Multiple parallel collaborators can view each other's live mouse cursors, draw freehand sketches, and edit object text blocks simultaneously without performance degradation or save collisions.
5. All canvas layouts compile cleanly with 100% strict TypeScript typing.