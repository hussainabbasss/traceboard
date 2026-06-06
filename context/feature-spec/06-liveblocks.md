

# 06-Liveblocks

Read the `AGENTS.md` file before starting.

We need to integrate Liveblocks into our workspace layout to enable real-time multiplayer presence (showing active collaborator cursors and view states) and state synchronization across our canvas boards.

## Liveblocks Environment & Client Setup

Create `lib/liveblocks.ts` to initialize our real-time synchronization hooks.

### Requirements:

1. **Client Initialization:** Install `@liveblocks/client` and `@liveblocks/react`, then initialize the room provider using your private server-side credentials mapped from `process.env.LIVEBLOCKS_SECRET_KEY`.
2. **Custom Hook Exports:** Generate and cleanly export specific real-time state hooks:
* `useRoom`: Exposes low-level access to the active collaborative session.
* `useMyPresence`: Tracks the active user's local real-time visual properties (e.g., cursor coordinates `{ x, y }`, current selected node ID).
* `useOthers`: Returns a list of all other active collaborators currently inside the same workspace room.



## Authentication Route Token Provisioning

Create a Next.js API Route or Server Action at `app/api/liveblocks-auth/route.ts` to issue secure websocket access tokens.

### Requirements:

1. **Session Verification:** Authenticate the incoming request using Clerk's `auth()` and `currentUser()`. Reject anonymous connections with a `401 Unauthorized` status.
2. **User Identity Injection:** Extract the user's information (ID, name, and profile picture avatar url) and pass it into the Liveblocks authorization session builder:
```typescript
const session = liveblocks.prepareSession(user.id, {
  userInfo: {
    name: user.firstName,
    avatar: user.imageUrl,
  }
});

```


3. **Room Clearance Verification:** Before granting connection access, query the Prisma database (`db.projectMember`) to confirm the authenticated user is an authorized collaborator or owner of the target `projectId` room string. If verified, grant full room clearance permissions and return the JSON token payload.

## Workspace Provider Wrapper

Create `app/workspace/[projectId]/_components/room-provider.tsx` to wrap collaborative pages.

### Requirements:

1. **Dynamic Room Mounting:** Construct a client-side component wrapping the workspace interface inside `<RoomProvider id={projectId} initialPresence={{ cursor: null, selectedNodeId: null }}>`.
2. **Loading Suspense Layer:** Nest a `<ClientSideSuspense>` component inside the room manager. Display a clean, dark-themed loading spinner or skeleton wireframe matching our UI palette while the live socket handshake completes.

## Real-Time Presence Implementation

Update the project canvas view layout to display live cursor positions.

### Requirements:

1. **Pointer Event Tracking:** Attach an `onPointerMove` event listener to the primary canvas element viewport wrapper. Stream mouse coordinates translated relative to the element bounding container up via `useMyPresence({ cursor: { x, y } })`. Clear the coordinate data on `onPointerLeave` (`useMyPresence({ cursor: null })`).
2. **Collaborator Cursor Rendering:** Map over the active user matrix fetched from `useOthers()`. For each peer connection containing a non-null cursor object, render a absolute-positioned svg cursor element accompanied by a small floating label displaying their `userInfo.name`.

## Final Checklist:

1. Opening the workspace paths inside multiple detached browser tabs or incognito windows establishes independent parallel sockets without authorization collision.
2. Moving a cursor inside one tab instantly paints smooth, real-time responsive cursor elements across all other viewing frames.
3. Terminating a session drops the collaborative cursor tracking layout instantly without breaking page UI positions.
4. Type compilations resolve cleanly without unhandled parameters or missing environment variables.