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