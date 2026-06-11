
# 21-billing-integration.md: End-to-End Billing Integration

## 1. Overview
This document serves as the technical integration manual for Traceboard's subscription management pipeline. By utilizing **Clerk Billing**, subscription states are bound directly to authentication session contexts. This eliminates the need for standalone webhooks or redundant sync tables, allowing the application layer and companion command-line tools to evaluate system access directly through the JWT user session tokens.

---

## 2. Token Architecture & Session Mapping

Clerk dynamically updates and signs the session token claims when plan updates occur via the dashboard billing portals. Access checks parse these claims instantly without hitting the core database repeatedly.

### Cancellation & entitlement lifecycle

When a user cancels a paid subscription, Clerk marks the subscription item as canceled but keeps it entitled until `period_end`. Traceboard resolves entitlements from Clerk Billing subscription items (not stale JWT claims alone):

* **`active`** — full plan benefits apply.
* **`canceling`** — subscription is canceled but the paid period has not ended; benefits remain until `period_end`.
* **`inactive`** — billing period ended or subscription revoked; account falls back to `free_user` and Hobby limits re-apply.

Server enforcement (`createProject`, CLI routes) and client UI (`useBillingPlan`) both use this entitlement resolution so benefits are removed only after the paid month expires.

### Core Plan Key Registries
The following string identifiers match our Clerk configurations exactly:
* **`free_user`**: Personal workspace free tier (capped at 3 maximum active projects).
* **`pro_plan`**: Personal workspace premium tier (unlimited personal projects).
* **`team_agency_plan`**: Clerk Organization tier ($100/mo flat rate, unlimited organization members).

### JWT Claims Extraction Payload
```json
{
  "sub": "user_2Nxxxxxxxxxxxxx",
  "org_id": "org_2Nxxxxxxxxxxxxx",
  "org_role": "org:admin",
  "billing": {
    "plan": "team_org",
    "status": "active"
  }
}

```

---

## 3. Application Enforcement Layers

### Layer A: The Next.js Backend API Guard (Server-Side)

When endpoints are hit (such as creating projects or snapshots), the resource router evaluates active parameters against the target tier boundary:

```typescript
import { auth } from "@clerk/nextjs/server";
import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { userId, orgId, sessionClaims } = await auth();

  if (!userId) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  // Extract Clerk billing information from claims
  const currentPlan = sessionClaims?.billing?.plan || "free_user";
  const planStatus = sessionClaims?.billing?.status || "inactive";

  // Context Rule 1: Enforce Personal Free Tier Constraints
  if (!orgId && currentPlan === "free_user") {
    const personalProjectCount = await prisma.project.count({
      where: { createdByUserId: userId, orgId: null }
    });

    if (personalProjectCount >= 3) {
      return new NextResponse(
        "Hobby tier project limit reached. Upgrade to Pro or deploy a Team Workspace.", 
        { status: 403 }
      );
    }
  }

  // Continue execution for Pro or Team contexts...
}

```

### Layer B: Frontend UI Guardrails & Dashboard Mutators

The application layer adjusts layout state configurations natively across standard components based on workspace variables.

1. **The Project Creation Component:**
* If `!orgId` and local counts equal `3`, the client-side UI swaps the active `+ New Project` button wrapper with a disabled state container:
```tsx
<Button disabled className="bg-zinc-800 text-zinc-500 cursor-not-allowed">
  + New Project (Hobby Limit Reached)
</Button>

```




2. **The Organization Presence Grid:**
* If an organization context is loaded, the Overview page checks the active array size of the organization membership list.
* **Administrators (`org:admin`)** see interactive CRUD anchors to append or strip users.
* **Standard Members (`org:member`)** run on a stripped layout where edit parameters remain hidden.



---

## 4. CLI Token Sync Integration Pipeline (`traceboard-cli`)

Your command-line tool does not require secondary authorization workflows because the CLI authentication token maps straight to the user's secure Clerk user ID string.

```
[ Local CLI: traceboard projects ]
               │
               ▼
   [ API Request to Backend ] ──► Check Clerk Membership Claims
                                           │
                                           ├──► If free_user: Return only personal rows (max 3)
                                           └──► If team_org: Return full organization rows

```

### Database Context Retrieval Payload

When the local user triggers `traceboard projects`, the secure API execution layer runs the following query block inside your Supabase PostgreSQL instance:

```typescript
export async function GET(req: Request) {
  const { userId, orgId, sessionClaims } = await auth();
  const currentPlan = sessionClaims?.billing?.plan || "free_user";

  // If operating under an active paid organization context
  if (orgId && currentPlan === "team_org") {
    const orgProjects = await prisma.project.findMany({
      where: { orgId: orgId },
      orderBy: { updatedAt: 'desc' }
    });
    return NextResponse.json(orgProjects);
  }

  // Fallback to fetching personal projects bound to individual limits
  const personalProjects = await prisma.project.findMany({
    where: { createdByUserId: userId, orgId: null },
    take: currentPlan === "pro_user" ? undefined : 3,
    orderBy: { updatedAt: 'desc' }
  });

  return NextResponse.json(personalProjects);
}

```

---

## 5. Public Portal Redirections

To allow billing lifecycle management (such as updating active payment credentials, processing subscription cancellations, or printing invoice logs), the Billing tab interface references Clerk’s native Account Portal anchors:

```tsx
import { RedirectToBillingPortal } from "@clerk/nextjs";

export default function BillingSettingsPage() {
  return (
    <div className="p-8 bg-zinc-950 text-white">
      <h2 className="text-2xl font-bold mb-4">Subscription Workspace</h2>
      <p className="text-zinc-400 mb-6">Manage billing profiles and invoice structures securely.</p>
      
      {/* Launches Clerk's Stripe/LemonSqueezy customer gateway portal instantly */}
      <button 
        onClick={() => window.location.href = "/user/billing"}
        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 rounded font-medium transition"
      >
        Open Customer Billing Portal
      </button>
    </div>
  );
}

```

```

```