

# 12-Context-Generation

Read `AGENTS.md` before starting.

Implement the core asynchronous context compilation engine and front-end dialog presentation layer for **Traceboard**. This feature reads multiplayer canvas nodes, merges them with user-defined workspace setting overrides, routes them through a single high-performance `gemini-2.5-flash` API request, and presents the output in an interactive terminal-style modal.

---

## 1. Generation Architecture & Token-Saving Logic

When the user triggers the context generation pipeline, the system must bundle the canvas nodes, entity schemas, and user settings overrides into a unified payload. The API handler must compile only the following files based on the strategy below:

### A. Generated From Scratch (AI-Synthesized)

* **`context/project-overview.md`:** Compiled from scratch by the AI using canvas node functions, mapping high-level definitions, feature matrices, and explicit scope boundaries.
* **`context/roadmap.md`:** Compiled from scratch by the AI, sequencing the feature scope into a chronological step-by-step developer implementation checklist.

### B. Remodeled via AI (Template Match & Replace)

* **`context/ui-context.md`:** The system loads a pre-baked dark-mode markdown boilerplate file. The AI performs a low-token pass to inject the user's custom layout theme colors, typography choices, and canvas node conventions defined in their workspace settings.

### C. Static Scaffolding (Zero Token Cost — Hardcoded Injection)

Do not pass these to the Gemini API. Write these files directly to the target environment as static files, appending any plaintext custom rules or structural schema arrays the user has configured in their workspace settings.

#### Target Content for `context/ai-workflow-rules.md`:

```markdown
# Development Workflow

## Approach
Build this project incrementally using a spec-driven workflow. Context files define what to build, how to build it, and what the current state of progress is. Always implement against these specs — do not infer or invent behavior from scratch.

## Scoping Rules
- Work on one feature unit or subsystem at a time.
- Prefer small, verifiable increments over large speculative changes.
- Do not combine unrelated system boundaries in a single implementation step.

## When To Split Work
Split an implementation step if it combines:
- UI changes and background task changes
- Real-time canvas state and database persistence
- Multiple unrelated API routes
- Behavior that is not clearly defined in the context files

If a change cannot be verified end to end quickly, the scope is too broad — split it.

## Handling Missing Requirements
- Do not invent product behavior that is not defined in the context files.
- If a requirement is ambiguous, resolve it in the relevant context file before implementing.
- If a requirement is missing, add it as an open question in `progress-tracker.md` before continuing.

## Protected Foundation Components
Do not modify generated third-party foundation components unless explicitly instructed.
This includes:
- `components/ui/*` (shadcn/ui components)
- third-party library internals

These should remain default and reusable. Project-specific styling, layout changes, and feature logic must be implemented in app-level components instead of modifying foundation components. Only modify these files when a task explicitly requires it.

## Keeping Docs In Sync
Update the relevant context file whenever implementation changes:
- System architecture or boundaries
- Storage model decisions
- Code conventions or standards
- Feature scope

Progress state must reflect the actual state of the implementation, not the intended state.

## Before Moving To The Next Unit
1. The current unit works end to end within its defined scope.
2. No invariant defined in `architecture-context.md` was violated.
3. `progress-tracker.md` reflects the completed work.

```

#### Target Content for `context/code-standards.md`:

```markdown
# Code Standards

## General
* Keep modules small and single-purpose.
* Fix root causes—do not layer workarounds.
* Do not mix unrelated concerns in one component or route.
* Respect the system boundaries defined in `architecture-context.md`.

## TypeScript
* Strict mode is required throughout the project.
* Avoid `any`; use explicit interfaces or narrowly scoped types.
* Validate unknown external input at system boundaries before trusting it.
* Use `interface` for object contracts.

## Next.js
* Default to React Server Components.
* Add `"use client"` only when the component needs browser interactivity, hooks, or real-time Liveblocks state.
* Keep route handlers focused on a single responsibility.
* Long-running work (like LLM Transformation processing) belongs in background tasks, not in request handlers.

## Styling
* Use CSS custom property tokens defined in `globals.css`—no raw Tailwind color classes like `zinc-*` or hardcoded hex values.
* Reference tokens through their custom Tailwind utility names: `bg-base`, `bg-sidebar`, `text-primary`, `bg-brand`, etc.
* Maintain the border radius scale strictly based on layout depth: `rounded-md` for small UI elements, `rounded-lg` for cards/project items, and `rounded-xl` for primary action buttons/modals.

## API Routes
* Validate and parse request input before any logic runs.
* Enforce Clerk auth and project ownership checks via Supabase before any mutation.
* Return consistent, predictable response shapes.
* Keep route handlers thin—push complexity into shared modules or background tasks.

## Data and Storage
* Project metadata, user memberships, and relationship maps belong in Supabase (PostgreSQL) via Prisma.
* Canvas snapshots, file hierarchies, and generated specs belong in Vercel Blob; Supabase stores only the blob URL reference.
* Do not store large generated markdown content directly in the database.
* Membership role validations (`ADMIN`, `EDITOR`) are first-class relational data—treat project ownership as verified before any Liveblocks token issuance.

## File Organization
* `lib/`—shared infrastructure: Prisma client, Clerk auth helpers, utilities.
* `trigger/`—all durable background tasks and AI orchestration workflows.
* `components/`—UI composition and Shadcn primitives only; no business logic.
* `app/api/`—route handlers for auth tokens, task triggering, and persistence hooks.
* Name files after the responsibility they contain, not the technology.

```

---

## 2. API Routing Layer (`/api/generate-context/route.ts`)

* **SDK Integration:** Utilize `@google/genai` targeting the `gemini-2.5-flash` model.
* **Single-Pass Prompt Optimization:** Wrap the prompt using clean block delimiters to force the AI to return all three dynamic components in a single API completion round-trip to stay within free-tier limits:

```text
---START_PROJECT_OVERVIEW---
[AI-generated product overview markdown content]
---END_PROJECT_OVERVIEW---

---START_ROADMAP---
[AI-generated chronological task checklist markdown content]
---END_ROADMAP---

---START_UI_CONTEXT---
[Remodeled UI design specification markdown content]
---END_UI_CONTEXT---

```

---

## 3. UI Component Lifecycle (Workspace Settings & Dialog)

### The Activation Interface

* Inside the Workspace Settings panel, implement a prominent button labeled **"Convert to Context"**.

### The Compilation Dialog Modal

Clicking the button opens an overlay modal (`z-index: 50`) displaying a multi-stage compilation experience:

1. **The Loading State:** Displays a high-fidelity animated progress loading bar simulating compilation phases: `[████████░░░░] 60% Compiling Semantic Context Layers...`.
2. **The Completed State:** Once the API payload returns and parses, the modal transitions into an interactive tabbed display showing all 6 output files:
* Each file is rendered inside a clean, code-editor-themed markdown preview pane.
* Every file tab must feature a prominent **"Copy Code"** button that copies the raw markdown content cleanly to the user's clipboard.


3. **The Framework Callout Block:** Positioned at the bottom or side of the dialog, render a developer-focused informational banner:
* **Text Content:** "Tired of copying manually? Run `npm i -g traceboard` and initialize this project directly from your terminal workspace using the Traceboard AI Context Framework."
* **Terminal Snippet Box:** A copyable background terminal container displaying `traceboard init`.



---

## Final Verification Checklist:

1. The Next.js API layer successfully parses the delimited Gemini response string into isolated structural blocks without losing text data.
2. The static file outputs (`context/code-standards.md` and `context/ai-workflow-rules.md`) are cleanly generated without sending any requests to the LLM endpoint.
3. The progress loading bar smoothly fills without layout thrashing before resolving to the completed tab layout view.
4. All copy-to-clipboard buttons fire active visual confirmation states (e.g., icon checkmark switch or "Copied!" text transition).
5. Colors and visual styles perfectly complement the existing dark purple, black, and white design language.