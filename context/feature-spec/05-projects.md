
# 05-Projects

Read the `AGENTS.md` file before starting.

We need to implement the project management layer for the application. This includes building the underlying server actions to create and delete projects, rewriting the persistent navigation sidebar to display a clean list of projects instead of the previous tabs, and handling layout state toggling when inside an active project workspace.

## Database Operations (Server Actions)

Create `app/actions/projects.ts` to process backend mutations safely using Prisma.

### Requirements:

1. **`createProject(name: string)`**:
* Authenticate the request via Clerk's `auth()` helper. Throw a `401 Unauthorized` error if the session is invalid.
* Generate a new database record in the `Project` model with the provided name, marking the current `userId` as the creator/owner.
* Trigger a Next.js `revalidatePath('/dashboard')` or equivalent fallback hook to clear the client-side data cache instantly.


2. **`deleteProject(projectId: string)`**:
* Verify the authenticated user is the project owner or has `ADMIN` clearance inside the `ProjectMember` relational model.
* Delete the corresponding project container record. Ensure cascade rules handle removing downstream assets.
* Run a path cache revalidation and cleanly trigger a redirect sequence to return the user to the fallback main root view if they were currently viewing the deleted project.



## Sidebar Redesign & Simplification

Modify your global layout sidebar component to streamline the navigation hierarchy.

### Requirements:

1. **Remove Tab Matrix:** Strip out all previous navigation tab panels (e.g., settings, templates, analytics). The sidebar must now function purely as a dedicated **Project Navigator**.
2. **Project List Injection:** Fetch all projects where the authenticated user is the owner or active collaborator, and map them vertically as clean text/icon link blocks. Clicking a project navigates the user directly to `/workspace/[projectId]` (Option B layout flow).
3. **Creation Button Placement:** Retain the "Create New Project" button exactly where it is currently placed in your layout UI hierarchy. Wire it up to trigger a clean modal or inline input field that executes the `createProject` server action.
4. **Active State Highlight:** Add a conditional styling rule that checks the current path using `usePathname()`. If the user is inside a project's workspace, that project's link block must light up with the application's custom active boundary color.

## Workspace Layout Expansion & Sidebar Collapsibility

Update the root workspace dynamic layout structure (`app/workspace/[projectId]/layout.tsx`).

### Requirements:

1. **Responsive State Control:** Implement a client-side state toggle (`isOpen`, `setIsOpen`) using React context or a local state hook to manage sidebar visibility.
2. **Minimized Mode:** When a user initializes or views an active workspace page (`/workspace/[projectId]`), the navigation sidebar must default to a **minimized/collapsed state** to maximize screen real estate for the canvas element.
3. **Trigger Bars Toggle:** Place a subtle three-bars hamburger menu button (`Menu` icon) at the top left of the workspace header grid framework. Clicking this button must smoothly toggle the sidebar's open/close viewport state using a clean CSS transition sheet.

## Final Checklist:

1. Clicking the creation interface spawns a valid new project container record directly within Supabase, and it immediately renders in the sidebar list without requiring a manual page reload.
2. Clicking the delete icon on a project item safely wipes it out and reroutes the user cleanly if they were currently occupying that space.
3. Entering any route under `/workspace/[projectId]` auto-collapses the sidebar, and clicking the hamburger icon pulls it back into view without shifting layout alignments.
4. Compilation concludes with 100% type safety and zero structural errors.