# 03-Authentication

Read the `AGENTS.md` file before starting.

We need to implement the core security layer for our platform using Clerk. This chapter establishes session persistence, locks down backend API endpoints, and ensures that a user's authenticated Clerk identity maps correctly onto our project access checks.

## Environment Configuration

Create an `.env.local` file in the root directory to securely house your Clerk credentials.

### Requirements:

1. Add the public publishable key: `pk_test_d2hvbGUtcG9ueS05OS5jbGVyay5hY2NvdW50cy5kZXYk`
2. Add the private secret API key: `sk_test_pqlmoKzqLe0LsgzIbYs7CWgoLfhvhHlEVHHZR7p595`
3. Define the routing redirects for authentication fallback loops:
* `NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in`
* `NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up`



## Next.js Middleware Protection

Create or update `middleware.ts` in the root source directory to enforce route-level route locks.

### Requirements:

1. Initialize the native `clerkMiddleware()` handler to monitor incoming traffic.
2. Configure a robust route matcher regex pattern to shield all system workspaces (`/workspace(.*)`, `/api/(.*)`, `/dashboard(.*)`).
3. Public sign-in and sign-up routes (`/sign-in`, `/sign-up`) must remain explicitly open to allow unauthenticated flows to resolve smoothly.

## Root Layout Auth Provider Integration

Update `app/layout.tsx` to mount the foundational auth provider shell.

### Requirements:

1. Wrap the core HTML body layout tree cleanly with the global `<ClerkProvider>` wrapper block.
2. Ensure Clerk's configuration object utilizes our custom global CSS theme values to cleanly style default component overlays (like the sign-in modal) to blend seamlessly with our deep navy-black (`bg-base`) design pattern.

## Route Gate Handlers (Access Controls)

Create a shared multi-tenant permission helper inside `lib/auth-helpers.ts`.

### Requirements:

1. Implement a server-side authentication validation helper function: `validateUserSession()`.
2. Use Clerk’s async `auth()` wrapper to extract the current user identification token string (`userId`).
3. If no active session token returns, immediately halt the operation pipeline and return a strict `401 Unauthorized` response matrix.
4. Integrate cross-referencing logic to ensure this verified `userId` matches an allowed collaborator record inside our Supabase database before permitting database mutations.

## Final Checklist:

1. Unauthenticated attempts to access `/workspace` or any backend route under `/app/api` cleanly trigger a redirect sequence to Clerk's sign-in panel.
2. The compilation pipeline finishes perfectly with zero TypeScript compiler mismatches or linting infractions.
3. The server correctly maps out the underlying environment keys without leaking secrets downstream to client component runtimes.