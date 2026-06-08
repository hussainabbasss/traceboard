# 14-Voice-Connect

Read `AGENTS.md` before starting.

Implement a real-time, low-latency spatial audio connection layer within the multiplayer canvas workspace. This subsystem allows collaborative teams to open multi-user voice channels inside an active workspace session, displaying live speaker states using authenticated profile avatars managed by Clerk.

---

## 1. Subsystem Architecture & Identity Loop

The audio connection module relies on a decoupled real-time state engine. Liveblocks manages the room connection states and presence tokens, while Clerk securely provides the user profile metadata (avatars, names) on the frontend layer.

```text
+-----------------------+              +------------------------+              +-----------------------+
|  Clerk Auth Session   |              |   Liveblocks Presence  |              | WebRTC Voice Mesh     |
| (Provides User Avatars|  ========>>> |  (Tracks Who Is Live   |  ========>>> | (Handles Low-Latency  |
|  & Target Display Name|              |   In Audio Channel)    |              |  Audio Stream States) |
+-----------------------+              +------------------------+              +-----------------------+

```

---

## 2. Shared Types & Presence Schema (`types/voice.ts`)

The active voice status must be registered inside the room's global presence interface tracking. Every peer streaming inside the channel maps to a strict metadata structural layout:

```typescript
export interface VoiceParticipant {
  userId: string;
  name: string;
  avatarUrl: string;
  isMuted: boolean;
  isSpeaking: boolean;
}

// Extended tracking properties inside your Liveblocks Presence map
export type WorkspacePresence = {
  cursor: { x: number; y: number } | null;
  voiceState: {
    isJoined: boolean;
    isMuted: boolean;
    isSpeaking: boolean;
  } | null;
};

```

---

## 3. UI Presentation Layer & Token Constraints

### A. The Action Floating Blueprint

* Implement a dedicated floating control layout badge positioned in the workspace top-right action boundary row.
* **The Dormant State:** Displays a single high-contrast action trigger button labeled **"Connect Voice"** along with a standard microphone outline icon.
* **The Active State:** Upon connection initialization, the button shifts into a multi-state button group showing an explicit **"Mute"** selector (with a conditional strike-through line transformation) and a red **"Leave Call"** button option.

### B. The Live Call Participant HUD

Directly adjacent to the control buttons, render a horizontal stacked row of user profile avatars fetched from Clerk:

* **Avatar Extraction:** Access the active user profiles using Clerk's frontend layer hooks (`user.imageUrl`, `user.fullName`).
* **The Speaking Border Invariant:** Wrap every visible layout avatar image block inside a fixed CSS status ring helper tracking live speech data parameters:
* **User is Speaking:** Render a thick glowing animated border using custom property tokens: `ring-2 ring-brand animate-pulse`.
* **User is Muted:** Overlay a absolute positioned mini mic-off icon indicator on the lower quadrant corner of that user's specific avatar footprint.



---

## 4. API & WebRTC Implementation Boundaries

* **No Server-Side Audio Caching:** No raw binary audio payload blocks or voice capture stream tracks may route through or reside inside your Next.js request routers or Supabase instances. Audio tracks are strictly ephemeral and stream peer-to-peer using Client-side WebRTC context configurations.
* **Authentication Tokens:** Before initializing the voice channel handshakes, use your existing `/api/liveblocks-auth` framework route to verify user token authentication permissions and confirm project group ownership definitions.

---

## Final Verification Checklist:

1. Clicking the workspace voice connection action initializes the local client microphone capture loop safely without throwing unhandled layout page crashes.
2. User profile avatars render crisp image paths derived directly from authenticated Clerk session records.
3. Toggling local mute operations instantly switches your corresponding avatar icon mute layer status visibility while correctly updating state variables across connected peer systems.
4. Colors and component depths maintain absolute harmony with the existing platform layout constraints (`rounded-lg` blocks, high contrast borders).