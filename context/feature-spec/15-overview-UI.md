
# 15-Overview-UI

Read `AGENTS.md` before starting.

Implement the interactive overview landing hub inside the main workspace viewport. This layout renders dynamically when a user session is active but no specific project has been opened from the sidebar navigation tree.

---

## 1. Interface Anatomy & Layout Grid

The overview dashboard completely replaces the blank central viewport canvas and scales dynamically using a unified container layout constraint. It is composed of two primary horizontal rows separated by a structural divider stroke.

```text
+-----------------------------------------------------------------------------------------+
|  Workspace > Overview                                                                   |
+-----------------------------------------------------------------------------------------+
|                                                                                         |
|   Welcome back                                                                          |
|   Select a project from the sidebar or click a workspace below to open the canvas layout. |
|                                                                                         |
|   RECENT CANVAS WORKSPACES                                                              |
|   +-----------------------+ +-----------------------+ +-----------------------+       |
|   | 📑 Personal Workspace | | 📑 Personal Workspace | | 📑 Personal Workspace |       |
|   | Last edited details   | | Last edited details   | | Last edited details   |       |
|   +-----------------------+ +-----------------------+ +-----------------------+       |
|   ===================================================================================   |
|                                                                                         |
|   SHARED WITH ME                                                                        |
|   +-----------------------+ +-----------------------+                                 |
|   | 👥 Team Workspace     | | 👥 Team Workspace     |                                 |
|   | [Owner Badge] Details | | [Owner Badge] Details |                                 |
|   +-----------------------+ +-----------------------+                                 |
+-----------------------------------------------------------------------------------------+

```

---

## 2. Component Domain Specifications

### A. Viewport Header Module

* **Header Typography:** Render a high-density typographic hierarchy block (`text-2xl font-bold tracking-tight text-white`) stating "Welcome back".
* **Sub-text Indicator:** Position a standard descriptive block directly below the heading (`text-sm text-muted-foreground`) explaining fallback instructions to select a project layout from the sidebar.

### B. Recent Personal Canvas Section

* **Grid Bounds:** A dynamic grid layout configuring to `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3` with a precise `gap-4` spacing matrix.
* **Interactive Base Cards:** * Background colors locked strictly to `#12141c` with a high-contrast `#000000` solid layout perimeter stroke (`border-black`).
* Incorporate a subtle interaction boundary transform on hover states, transitioning the border layout to a branding purple overlay (`hover:border-[#6366f1]/50 hover:bg-[#161923]`).
* Display the project file name alongside a matching folder icon primitive layout block.



### C. Structural Layout Separator

* Render a full-bleed horizontal division baseline utilizing a sharp black opacity color pass (`border-black/40`) to maintain clear vertical data boundary separation between personal scopes and collaborative resources.

### D. Collaborative "Shared With Me" Section

* **Section Header:** Display a semantic grouping title accompanied by a dual-user vector asset icon layout indicator (`Users` primitive).
* **Shared Workspace Cards:**
* Background values match personal cards, but hover states morph target outlines to a clean emerald green accent frame (`hover:border-emerald-500/40 hover:bg-[#161923]`).
* **Owner Label Primitive:** Embed a small metadata tag template directly below the shared project title block (`text-[10px] bg-[#1c1f2e] text-muted-foreground font-medium`) to expose the parent workspace creator or holding team root text string.
* **Fallback Empty Matrix:** If the underlying shared workspace dataset returns empty, swap the card grid element with a clear dashed layout component boundary (`border-dashed border-black bg-transparent`) printing an explicit, centered text notice stating no workspaces have been shared yet.



---

## 3. Data Flow & Rendering Constraints

* **State Isolation:** The dashboard must evaluate active data configurations instantly from local memory layout scopes. If a project identifier parameter becomes active inside the window routing path, this component block must completely unmount to yield drawing bounds to the multi-user canvas.
* **Component Styling Uniformity:** All structural radiuses must align cleanly to a fixed `rounded-xl` token configuration across every panel, ensuring matching line weight proportions throughout the active window frame.

---

## Final Verification Checklist:

1. Entering the app platform path without a project slug securely brings up the unified workspace dashboard view.
2. Personal workspaces highlight on hover with purple system boundaries, while collaborative items toggle emerald tracking profiles.
3. Deleting or wiping all items inside the shared data vector seamlessly shows the stylized dashed fallback UI state.