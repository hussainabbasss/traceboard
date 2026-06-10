We need to add a new section in the Project Settings page of our Next.js application so users can copy their API/Auth key to use with our new `traceboard-cli` tool.

### Context & Technical Stack
- Authentication: Clerk
- Database ORM: Prisma (PostgreSQL)
- Database/Backend Platform: Supabase / Next.js App Router
- User Schema: The user ID (User.id) maps directly to the Clerk User ID.

### Objective
Create a "Developer CLI" tab or section inside the existing Project Settings view that securely exposes the logged-in user's Clerk ID as their CLI token.

---

### Scope of Work

#### IN SCOPE:
1. UI Tab/Section Integration: Integrate a new "Developer" or "CLI" tab/card matching our existing project settings layout using Tailwind CSS.
   - Text Details: Title: "CLI Authentication Token" | Subtitle: "Use this token to authenticate your local workspace via the traceboard-cli."
2. Token Visual State:
   - Retrieve the current logged-in user's ID via Clerk (auth() or useUser()).
   - Render it inside a read-only input field. 
   - Masking: Mask the token by default (e.g., user_2N••••••••••••xxxx) and include an eye icon toggle button to reveal/hide the raw text string.
3. Copy Interactivity:
   - Add a "Copy" icon button. Clicking it copies the raw unmasked user ID to the clipboard and triggers a temporary success toast notification ("Token copied to clipboard!").
4. Onboarding Context Callout:
   - Add a stylized Markdown-friendly callout box beneath the token field showing onboarding instructions:
     ```bash
     npm i -g traceboard-cli
     traceboard init
     ```

#### OUT OF SCOPE:
- Token Generation/Revocation Logic: Do not build token rotation or revocation logic. The CLI relies directly on the fixed Clerk User ID string; it cannot be rotated or changed.
- CLI Codebases: Do not write any Node.js package or terminal script logic. Focus exclusively on the Next.js frontend settings UI.
- Database Migrations: Do not alter the Prisma schema or add new tables.

---

### Verification & Acceptance Criteria
The feature will be considered complete when it satisfies the following conditions:
- Data Fetching: The string rendered inside the element is dynamically populated with the active user's actual Clerk session ID.
- State Security: The eye icon successfully toggles the input field type between password and text state instantly without page re-renders.
- Clipboard Fidelity: Copying the token from the input field copies the correct, raw unmasked string instead of the masked asterisks.
- Component Consistency: The UI elements utilize our existing styling toolkit, colors, fonts, and notification toast context natively.

### Expected Output
Please generate or modify the necessary Next.js component files (and server actions if client-side extraction is blocked). Provide the exact file paths and code replacements needed.