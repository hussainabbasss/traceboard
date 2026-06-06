# 07-Workspace-Tabs

Read the `AGENTS.md` file before starting.

We need to implement a dynamic, multi-tab layout layer within the workspace view. This system will function similarly to a modern IDE text editor, allowing users to open, track, switch between, and close multiple workspace views (documents or canvases) concurrently. The active and open tab states must persist across page reloads via database tracking.

## Database Schema Enhancements

Update `prisma/schema.prisma` to manage document entities and track open tab states per user.

### Requirements:

1. **Document Model:** Create a `Document` table linked to a `Project`. It must contain an auto-generated ID, a `title` string, a `type` enum (`DOCUMENT`, `CANVAS`), a content text field, and timestamps.
2. **WorkspaceState Model:** Create a tracking table to persist user-specific workspace layout states:
* Fields: `id`, `userId` (Clerk ID), `projectId` (relation to Project), `openTabIds` (String array scalar `String[]` to track open Document IDs in order), and `activeTabId` (String pointer to the currently viewed Document ID).
* Ensure a unique composite index constraints block is configured across `[userId, projectId]`.



## Data Access & Mutations (Server Actions)

Create or update actions inside `app/actions/workspace.ts`.

### Requirements:

1. **`createWorkspaceAsset(projectId: string, type: 'DOCUMENT' | 'CANVAS')`**:
* Authenticate via Clerk. Verify project authorization rules.
* Insert a new `Document` record with a default title (e.g., `"Untitled Document"` or `"Untitled Canvas"`).
* Automatically append the new asset's ID to the user's `openTabIds` array in `WorkspaceState` and update `activeTabId` to point directly to it. Revalidate the workspace path.


2. **`closeTab(projectId: string, assetId: string)`**:
* Remove the target `assetId` from the user's `openTabIds` array in `WorkspaceState`.
* If the closed tab was the active tab, dynamically re-assign `activeTabId` to the adjacent tab in the remaining array index list, or set it to `null` if no tabs remain open.


3. **`setActiveTab(projectId: string, assetId: string)`**:
* Mutate the `activeTabId` field for the user's project session state.



## Tab Bar Interface Architecture

Modify `app/workspace/[projectId]/page.tsx` and create an editor-style horizontal tab bar running below the primary top navigation header shell.

### Requirements:

1. **Layout Positioning:** Move the primary workspace actions button matrix. Remove the blue plus icon from the top global navbar and embed a unified creation button directly inline on the **left side** of the horizontal tab strip, immediately preceding the open tab list.
2. **Creation Context Menu Dropdown:** Clicking the newly positioned inline plus icon must trigger a clean, accessible dropdown overlay featuring two explicit options:
* **Create Document:** Executes `createWorkspaceAsset` with type `DOCUMENT`.
* **Create Canvas:** Executes `createWorkspaceAsset` with type `CANVAS`.


3. **Tab Item Element Rendering:** Iterate through the tracked array list fetched from the database `openTabIds` joined metadata:
* **Visual Assets:** Render each tab item containing the asset's specific icon indicator (`FileText` for documents, `Layout` or `Sparkles` for canvases), the resource name string, and a close interaction hit block (an inline `X` close icon button on the right edge).
* **Action Mechanics:** Clicking the tab background invokes `setActiveTab`. Clicking the nested `X` icon triggers `closeTab` exclusively without bubbling selection events.
* **Conditional Focus Styling:** Apply an active border highlights engine matching our workspace palette to distinguish the currently selected active tab panel from background tabs.



## Dynamic Content View Matrix

Update the primary workspace container view component.

### Requirements:

1. **Conditional View Swapping:** Evaluate the active focused tab node configuration type loaded via server props:
* If `activeTabId` points to an asset typed as `CANVAS`, swap in the interactive real-time node editor layout canvas workspace.
* If the asset type corresponds to `DOCUMENT`, render a high-performance markdown text editor sheet configuration tracking against the document database content buffer.
* If no tabs remain open (`openTabIds` is empty), project a dark minimalist fallback placeholder surface instructing the user to select or generate a workspace asset via the inline creation drop container.



## Final Checklist:

1. Creating a document or canvas immediately instantiates database references and populates a new tab item inline next to the plus controller.
2. Performing a hard window refresh preserves the exact order of open tabs and retains active view state focus seamlessly.
3. Clicking the cross icon on a tab item safely removes its visibility tracking and smoothly updates the display to the neighboring file view without UI flashing.
4. Total component construction compiles cleanly with full type verification and zero layout shifts.