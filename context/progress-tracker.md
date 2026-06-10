# Progress Tracker

Update this file whenever the current phase, active feature, or implementation state changes.

## Current Phase

- Workspace Document Experience

## Current Goal

- Canvas template import from static blueprints
- Trigger.dev AI design generation writing back to Liveblocks canvas storage

## Completed

- Project scaffolding (Next.js 16, Tailwind CSS 4, TypeScript)
- **01 Design System** — shadcn/ui initialized (base-nova), lucide-react, `cn()` util, dark theme tokens in `globals.css`, Button, Card, Dialog, Input, Tabs, Textarea, ScrollArea
- **02 Editor** — `editor-navbar.tsx`, `project-sidebar.tsx`, `editor-shell.tsx`, `editor-dialog.tsx`, DropdownMenu, Clerk UserButton + middleware, Prisma `Project` model + `getProjectsForCurrentUser()`
- **03 Auth** — `.env.local` Clerk keys + redirect URLs, route-protected `middleware.ts`, themed `ClerkProvider`, `lib/auth-helpers.ts` (`validateUserSession`), sign-in/sign-up pages, `/workspace` route
- **04 Database Connection** — `lib/db.ts` (global Prisma singleton, dev query/info/warn logging), Prisma schema (`User`, `Project`, `ProjectMember`, `TransformationRule`), `directUrl` datasource, `db:push` script, `lib/projects.ts` migrated to `db` import
- **05 Projects** — `app/actions/projects.ts` (`createProject`, `deleteProject`), collaborator-aware `lib/projects.ts`, project-only sidebar with create/delete wiring, `SidebarProvider` + overlay collapse in `app/workspace/[projectId]/layout.tsx`, route groups for `/workspace` vs project workspace
- **06 Liveblocks** — `lib/liveblocks.ts` (`useRoom`, `useMyPresence`, `useOthers`), `/api/liveblocks-auth` (Clerk + `projectMember`/owner clearance), `WorkspaceRoomProvider` + `ClientSideSuspense`, `workspace-canvas.tsx` collaborative cursors
- **07 Workspace Tabs** — Prisma `Document` + `WorkspaceState`, `app/actions/workspace.ts` (`createWorkspaceAsset`, `closeTab`, `setActiveTab`, `updateAssetTitle`), `lib/workspace.ts`, tab bar with inline creation dropdown + optimistic tab inserts + double-click rename, BlockNote block editor with slash commands + debounced JSON persistence, metadata-only tab queries with Suspense document loading, navbar plus removed, state persists per user per project
- **08 Peers** — settings gear relocated to tab strip; collaboration dialog (Collaborators invite via `inviteUserToProject`, member list, workspace preference toggles); `@liveblocks/react-blocknote` Yjs sync per document room; shared project-room cursors on canvas + editor; Liveblocks anchored/floating comment threads with `MessageSquare` selection trigger; `Switch` UI primitive + `lib/workspace-preferences.tsx`
- **09 Canvas** — SVG drawing board with pan/zoom dotted grid (`canvas-board.tsx`), per-canvas `DocumentRoomProvider` + Liveblocks Storage (`shapes`, `links`, `strokes` on `WorkspaceStorage`), floating left toolbox (square, parallelogram, linker, pen), Manhattan linker routing (`lib/canvas-routing.ts`), anchor snap connections, double-click inline text, Backspace/Delete removal with orphan link cleanup, peer drag name badges via `draggingShapeId` presence
- **10 Context Settings Engine** — `lib/context-config.ts` (defaults, progress-tracker template, roadmap parser), `app/actions/context-config.ts` (get/save/initialize), Context Configuration tab in project settings with 5 editable directive fields, `TransformationRule` persistence, static `progress-tracker.md` reset + dynamic `roadmap.md` generation on save, Liveblocks `CONTEXT_CONFIG_UPDATED` broadcast sync via `use-context-config-sync.ts`, context config initialized on project creation
- **11 UI (Landing)** — Public scrollytelling landing at `/` (no auth redirect); glassmorphism `LandingNav` with auth-aware Docs/Log in/Sign up routing; GSAP `ScrollTrigger` scroll-linked 3D scene (`components/landing/`*) with CSS narrative fallback + optional `NEXT_PUBLIC_SPLINE_SCENE_URL` Spline canvas; four narrative blocks (hero, multiplayer, context engine, editor hand-off); copyable `npm i -g traceboard` terminal block; `/docs` quick-start page; middleware public routes for `/` and `/docs`
- **12 Context Generation** — `lib/generate-context.ts` (Gemini `gemini-2.5-flash` single-pass delimiter parsing, project-name-aware prompt that forbids Traceboard/platform content, neutral UI boilerplate), `lib/serialize-canvas.ts`, `lib/serialize-documents.ts` (BlockNote JSON → markdown), `lib/fetch-project-canvas.ts` (Liveblocks Node canvas read), `lib/fetch-project-documents.ts` (Prisma `DOCUMENT` content), `lib/validate-generation-input.ts` (requires canvas or document content), `lib/static-context-templates.ts`, `lib/project-context-config.ts`, `/api/generate-context` (Clerk auth + project ownership + `project.name`), `context-generation-dialog.tsx` (animated compilation bar, 6-file tabbed preview, per-tab Copy Code, Traceboard CLI callout), **Convert to Context** button in Context Configuration settings tab; requires `GEMINI_API_KEY` in `.env.local`; compiled 6-file output upserts `ContextGenerationSnapshot` (one row per project, replaced on re-generation)
- **14 Voice Connect** — `types/voice.ts` (`VoiceParticipant`, `VoicePresenceState`), Liveblocks project-room `voiceState` presence + `VOICE_SIGNAL` broadcast WebRTC signaling, `lib/voice/webrtc-peer.ts` + `speaking-detector.ts` + `call-sounds.ts` (join ding + leave tone via Web Audio), `use-voice-connect.ts` (P2P mesh, Clerk avatars, mute/speaking sync), `voice-connect-controls.tsx` in workspace tab bar (Connect Voice / Mute / Leave Call + participant avatar HUD)
- **15 Overview UI** — `/workspace` overview dashboard when no project is open: `workspace-overview-dashboard.tsx` (Welcome back header, recent owned-project cards with purple hover, shared-with-me cards with emerald hover + owner badge, dashed empty state for shared section), `getOverviewPersonalProjectsForCurrentUser()` + `getOverviewSharedProjectsForCurrentUser()` in `lib/projects.ts`; unmounts automatically when navigating to `/workspace/[projectId]`
- **16 CLI Auth UI** — `Developer CLI` tab in project settings (`cli-auth-panel.tsx`): Clerk `useUser()` ID as read-only CLI token with password/text eye toggle, copy-to-clipboard + `ToastProvider` success toast, onboarding callout with `npm i -g traceboard-cli` + `traceboard init` via `TerminalCommand`
- **17 Documentation** — `/docs` tabbed documentation page (`documentation-content.tsx`, `docs-illustrations.tsx`): expanded guide covering getting started, projects, collaboration, context engine, CLI auth, and local sync with UI mockup illustrations


## In Progress

- None

## Next Up

- Canvas template import from static blueprints
- Trigger.dev AI design generation writing back to Liveblocks canvas storage

## Open Questions

- None

## Architecture Decisions

- Dark-only theme; no light mode toggle
- shadcn/ui primitives live in `components/ui/`* and remain unmodified after generation
- App design tokens (`bg-base`, `bg-sidebar`, `bg-active`, `bg-brand`, `bg-ai`, `bg-surface`, `border-default`, `text-primary`, `text-secondary`) defined in `globals.css`
- Editor dialog overlay styling composed in `components/editor/editor-dialog.tsx` without modifying `components/ui/dialog.tsx`
- Prisma 6.x with PostgreSQL; project list fetched server-side via `lib/projects.ts`; unified client at `lib/db.ts` (`import { db } from "@/lib/db"`)
- Interactive workspace canvas uses custom SVG + Liveblocks Storage (not React Flow); architecture doc React Flow note deferred until a graph-library migration is chosen
- Context configuration stored in `TransformationRule.promptParams` (files 1–5) and `TransformationRule.styleProperties` (generated `progress-tracker` + `roadmap` artifacts)
- Context generation output stored in `ContextGenerationSnapshot` (6 markdown TEXT columns, `projectId` unique — upserted on each **Convert to Context** run)
- Context generation static files (`code-standards`, `ai-workflow-rules`, `progress-tracker`) are built from user project directives and neutral templates only — never read from the repo `context/` or `context/feature-spec/` directories

## Session Notes

- Design system spec: `context/feature-spec/01-design-system.md`
- Editor spec: `context/feature-spec/02-editor.md`
- `html` root uses `dark` class for shadcn `dark:` variant compatibility; `:root` holds dark token values only (no light theme)
- Set `DATABASE_URL`, `DIRECT_URL`, `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, and `CLERK_SECRET_KEY` in `.env.local` (see `.env.example`); Prisma CLI reads root `.env` for `db:push` / migrate commands
- Auth spec: `context/feature-spec/03-auth.md`
- Landing page (`/`) is public for signed-out users; signed-in users are redirected to `/workspace`; Clerk sign-in/sign-up `fallbackRedirectUrl` is `/workspace` (no `forceRedirectUrl`, so protected-route return URLs are preserved when opening a project)
- Clerk sign-in/sign-up restyled with `@clerk/themes` dark base + high-contrast token colors; sidebar logo "PRD to Code" above Dashboard
- Run `npm run db:push` (or `npx prisma migrate dev`) after setting `DATABASE_URL` + `DIRECT_URL` to sync schema to Supabase
- Database connection spec: `context/feature-spec/04-database-connection.md`
- Projects spec: `context/feature-spec/05-projects.md`
- Liveblocks spec: `context/feature-spec/06-liveblocks.md`; set `LIVEBLOCKS_SECRET_KEY` in `.env.local` (see `.env.example`)
- Workspace tabs spec: `context/feature-spec/07-workspace-tabs.md`; run `npm run db:push` after pulling schema changes for `Document` and `WorkspaceState`
- Document editor uses `@blocknote/core`, `@blocknote/react`, `@blocknote/shadcn`; content stored as BlockNote JSON in `Document.content`
- Peers spec: `context/feature-spec/08-peers.md`; requires `@liveblocks/react-blocknote`, `@liveblocks/yjs`, `@liveblocks/react-ui`, and `yjs`; document rooms use `documentId`, project presence room uses `projectId`; workspace preferences persist in `localStorage` per project
- Shared tab bar uses Liveblocks Storage (`tabs` + `activeTabId`) on the project room with broadcast fallback events; BlockNote remote carets use Liveblocks user `color` + collaboration caret CSS; typing presence via document-room `isTyping` / `typingBlockId` presence fields
- Canvas spec: `context/feature-spec/09-canvas.md`; canvas assets mount `DocumentRoomProvider` with `documentId`; shapes/links/strokes persist in document-room Liveblocks Storage; project-room `CollaboratorCursorsOverlay` still drives multiplayer cursors
- Context settings engine spec: `context/feature-spec/10-conext-setting-engine.md`; roadmap entries parsed from `NN-feature-name` patterns across context directives; file 6 progress tracker is always reset to static headers on save
- Landing UI spec: `context/feature-spec/11-ui.md`; optional Spline scene via `NEXT_PUBLIC_SPLINE_SCENE_URL` in `.env.local`; dependencies `@splinetool/react-spline`, `@splinetool/runtime`, `gsap`
- Landing polish: hero two-column layout with `HeroSidePreview` (fades/blurs out on scroll); eased scene transitions via `scene-easing.ts`; GSAP scrub + rAF lerp for smoother scroll-linked 3D; Launch Workspace CTA removed from hero
- Context generation spec: `context/feature-spec/12-context-generation.md`; set `GEMINI_API_KEY` in `.env.local` (see `.env.example`); static context files (`code-standards`, `ai-workflow-rules`, `progress-tracker`) are injected without LLM calls; dynamic files (`project-overview`, `roadmap`, `ui-context`) use one Gemini completion with delimiter blocks
- CLI sync spec: `context/feature-spec/13-cli-sync.md`; set `CLI_TOKEN_SECRET` in `.env.local`; build CLI with `cd packages/traceboard && npm run build`; local dev: `TRACEBOARD_API_URL=http://localhost:3000 node dist/index.js login`
- Voice connect spec: `context/feature-spec/14-voice-connect.md`; WebRTC audio is client-only P2P (no server audio caching); voice presence + signaling on project Liveblocks room via `/api/liveblocks-auth`
- Overview UI spec: `context/feature-spec/15-overview-UI.md`; `/workspace` renders `WorkspaceOverviewDashboard` with owned vs shared project queries; cards link to `/workspace/[projectId]`
- CLI auth UI spec: `context/feature-spec/16-CLI-auth-implementation.md`; Project Settings → Developer CLI tab exposes Clerk user ID as CLI token; `lib/toast-context.tsx` provides app-wide copy notifications
- Documentation spec: `context/feature-spec/17-documentation.md`; public `/docs` route uses six-tab layout with expanded product guide and inline UI illustrations

