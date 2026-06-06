# UI Context

## Theme

Dark only. No light mode. The visual language is a dark technical workspace—near-black backgrounds, layered slate/indigo-tinted surfaces, and sharp, high-contrast text hierarchies.

Components must use these tokens mapped via Tailwind—no hardcoded hex values or generic color overrides.

| Role | Tailwind Token / Variable | Hex / Value |
| --- | --- | --- |
| Page background | `bg-base` | `#0b0e14` (Deep navy-black) |
| Sidebar background | `bg-sidebar` | `#0f131a` (Slightly lighter tint) |
| Active selection / Hover | `bg-active` | `#1c2333` / `#535bf2` (Indigo highlight) |
| Primary text | `text-primary` | `#f0f4f9` |
| Secondary text | `text-secondary` | `#9ca3af` (Muted gray) |
| Brand Accent Button | `bg-brand` | `#6366f1` (Vibrant purple-indigo) |
| AI Magic Accent | `bg-ai` | `#4f46e5` (Vivid purple) |

## Typography

| Role | Font | CSS Variable |
| --- | --- | --- |
| UI text | Inter / Sans System | `--font-sans` |
| Code/mono | JetBrains Mono / Geist Mono | `--font-mono` |

Base text tracking uses standard subpixel antialiasing with crisp line-height balancing optimized for high-density code and technical prose reading.

## Border Radius

| Context | Class |
| --- | --- |
| Inline elements (badges, indicators, tabs) | `rounded-md` |
| Cards / Project items / Input blocks | `rounded-lg` |
| Primary action buttons / Modals | `rounded-xl` |

## Component Library & Icons

* **Primitives:** `shadcn/ui` custom components built over Tailwind CSS utility tokens.
* **Icons:** `lucide-react`. Linear, stroke-based icons only. Standard operational scale tracking: `h-4 w-4` inside navigation grids and nested menus, `h-5 w-5` for global controller rows.

## Layout Structure & Interaction

### Left Navigation Sidebar Panel

* **Sizing:** Fixed horizontal panel tracking a 260px boundaries, taking full vertical real estate (`h-screen`), separating from the main viewport via a distinct dark boundary split line.
* **Add Project Trigger:** A full-width call-to-action button anchored securely at the base of the sidebar frame (`+ New Project`). Triggering it launches a centered `Shadcn Dialog` layout mapping the name inputs.
* **Project List Nodes:**
* Grouped under dedicated structural subheadings (`Dashboard`, `Projects`, `Tasks`, `Team`).
* Hovering over a specific item project card dynamically exposes an absolute-positioned vertical triple-dot option toggle (`MoreVertical`) on the outer bounding box edge.
* Triggering the options icon reveals a context-aware `Shadcn DropdownMenu` allowing immediate naming updates ("Edit Name") or asset destruction pipeline triggers ("Delete Project").
* Normal click interaction paths smoothly transition the viewport frame directly into that specific target project file matrix.



### Persistent Top Header Bar

* **Sizing:** Fixed vertical frame boundary height (`h-14`), tracking full dynamic horizontal workspace scaling, segmented via a bottom border rule.
* **Navigation Path Mapping:** Left-aligned active trail indicators detailing the hierarchical workspace folder trajectory (`Project X > Documentation > technical architecture`).
* **Global Asset Creation Hub:** A distinct universal plus icon button (`Plus`) located in the action block tray. Activating this option opens an interactive `DropdownMenu` modal matrix displaying two key options:
* `Create a document` (icon: `FileText`) -> Renders initialization form.
* `Create a canvas` (icon: `Network`) -> Renders graph initialization form.


* **Global Access & Settings Control:** A dedicated contextual control wheel icon (`Settings`) placed neatly side-by-side with the asset generation node. Selecting it surfaces configuration rules panels.
* **User Identity Module:** Explicit inclusion of the Clerk native `<UserButton />` boundary profile container pinned directly to the absolute right-hand boundary margin of the top tray framework.

### Main View Workspace Canvas Container

* **Sizing:** Variable flexible flex allocation zone scaling smoothly across remaining coordinates (`flex-1 h-[calc(100vh-3.5rem)] overflow-hidden`).
* **View Formatting:** Splitting view frameworks depending on requested content states. Allows the dynamic presentation of live block-style document editors alongside interactive visual flow mapping canvas instances directly inline.