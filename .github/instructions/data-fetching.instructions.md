---
description: Data fetching conventions for this app. All data is fetched in Server Components via helper functions in the /data directory that wrap Drizzle ORM queries.
applyTo: "app/**/*.ts,app/**/*.tsx,components/**/*.tsx,data/**/*.ts,lib/**/*.ts,db/**/*.ts"
---

# Data Fetching Instructions

Data fetching in this app is done **via Server Components and no other way**, using helper functions in the `/data` directory that wrap Drizzle ORM queries.

## Hard rules

1. **Server Components only.** Fetch data exclusively in Server Components (async components, e.g. `app/**/page.tsx`, `layout.tsx`, or server-rendered components in `components/`). Do NOT fetch data via:
   - Client Components (`'use client'`), including `useEffect`, SWR, React Query, or `fetch` from the browser
   - Route Handlers (`app/api/**/route.ts`) used as a data-reading endpoint
   - Server Actions used to read data (Server Actions are for mutations only)
2. **Use helper functions in `/data`.** All database access lives in helper functions under the top-level `data/` directory (e.g. `data/links.ts`). Server Components get data only by calling these helpers.
3. **Helpers wrap Drizzle ORM.** Each helper wraps one or more Drizzle queries using the `db` instance from `db/index.ts` and the tables from `db/schema.ts`. Helpers are the only place Drizzle is used for data access.
4. **No Drizzle or raw SQL in Server Components.** Never import `db`, `drizzle-orm`, `db/schema`, or write raw SQL (including the `sql` template tag) in any file under `app/` or `components/`. Import and call a `/data` helper instead.
5. **Helpers are called from Server Components.** Never call `/data` helpers from Client Components. Add `import 'server-only'` at the top of each helper file so accidental client imports fail at build time.
6. **Scope by `userId`.** Helpers touching user-owned data (e.g. links) must take the Clerk `userId` as an argument and filter every query by it. The Server Component obtains `userId` server-side via `await auth()` (see `auth.instructions.md`); never take it from client input, query params, or request bodies.
7. **Typed, minimal results.** Helpers return typed plain data (infer types from the schema, e.g. `typeof links.$inferSelect`). Select only the columns needed and never return secrets or data the caller is not authorized to see.

## Example

```ts
// data/links.ts
import 'server-only';
import { desc, eq } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function getLinksByUserId(userId: string) {
  return db
    .select()
    .from(links)
    .where(eq(links.userId, userId))
    .orderBy(desc(links.createdAt));
}
```

```tsx
// app/dashboard/page.tsx (Server Component)
import { auth } from '@clerk/nextjs/server';
import { getLinksByUserId } from '@/data/links';

export default async function DashboardPage() {
  const { userId } = await auth.protect();
  const links = await getLinksByUserId(userId);
  // render links with shadcn/ui components (see ui.instructions.md)
}
```

## Notes

- Mutations (create/update/delete) are also implemented as `/data` helpers wrapping Drizzle, and are invoked from Server Actions; the Drizzle-in-`/data`-only rule still applies.
- Check `node_modules/next/dist/docs/` for current Next.js data-fetching and caching APIs, as required by `AGENTS.md`.
