Here is your structured specification file for the Organization workflow. You can save this directly as `20-organization.md`.

```markdown
# 20-organization.md: Clerk Organizations & Team Workspaces

## 1. Overview
This document outlines the visual layout, structural requirements, and front-end state logic for **Clerk Organizations** within Traceboard. When a user creates or switches to an Organization context, the workspace transforms from an isolated personal sandbox into a shared corporate hub. 

---

## 2. Updated Hobby Plan Threshold
To allow for broader evaluation and sandbox flexibility, the system threshold for the individual **Hobby Plan** has been updated:
* **Hobby / Free Plan Limit:** Elevated to **3 Active Project Spaces** (up from 1).
* **Enforcement:** Once a personal account reaches 3 active rows in the `Project` database table, the `+ New Project` button disables, displaying an inline tooltip routing the user to the Pro upgrade layout.

---

## 3. Organization Workspace: Overview Page UI

When an organization context is active, the Workspace Overview page (`/workspace`) dynamically reconfigures its header and asset layouts to emphasize team ownership.

### Component A: Organization Identity Header
- **Dynamic Brand Mark:** The standard personal avatar icon is replaced by the official **Organization Logo** uploaded via Clerk.
- **Fallbacks:** If no brand image is uploaded, it defaults to a clean SVG circle filled with a geometric color block and the organization's initials.
- **Context Metadata:** The workspace subtitle shifts from "Personal Space" to "Organization Workspace • Team Environment".

### Component B: Team Roster Layout (`/workspace` Sidebar or Right Panel)
An active roster tracks all current collaborators mapped to the selected Clerk Organization. To maximize screen real estate, it utilizes an adaptive layout:


```

[ Org Logo ]  Traceboard Team Workspace
└─ Roster: [AVATAR] [AVATAR] [AVATAR] [ +2 More ▼ ]

```

1. **The 4-Member Inline Limit:**
   - If the organization contains **4 or fewer members**, their individual circular profile avatars (with Clerk-hosted presence images) render side-by-side in a horizontal row.
   - Hovering over any avatar displays a tooltip with their name, email, and security role boundary (`Admin` or `Member`).

2. **The Dropdown Toggle Overlap (> 4 Members):**
   - If the roster scales to **5 or more members**, the interface locks the first 3 avatars inline.
   - The 4th element renders as an interactive interactive counter block: `[ +X More ▼ ]` (where X is the remaining member count).
   - Clicking this counter opens a minimal, absolute-positioned dropdown menu that lists the rest of the team cleanly in a scrollable container, keeping the primary workspace canvas compact.

3. **Role-Based Access Controls (RBAC):**
   - **Visibility:** The entire team section is visible to **all members** of the organization.
   - **Editing Capabilities:** Management triggers (such as `Invite Member`, `Change Role`, or `Remove User`) only render inside the UI if the current user holds the **`org:admin`** role in the active Clerk session. Standard members see a read-only matrix.

---

## 4. Landing Page `/pricing` Component Section

For anonymous or landing page traffic hitting the public marketing site (`/pricing`), the 3 tiers are summarized in a high-conversion, responsive table component designed to channel traffic directly into your Clerk onboarding flows.

### Public Pricing Front-End Matrix


```

┌───────────────────────────┬───────────────────────────┬───────────────────────────┐
│        HOBBY / FREE       │            PRO            │       TEAM / AGENCY       │
│           $0 /mo          │        $15 - $19 /mo      │           $100 /mo        │
├───────────────────────────┼───────────────────────────┼───────────────────────────┤
│ ├─ 3 Active Projects      │ ├─ Unlimited Projects     │ ├─ Unified Org Workspace  │
│ ├─ 1 Active Canvas View   │ ├─ Infinite Canvases      │ ├─ Unlimited Team Members │
│ ├─ Full CLI Sync Pipeline │ ├─ Priority AI Throughput │ ├─ Shared Context Masters │
│                           │                           │                           │
│     [ Get Started ]       │     [ Go Pro Today ]      │     [ Deploy Team ]       │
└───────────────────────────┴───────────────────────────┴───────────────────────────┘

```

#### The Action Call-to-Actions (CTAs) Loop:
* Clicking **`Get Started`** redirects the anonymous browser instantly to `/sign-up`, pre-populating the URL callback parameters to drop them into a personal Free workspace.
* Clicking **`Go Pro Today`** or **`Deploy Team`** initiates the same Clerk sign-up workflow, but triggers a front-end router flag that opens up the Stripe checkout link or Clerk Organization configuration modal immediately upon successful account creation.

```

