# Architecture Context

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

* `app/api` — Authenticated request handlers: input validation, Clerk authorization checks, task triggering, and immediate persistence.
* `trigger` — Long-running background jobs: AI generation model coordination, prompt compilation, and schema-structured file transformations.
* `lib` — Shared infrastructure: Prisma client instances, Supabase access control helpers, and core serialization utilities.
* `components` — UI composition: canvas layout surfaces, sidebar frames, shadcn dialog instances, and collaborative interactive elements.
* `prisma` — Relational database schema models and generated type client output.

## Storage Model

* **Database**: Metadata, project configurations, collaborator ownership/membership records, and background task execution histories live in Supabase.
* **Vercel Blob**: Heavy-density generated artifacts are stored as static files. Canvas snapshots reside at `canvas/{projectId}.json` and compiled markdown sets sit at `specs/{projectId}/{fileId}.md`.
* Project records, collaborator relationships, and live execution records belong in PostgreSQL.
* Large-scale canvas structures and markdown strings are stored in and retrieved directly from Vercel Blob.
* The database records the unique public Vercel Blob URL reference (`canvasJsonUrl`, `filePath`) as the pointer to the immutable asset.

## Auth and Collaboration Model

* Every project features a designated admin/owner mapped via a unique Clerk user ID (`user_...`).
* Project admins can invite additional team members, extending project-wide write/edit permissions inside Supabase.
* Only authenticated Clerk user sessions can bridge access to protected application routes.
* The application evaluates membership permissions at the API layer before any state mutation can resolve inside Supabase.
* Secure Liveblocks room authentication tokens are issued via `/api/liveblocks-auth` only after validating that the user's Clerk ID matches a project member record in the database.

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
* **Output:** Six distinct, validated markdown files (`.md`) saved directly to Vercel Blob and linked via relationship pointers in Supabase.

## Invariants

1. API route handlers must never perform inline, long-lived LLM generation calls—all execution blocks are pushed off to background task queues.
2. Lightweight metadata structures and large generated file outputs are completely isolated into independent database and blob layers.
3. User authorization checks and project access validations are enforced strictly at every single mutation boundary.
4. Next.js Client Components are implemented exclusively where real-time Liveblocks syncing or explicit browser interactions require DOM listeners.
5. The document canvas schema rules must maintain absolute parity between empty user boards and pre-configured imported blueprints.