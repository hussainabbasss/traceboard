export const STATIC_CONTEXT_FILES = {
    "architecture-context.md": `# Architecture Context

## Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | Next.js 16 + TypeScript | Full-stack app with server/client boundaries |
| UI | Tailwind CSS + shadcn/ui | Component composition, theme variables, and styling |
| Auth | Clerk | User identity, session tokens, and route protection |
| Database | Prisma + Supabase (PostgreSQL) | Relational metadata: projects, collaborators, and records |
| Canvas | Liveblocks + React Flow (xyflow) | Real-time collaborative canvas, storage, presence, and cursors |
| Background tasks | Trigger.dev | Durable orchestration for asynchronous AI generation workflows |
| Artifact storage | Vercel Blob | Heavy file assets: canvas snapshots and generated Markdown specs |

## System Boundaries

* \`app/api\` — Authenticated request handlers: input validation, Clerk authorization checks, task triggering, and immediate persistence.
* \`trigger\` — Long-running background jobs: AI generation model coordination, prompt compilation, and schema-structured file transformations.
* \`lib\` — Shared infrastructure: Prisma client instances, Supabase access control helpers, and core serialization utilities.
* \`components\` — UI composition: canvas layout surfaces, sidebar frames, shadcn dialog instances, and collaborative interactive elements.
* \`prisma\` — Relational database schema models and generated type client output.

## Storage Model

* **Database**: Metadata, project configurations, collaborator ownership/membership records, and background task execution histories live in Supabase.
* **Vercel Blob**: Heavy-density generated artifacts are stored as static files. Canvas snapshots reside at \`canvas/{projectId}.json\` and compiled markdown sets sit at \`specs/{projectId}/{fileId}.md\`.
* Project records, collaborator relationships, and live execution records belong in PostgreSQL.
* Large-scale canvas structures and markdown strings are stored in and retrieved directly from Vercel Blob.
* The database records the unique public Vercel Blob URL reference (\`canvasJsonUrl\`, \`filePath\`) as the pointer to the immutable asset.

## Auth and Collaboration Model

* Every project features a designated admin/owner mapped via a unique Clerk user ID (\`user_...\`).
* Project admins can invite additional team members, extending project-wide write/edit permissions inside Supabase.
* Only authenticated Clerk user sessions can bridge access to protected application routes.
* The application evaluates membership permissions at the API layer before any state mutation can resolve inside Supabase.
* Secure Liveblocks room authentication tokens are issued via \`/api/liveblocks-auth\` only after validating that the user's Clerk ID matches a project member record in the database.

## Starter System Designs

* Prebuilt system blueprints are written as static canvas snapshots stored directly within the codebase repository.
* System templates inject structural metadata directly into the active Liveblocks storage room upon a user's initialization request.
* Template imports can execute immediately during canvas creation or inside an existing editor session.
* Template data structures follow the exact same visual node/edge schema configuration tracking custom colors and element variants.
* Templates are resolved strictly by a local configuration file identifier at import time, requiring zero separate records in the relational database.

## AI Generation Model

### Design Generation

* **Input:** User contextual prompts, project configuration metadata, and current visual canvas layout properties.
* **Execution:** Triggered via an asynchronous call to a durable background function runner powered by Trigger.dev.
* **Output:** Structured node positions, connective edge strings, and navigation paths written directly back into the live collaborative Liveblocks room.

### Spec Generation (The "Transform" Engine)

* **Input:** Serialized markdown maps of the visual canvas nodes, raw text spec sheets, and custom file constraints from project settings.
* **Execution:** Orchestrated securely through a background workflow on Trigger.dev utilizing advanced LLMs (e.g., Claude 3.5 Sonnet / GPT-4o).
* **Output:** Six distinct, validated markdown files (\`.md\`) saved directly to Vercel Blob and linked via relationship pointers in Supabase.

## Invariants

1. API route handlers must never perform inline, long-lived LLM generation calls—all execution blocks are pushed off to background task queues.
2. Lightweight metadata structures and large generated file outputs are completely isolated into independent database and blob layers.
3. User authorization checks and project access validations are enforced strictly at every single mutation boundary.
4. Next.js Client Components are implemented exclusively where real-time Liveblocks syncing or explicit browser interactions require DOM listeners.
5. The document canvas schema rules must maintain absolute parity between empty user boards and pre-configured imported blueprints.`,
    "code-standards.md": `# Code Standards

## General

* Keep modules small and single-purpose.
* Fix root causes—do not layer workarounds.
* Do not mix unrelated concerns in one component or route.
* Respect the system boundaries defined in \`architecture-context.md\`.

## TypeScript

* Strict mode is required throughout the project.
* Avoid \`any\`; use explicit interfaces or narrowly scoped types.
* Validate unknown external input at system boundaries before trusting it.
* Use \`interface\` for object contracts.

## Next.js

* Default to React Server Components.
* Add \`"use client"\` only when the component needs browser interactivity, hooks, or real-time Liveblocks state.
* Keep route handlers focused on a single responsibility.
* Long-running work (like LLM Transformation processing) belongs in background tasks, not in request handlers.

## Styling

* Use CSS custom property tokens defined in \`globals.css\`—no raw Tailwind color classes like \`zinc-*\` or hardcoded hex values.
* Reference tokens through their custom Tailwind utility names: \`bg-base\`, \`bg-sidebar\`, \`text-primary\`, \`bg-brand\`, etc.
* Maintain the border radius scale strictly based on layout depth: \`rounded-md\` for small UI elements, \`rounded-lg\` for cards/project items, and \`rounded-xl\` for primary action buttons/modals.

## API Routes

* Validate and parse request input before any logic runs.
* Enforce Clerk auth and project ownership checks via Supabase before any mutation.
* Return consistent, predictable response shapes.
* Keep route handlers thin—push complexity into shared modules or background tasks.

## Data and Storage

* Project metadata, user memberships, and relationship maps belong in Supabase (PostgreSQL) via Prisma.
* Canvas snapshots, file hierarchies, and generated specs belong in Vercel Blob; Supabase stores only the blob URL reference.
* Do not store large generated markdown content directly in the database.
* Membership role validations (\`ADMIN\`, \`EDITOR\`) are first-class relational data—treat project ownership as verified before any Liveblocks token issuance.

## File Organization

* \`lib/\`—shared infrastructure: Prisma client, Clerk auth helpers, utilities.
* \`trigger/\`—all durable background tasks and AI orchestration workflows.
* \`components/\`—UI composition and Shadcn primitives only; no business logic.
* \`app/api/\`—route handlers for auth tokens, task triggering, and persistence hooks.
* Name files after the responsibility they contain, not the technology.`,
    "ai-workflow-rules.md": `# Development Workflow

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
- If a requirement is missing, add it as an open question in \`progress-tracker.md\` before continuing.

## Protected Foundation Components

Do not modify generated third-party foundation components unless explicitly instructed.

This includes:

- \`components/ui/*\` (shadcn/ui components)
- third-party library internals

These should remain default and reusable.

Project-specific styling, layout changes, and feature logic must be implemented in app-level components instead of modifying foundation components.

Only modify these files when a task explicitly requires it.

## Keeping Docs In Sync

Update the relevant context file whenever implementation changes:

- System architecture or boundaries
- Storage model decisions
- Code conventions or standards
- Feature scope

Progress state must reflect the actual state of the implementation, not the intended state.

## Before Moving To The Next Unit

1. The current unit works end to end within its defined scope.
2. No invariant defined in \`architecture-context.md\` was violated.
3. \`progress-tracker.md\` reflects the completed work.`,
};
