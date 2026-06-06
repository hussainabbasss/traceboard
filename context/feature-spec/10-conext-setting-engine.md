

# 010-Context-Settings-Engine

Read `AGENTS.md` before starting.

Replace the temporary configurations inside the Settings route with a dedicated **Context Configuration Engine** interface. This system allows platform users to define custom directives for the 5 fundamental blueprint context files, initializes a strictly empty static template structure for the tracking layer, and automatically generates an isolated feature-mapping roadmap file.

---

## 1. System UI & Layout Strategy

The Context Config view must sit inside a tabbed view or dedicated panel under the workspace settings dashboard.

### Interface Blueprint:

* **The Context Form Matrix:** Provide 5 distinct, high-performance text area components or rich-text block instances mapping strictly to files 1 through 5. Each text field must pre-populate with the system defaults below, but remain completely mutable so users can save customized AI scoping logic directly back to our database.
* **The Default Mapping Standards:**
1. `context/project-overview.md` — Product definition, goals, features, and scope.
2. `context/architecture-context.md` — System structure, boundaries, storage model, and invariants.
3. `context/ui-context.md` — Theme, colors, typography, canvas design, and component conventions.
4. `context/code-standards.md` — Implementation rules and conventions.
5. `context/ai-workflow-rules.md` — Development workflow, scoping rules, and delivery approach.



---

## 2. Static Blueprint Allocation: File 6 (`progress-tracker.md`)

The 6th file tracking progress **must never be generated or modified dynamically by the LLM layout builder engine**. It operates strictly as a static, pre-formatted blueprint file.

### Constraints:

* When a user triggers project creation or saves context updates, instantiate or overwrite `context/progress-tracker.md` to be completely empty of any descriptive content except for the exact structural markdown headers detailed below.

### Output File Baseline (`context/progress-tracker.md`):

```markdown
# Progress Tracker

## Current Phase

## Current Goal

## Completed

## In Progress

## Next Up

## Open Questions

## Architecture Design

## Session Notes

```

---

## 3. Dynamic Generation Rules: `roadmap.md`

When the configuration settings are finalized and saved, the engine must trigger an isolated text parsing action that evaluates the custom scope specified across files 1-5 to output a dynamic file located at the project root named `roadmap.md`.

### Requirements:

* **Format Structure:** The output must display as a sequential, flat list of feature spec identifiers paired with clean, concise, single-sentence implementation descriptions.
* **Format Pattern:**
```markdown
# Project Roadmap

- **01-design-spec**: Implementing the visual token layer, layouts, and style tokens.
- **02-auth-portal**: Integrating Clerk authentication and role session management.
- **03-canvas-board**: Constructing the collaborative infinite grid drawing board.

```



---

## 4. Multi-User Sync & State Control

* **Save State Actions:** Persist changes to the active project context fields using a server action tied to our database layer.
* **Real-Time Notification:** Once the contexts are modified and saved, push a muted global room broadcast state update via Liveblocks so that any active collaborator currently in the workspace has their code or configuration screens updated immediately without manual tab reloads.

---

## Final Checklist:

1. Users can completely view, override, and write down custom parameter prompts for the first 5 context documents inside the dashboard settings view.
2. Saving configuration changes updates the data state, leaves file 6 strictly clean and empty using only the mandatory static header layouts, and writes a neat, single-line-item `roadmap.md`.
3. No compilation anomalies or strict TypeScript rule validations surface across the Next.js execution runtimes.