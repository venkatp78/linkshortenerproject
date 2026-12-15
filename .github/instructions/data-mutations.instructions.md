---
description: Data mutation conventions for this app. All mutations are done via Server Actions with strictly typed, Zod-validated arguments, called from Client Components, which delegate to helper functions in the /data directory that wrap Drizzle ORM queries.
applyTo: "app/**/*.ts,app/**/*.tsx,components/**/*.tsx,data/**/*.ts,lib/**/*.ts,db/**/*.ts"
---

# Data Mutation Instructions

Data mutations (create/update/delete) in this app are done **via Server Actions and no other way**. Server Actions are called from Client Components and delegate all database work to helper functions in the `/data` directory that wrap Drizzle ORM queries.

Flow: **Client Component → Server Action (auth + Zod validation) → `/data` helper → Drizzle**.

## Hard rules

1. **Server Actions only.** Do NOT mutate data via Route Handlers (`app/api/**/route.ts`), Client Components, Server Components, or directly from `/data` helpers called by anything other than a Server Action.
2. **Called from Client Components.** Server Actions are invoked from Client Components (`'use client'`), e.g. from event handlers, `useTransition`, or form submit handlers that build a typed object. Do not use Server Actions to read data (see `data-fetching.instructions.md`).
3. **Colocated `actions.ts` files.** Put Server Actions in an `actions.ts` file next to the route that uses them (e.g. `app/dashboard/actions.ts`), starting with `'use server'`.
4. **Strictly typed arguments. Never use `FormData`.** Every Server Action parameter must have an explicit, specific TypeScript type (inferred from the Zod schema via `z.infer`). Do not accept `FormData`, `any`, `unknown` (as the declared parameter type), `object`, or `Record<string, unknown>`.
5. **Validate every input with Zod.** Define a Zod schema for each Server Action's argument, and call `schema.safeParse(input)` (or `parse`) at the start of the action, before any other logic. Treat the TypeScript type as untrusted at runtime, since Server Actions are public endpoints. Use only the parsed `data` afterwards.
6. **Authenticate and authorize in the action.** Call `await auth()` / `auth.protect()` from `@clerk/nextjs/server` in every Server Action (see `auth.instructions.md`). Obtain `userId` server-side only. Never accept `userId` as an action argument or from client input. Pass it to the `/data` helper.
7. **Call `/data` helpers only.** Server Actions must NOT import `db`, `drizzle-orm`, or `db/schema`, and must NOT write raw SQL (including the `sql` template tag). All database access goes through helper functions in `data/` (e.g. `data/links.ts`), which wrap Drizzle queries using `db` from `db/index.ts` and tables from `db/schema.ts`.
8. **Helpers are mutation-focused and scoped.** Mutation helpers in `/data` begin with `import 'server-only'`, take the Clerk `userId` plus already-validated, typed parameters, and scope every update/delete by `userId` (e.g. `and(eq(links.id, id), eq(links.userId, userId))`). Return typed plain data (infer from the schema).
9. **Return typed results, don't throw for expected failures.** Return a discriminated result such as `{ success: true, data } | { success: false, error: string }` for validation, auth, and not-found failures, so Client Components can handle them. Do not leak internal error details or stack traces.
10. **Revalidate after mutating.** After a successful mutation, call `revalidatePath` / `revalidateTag` / the current Next.js equivalent so Server Components refetch. Check `node_modules/next/dist/docs/` for the current APIs, as required by `AGENTS.md`.

## Example

```ts
// data/links.ts
import 'server-only';
import { and, eq } from 'drizzle-orm';
import { db } from '@/db';
import { links } from '@/db/schema';

export async function insertLink(
  userId: string,
  values: { url: string; slug: string },
) {
  const [row] = await db
    .insert(links)
    .values({ ...values, userId })
    .returning();
  return row;
}

export async function deleteLink(userId: string, id: number) {
  const [row] = await db
    .delete(links)
    .where(and(eq(links.id, id), eq(links.userId, userId)))
    .returning();
  return row ?? null;
}
```

```ts
// app/dashboard/actions.ts
'use server';

import { auth } from '@clerk/nextjs/server';
import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { insertLink } from '@/data/links';

const createLinkSchema = z.object({
  url: z.url(),
  slug: z.string().min(3).max(32),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;

export async function createLink(input: CreateLinkInput) {
  const { userId } = await auth();
  if (!userId) {
    return { success: false as const, error: 'Unauthorized' };
  }

  const parsed = createLinkSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false as const, error: 'Invalid input' };
  }

  const link = await insertLink(userId, parsed.data);
  revalidatePath('/dashboard');
  return { success: true as const, data: link };
}
```

```tsx
// components/create-link-form.tsx (Client Component)
'use client';

import { useTransition } from 'react';
import { Button } from '@/components/ui/button';
import { createLink } from '@/app/dashboard/actions';

export function CreateLinkForm() {
  const [isPending, startTransition] = useTransition();

  function onSubmit(values: { url: string; slug: string }) {
    startTransition(async () => {
      const result = await createLink(values); // typed object, not FormData
      // handle result.success / result.error
    });
  }

  // build the form with shadcn/ui components (see ui.instructions.md)
}
```

## Notes

- Zod is the only validation library. If `zod` is not yet in `package.json`, add it with the package manager before use.
- Share a schema between the Client Component (form validation) and the Server Action by exporting it from a non-`'use server'` module (e.g. `lib/validations/links.ts`). A `'use server'` file may only export async functions.
- UI for forms must follow `ui.instructions.md` (shadcn/ui).
