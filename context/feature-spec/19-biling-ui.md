
# 19-Billing-Page.md: Billing Dashboard & Subscription Strategy

## 1. Overview
The Billing Page provides users with clear transparency into their current usage, active subscription tier, and subscription-related operations. Because Traceboard leverages **Clerk** as its identity and authentication framework, our infrastructure utilizes Clerk's native **Organizations** feature to manage team structures, permissions, and multi-user billing configurations. 

This document describes the user interface layout, the presentation of the 3 fundamental software plans, and front-end interaction patterns for global account updates.

---

## 2. Infrastructure & Plan Architecture

Account boundaries map directly to the active Clerk session profile state:
- **Individual/Personal Account Space:** Controls individual projects and handles the **Hobby** and **Pro** tiers.
- **Clerk Organization Space:** Triggers when an active Organization workspace is selected from the platform sidebar. Selecting an organization switches the context layout, handling billing parameters directly for the entire team under the **Team/Agency** plan.

### The 3 Subscription Tiers


```

[ Individual User Session ]                  [ Clerk Organization Context ]
│                                                │
├──► Hobby Tier ($0/mo)                          └──► Team/Agency Tier ($100/mo)
└──► Pro Tier (15$/mo)

```

#### 01. Hobby / Free Plan
* **Target Audience:** Solo developers and independent engineers prototyping initial systems.
* **Pricing:** `$0` / Forever Free
* **Front-end Value Proportions:**
  - 1 Active Project Registry Row
  - 1 Active Workspace Canvas View
  - Unrestricted local `traceboard-cli` terminal deployment pipeline

#### 02. Pro Plan
* **Target Audience:** Freelancers, independent product developers, and heavy context engineers.
* **Pricing:** `$15` / month
* **Front-end Value Proportions:**
  - **Unlimited Project Spaces** and infinite canvas generation blocks
  - Higher-priority context parsing throughput for workspace snapshot builds
  - Isolated personal sandbox environments

#### 03. Team / Agency Plan
* **Target Audience:** Modern software engineering agencies, product squads, and distributed development shops.
* **Pricing:** `$100` / month
* **Front-end Value Proportions:**
  - Enforced globally across a chosen **Clerk Organization** anchor
  - **Unlimited Team Members** (unrestricted collaborator seats within the organization)
  - Collective, organization-wide context rules and template injection configurations
  - Unified single billing statement managed via organization administration roles

---

## 3. Front-End Interface Layout Specification

The Billing dashboard uses a dark-themed grid layout matching the main Traceboard workspace design patterns. It is split structurally into three content zones:

### Zone A: Current Subscription Summary Hero Card
Positioned at the top of the interface layout view, this container presents the user with an explicit summary of their active operational footprint:
- **Active Plan Badge:** Displays a pill-styled badge indicator matching the active state text (`Hobby`, `Pro`, or `Team/Agency`).
- **Context Scope Text:** Indicates whether the current active billing tier belongs to the user’s personal account configuration or is attached to a specific *Clerk Organization* workspace.
- **Usage Progress Gauges:** Renders progress meters showing active utilization counts (e.g., Projects Used: `1 / 1` for Hobby tier with a highlighted danger state warning, or an infinite indicator line for Pro and Team configurations).

### Zone B: Interactive Plans Matrix (3-Column Grid Layout)
The core of the interface consists of three sleek, side-by-side product cards designed to handle tier mutations:

1. **Card Layout Structure:**
   - **Header:** Plan tier text styling (`Hobby`, `Pro`, `Team/Agency`) accompanied by a bold typographic price readout layout.
   - **Body Matrix:** A vertical checklist row mapping the value propositions and system constraints. Unlocked features display an emerald checkmark, while locked system components show faded gray styling.
   - **Action Button Anchor:** - Renders a disabled **`Current Plan`** button styling if the card matches the user's active configuration state.
     - Renders an action block labeled **`Upgrade to Pro`** or **`Upgrade Team Workspace`** depending on account context.
     - Clicking these triggers Clerk’s unified organization configuration models or securely passes active billing metadata arrays over to our checkout gateway portal hooks.

2. **Visual Focus Engine:**
   - When an organization workspace is active in the global platform state, the *Hobby* and *Pro* columns render with reduced opacity layers, guiding administrative focus directly to the **Team/Agency** card.
   - Conversely, when working within a personal user profile workspace context, the *Team/Agency* upgrade action dynamically alerts the user to create or select a *Clerk Organization* to unlock enterprise-tier pricing.

### Zone C: Billing History Ledger Table
Located at the bottom of the layout view interface, this presents a clean, linear grid summarizing past payment actions:
- **Columns:** Contains data fields for `Invoice ID`, `Billing Date`, `Amount (USD)`, and `Payment Status`.
- **Portal Entry Anchor:** Provides an external reference action button labeled **`Manage Invoices & Payment Methods`**. Clicking this safely routes users straight into the customer self-service billing billing portal UI to handle credit card vault updates or update company tax information.

## In scope
- making the UI of a biling system as described
## out of scope
- building a biling system
```