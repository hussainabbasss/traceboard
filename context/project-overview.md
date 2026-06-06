

# Project Overview: PRD-to-Code-Context Engine

### Overview

This platform is a collaborative, multi-tenant workspace designed for software development teams to turn unstructured brainstorming data and visual routing maps into highly structured, AI-ready markdown context files (`.md`). By bridges the gap between chaotic product requirement dumps and the clean context systems required by modern AI IDEs (like Cursor and Windsurf), the application optimizes AI code-generation accuracy and eliminates manual context scaffolding.

### Goals

* Eliminate manual creation of AI priming files (`code-standards.md`, `ui-context.md`, etc.) for engineering teams.
* Provide a single, real-time workspace that natively unifies visual application workflows with granular technical notes.
* Enforce project-wide architectural guardrails that control how an LLM interprets and writes system requirements.
* Offer a seamless, fast onboarding system utilizing secure invitation management for multi-user project spaces.

### Core User Flow

1. **Authentication & Sign-up:** The user authenticates securely via Clerk and lands on their personal project dashboard.
2. **Project Creation & Member Inviting:** The Admin creates a new project container and sends direct email invitation links to team members.
3. **Workspace Configuration:** Invited members access the split-pane workspace to build a layout topology map (left canvas) while simultaneously dumping raw product specifications (right editor).
4. **Setting Constraints:** The Admin or authorized editors configure strict project-wide rules detailing explicitly what details each target markdown file should include or ignore.
5. **Context Transformation:** The user clicks the "Transform" icon, triggering a background compilation that converts the raw text and visual edges into six fully structured markdown files using a high-context LLM.
6. **Context Export:** The team previews the generated `.md` files side-by-side or exports them directly via a downloaded `.zip` file into their local codebase.

### Features

#### Split-Pane Collaborative Workspace

* Features a dual-layout screen splitting a visual graph canvas (left) and an unstructured text block editor (right).
* Leverages Liveblocks Storage (`LiveMap` and `LiveList`) to ensure multi-user node dragging and typing synchronizes with sub-100ms real-time latency.
* Employs ephemeral cursor tracking and component-focused re-rendering to display live user presence without degrading browser canvas performance.

#### Visual Workflow Editor (Flow Canvas)

* Powered by React Flow, enabling users to easily drag, drop, and label square nodes representing independent application screens.
* Allows drawing direct connective arrows between nodes to explicitly map out user navigation pathways and routing flows.
* Automatically serializes the entire geometric node map into a clean, flat markdown text hierarchy readable by an LLM orchestration layer.

#### Project-Wide Rules Engine

* Provides a dedicated settings interface for Admins to inject personalized coding style definitions and structural preferences.
* Stores targeted inclusion and exclusion rules mapping directly to each of the six standard output files.
* Dynamically concatenates user-defined rules into the primary LLM system instructions to enforce strict output compliance.

#### AI AI-Transformation Pipeline

* Utilizes a highly capable LLM (e.g., Claude 3.5 Sonnet / GPT-4o) via a protected Next.js API route to parse mixed workspace inputs.
* Implements a strict JSON schema structure to completely guarantee zero formatting anomalies or missing parameters upon output delivery.
* Batches database writes using debounced sync triggers, preventing frequent button clicks from overloading the primary database architecture.

### Scope

#### In-Scope

* Clerk-based identity provisioning matching individual user-to-project access control schemas.
* Real-time collaborative syncing of workflow canvas coordinates, text states, and individual mouse cursors.
* Compiling visual and text workspaces into exactly 6 distinct files: `ai-workflow-rules.md`, `architecture-context.md`, `code-standards.md`, `progress-tracker.md`, `project-overview.md`, and `ui-context.md` and also genereating a `plan.md` which includes the step by step feature which needs to be built. 
* Compressing completed markdown generations into immediate client-side `.zip` bundle downloads.

#### Out-of-Scope

* **Billing and Subscription Plans:** No native payment gateway processing (e.g., Stripe) or premium tier walls.
* **Enterprise Identity Management:** No SAML single sign-on, advanced RBAC groupings, or audit logging frameworks.
* **Automatic Code Generation:** The system strictly exports documentation files (`.md`); it does not generate production code files or build repository boilerplate.
* **Live App Deployment:** No hosting, sandbox previewing, or live server execution of the mapped architecture pathways.

### Success Criteria

* **Perfect Data Synchronization:** Zero state collisions or overwrites when multiple active users modify the canvas graph or document pane concurrently.
* **Strict Schema Compliance:** 100% of successful "Transform" requests return exactly six correctly named markdown outputs inside the validated payload structure.
* **Fast Export Response:** The time elapsed from hitting the "Transform" button to receiving the compiled file preview stays under 10 seconds for typical inputs.
* **Bulletproof Authorization:** Absolute asset isolation ensuring non-members are completely restricted from fetching room authentication tokens or reading database rows.