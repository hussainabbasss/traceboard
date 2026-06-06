# 08-Peers

Read the `AGENTS.md` file before starting.

We need to implement project collaboration settings, user invitations, multi-user workspace synchronization (real-time mouse movements and shared text editing), and an inline commenting canvas. We will also relocate the settings gear icon from the global navigation frame down into the tab strip.

## 1. UI Relocation & Collaboration Dialog

Modify the horizontal editor tab strip to house the project settings entry point.

### Requirements:

* **Icon Placement:** Remove the settings gear icon (`Settings`) from the top global navigation header shown in . Reposition it to the far right edge of the horizontal tab strip, keeping it pinned even when multiple document tabs fill the view.
* **Dialog Trigger:** Clicking this gear icon must pop open a modal dialog box (`@/components/ui/dialog`). The dialog must contain two tabs: **"Collaborators"** and **"Workspace Settings"**.

### Settings Dialog Configurations:

1. **Collaborators Tab:**
* Includes an input text field to enter a collaborator's email address and a submit button labeled `"Invite"`.
* Triggers a server action `inviteUserToProject(projectId: string, email: string)` that checks if the user exists in Clerk, maps them to the project via the `ProjectMember` model with an initial role of `EDITOR`, and triggers a cache revalidation.
* Lists current active members below the input field with their system role details.


2. **Workspace Settings Tab (General Accessibility):**
* Provide interactive toggle switches (`@/components/ui/switch`) for standard workspace user preferences:
* **Show Remote Cursors:** Toggles whether other users' real-time mouse movements display on the canvas.
* **Compact Tab Bar:** Decreases the horizontal padding of editor tabs for dense working spaces.
* **Developer Mode Utilities:** Toggles low-level performance telemetry logs in the console.





## 2. Real-Time Collaborative Sync (Liveblocks Extension)

Connect our established Liveblocks room architecture to synchronization channels across the workspace view.

### Requirements:

* **Multiplayer Cursors:** Ensure that when multiple users occupy the same `projectId` room, the absolute-positioned mouse indicator layer tracks across both the interactive canvas engine and the block editor layout viewport.
* **Collaborative Text Editing:** Configure the BlockNote editor instances to bind directly to Liveblocks Yjs-backed text providers. When a user updates a block or inserts text, those specific delta updates must instantly stream to all other clients active on that specific `activeTabId` room without conflicting overrides.

## 3. Real-Time Document Comments System

Add an asynchronous block-level commenting thread system inside documents.

### Requirements:

* **Liveblocks Threads Wrapper:** Wrap the block editor canvas inside a Liveblocks `<CommentsProvider>` or native thread controller infrastructure.
* **Text Selection Trigger:** Allow users to highlight a segment of text inside the document editor or hover beside a structural text block to reveal a comment thread creation trigger button (`MessageSquare`).
* **Thread Rendering:** Render active comment threads using a clean sidebar anchor layout running alongside the text column. Comments must display user metadata strings fetched via our `UserInfo` payload (name, avatar image) alongside timestamps, and must support live markdown body parsing.

## Final Checklist:

1. The global navbar is clean of settings controllers, and the gear icon rests at the right margin of the sub-header tab row.
2. Clicking the gear opens a functional dialog capable of handling mock or real membership invitations alongside multi-toggle accessibility state flags.
3. Multiple parallel windows open on the same document propagate character text updates and block rearrangements synchronously in real-time.
4. Selecting text fragments exposes responsive, active thread dialogs that append comments straight to the live document data tree.
5. All elements compile cleanly with 100% strict TypeScript typing.