
# 13-Cli-Sync

Read `AGENTS.md` before starting.

Implement a developer-focused, high-fidelity Command Line Interface (CLI) packaged executable named `traceboard`. The CLI connects a developer's local terminal workspace directly to their cloud platform account, fetches their visual project configurations, and provisions a structured context directory containing 6 specialized markdown blueprint specification files.

---

## 1. CLI Execution Workflow & Interaction Design

The interface must be implemented using `@clack/prompts` to deliver an elegant, interactive terminal user experience featuring custom up/down arrow selections and animated spinners.

### Command 1: Global Installation

```bash
npm install -g traceboard

```

* **Binary Mapping:** Ensure the `package.json` exposes the `"bin"` map cleanly so the `traceboard` keyword is accessible globally across the system environment.

### Command 2: Authentication Loop

```bash
traceboard login

```

1. **Interactive Intro:** Start the sequence using Clack’s `intro()` component.
2. **Local Loopback Server:** Instantly spin up a temporary, ephemeral HTTP loopback server on an available local port (e.g., `http://localhost:3000` or a dynamic fallback port).
3. **Browser Handshake:** Programmatically open the central authentication URL (`https://traceboard.app/cli-auth?port=3000`) using the `open` library.
4. **Token Capture & Storage:** Once the user successfully authenticates on the web browser console, the web app redirects a secure JWT access token back to the local loopback server listener.
5. **Secure Local Persistence:** The CLI writes this token securely to the operating system's global user configuration directory path: `~/.config/traceboard/config.json`. Once written, kill the loopback process cleanly.

### Command 3: Project Synchronization Menu

```bash
traceboard init

```

1. **Token Validation:** Check for the existence of the token in `~/.config/traceboard/config.json`. If missing, abort the process and output a clean error warning: `✖ Please run "traceboard login" first.` using Clack's `note()` elements.
2. **Active Workspace Fetching:** Issue an authorized `GET` request to the backend API (`https://traceboard.app/api/cli/workspaces`) passing the bearer token to retrieve a JSON array of all active workspaces owned by or shared with the authenticated user profile.
3. **Interactive Menu Selection:** Utilize Clack’s `select()` prompt layout to render the retrieved collection. The user must navigate using up/down arrow keys with visual focus states matching this design structure:
```text
│  Select the Traceboard workspace to link to this project:
│  
🌐 medzah-bom-explorer
●  shahkar-ecommerce-store
○  aura-council-mun-portal
○  personal-dev-canvas

```


4. **Compilation Spinner:** Upon choosing a workspace, initialize Clack’s `spinner()` component to mask the network latency while fetching the compiled context payloads:
```text
⏳ Connecting to cloud schema and compiling context layers...

```



---

## 2. Target File Scaffolding Grid

Once the backend API yields the workspace package, the CLI must target the developer's current local executing path (`process.cwd()`), generate a root directory named `context/` if it does not already exist, and synchronously populate it with these 6 explicit markdown files:

### A. Dynamic Context Components (Fetched via Web API)

* **`context/project-overview.md`**
* *Contents:* High-level product definition, primary business goals, feature requirements matrices, and project scope boundaries.


* **`context/roadmap.md`**
* *Contents:* Step-by-step feature release checklists, development phases, remaining task arrays, and tracking metrics.


* **`context/ui-context.md`**
* *Contents:* Theme design guidelines, color palettes (purple, black, white), typography specs, workspace canvas interaction paradigms, and reusable component library conventions.



### B. Static Infrastructure Components (Injected Directly from CLI Constants)

* **`context/architecture-context.md`**
* *Contents:* System topology blueprint (Next.js, Supabase, Vercel Blob, Trigger.dev), subsystem execution boundaries, data persistence mapping strategies, and platform architectural invariants.


* **`context/code-standards.md`**
* *Contents:* Complete implementation syntax rules, absolute code quality protocols, Next.js Server Component declarations, CSS property variable constraints, strict Supabase storage maps, and file organization grids.


* **`context/ai-workflow-rules.md`**
* *Contents:* Comprehensive development workflow guidelines, increment-driven scoping protocols, task splitting metrics, missing requirement exception handlers, and doc-sync requirements.



---

## Final Verification Checklist:

1. Interactive arrow navigation controls track cleanly using Clack without native shell rendering bugs or line duplication.
2. If the `context/` directory or any individual target markdown specification files already exist locally, the CLI cleanly and safely overwrites them with the newest compilation stream fetched from the cloud.
3. The local loopback web server instances close cleanly immediately after catching the auth credential token, avoiding port hanging or dangling processes.
4. Upon successful generation of all 6 files, the process ends with a standard shell success code (`exit 0`) and triggers Clack’s `outro()` success element:
```text
🎉 Context directory synchronized. Ready for AI prompt optimization!

```