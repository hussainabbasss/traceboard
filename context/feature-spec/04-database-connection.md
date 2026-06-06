# 04-Database-Connection

Read the `AGENTS.md` file before starting.

We need to initialize the data access layer by instantiating the Prisma client, setting up a global database singleton for Next.js hot-reloading, and creating our core relational database schema models inside Supabase.

## Database Initialization

Create `lib/db.ts`.

### Requirements:

1. **Singleton Pattern:** Instantiate a single, global `PrismaClient` instance attached to `globalThis` to prevent exhausting Supabase connection pools during Next.js local development hot-reloads.
2. **Configuration Options:** Log database operation metrics based on active environments—enable query, info, and warning logging levels only when running in development mode.
3. **Export Structure:** Cleanly export a single unified `db` reference to be imported uniformly across all backend server components and API route files.

## Relational Schema Design

Update `prisma/schema.prisma` to map out our primary structural application entities.

### Requirements:

1. **Datasource Blocks:** Define connection pointers tracking both the pooled transaction query endpoint and the direct schema migration endpoint using the environment custom tokens:
* `url = env("DATABASE_URL")`
* `directUrl = env("DIRECT_URL")`


2. **Model Mappings:** Construct the following core system schemas with strict internal structural dependencies:
* `User`: Mapped by a string `id` (Clerk User ID match string), email, metadata, and timestamp blocks.
* `Project`: Features an auto-generated ID, a structural `name`, an owner lookup ID, creation markers, and explicit relations to metadata sheets.
* `ProjectMember`: A junction table mapping collaborator permissions. Contains explicit relational linkages pairing a specific `userId` to a target `projectId`, backed by an enum tracking authorization tier levels (`ADMIN`, `EDITOR`). Enforce a composite primary key layout across `[projectId, userId]`.
* `TransformationRule`: Maps contextual prompt parameters and style properties down to individual project containers.



## Automation Pipeline Configuration

Update `package.json` script hooks to automatically generate client types following environment adjustments.

### Requirements:

1. **Build Step Interception:** Adjust the existing next build script target matrix to generate native database clients inline before attempting application compilation blocks:
* `"build": "prisma generate && next build"`


2. **Validation Engine Script:** Expose an explicit internal synchronization command shortcut to allow rapid table structure pushes without rolling heavy migration logs:
* `"db:push": "prisma db push"`



## Final Checklist:

1. Running `npm run db:push` cleanly validates environment strings and maps all tables up to the live Supabase dashboard without syntax failures.
2. Local type client layers compile flawlessly—importing `db` from `@/lib/db` instantly resolves strict, type-safe models inside Next.js Server Components.
3. Zero lint errors or loose connection states remain unhandled.