---
description: Authentication conventions for this app. All auth is handled exclusively by Clerk.
applyTo: "app/**/*.ts,app/**/*.tsx,components/**/*.tsx,lib/**/*.ts,db/**/*.ts,proxy.ts"
---

# Auth Instructions (Clerk)

All authentication and authorization in this app is handled by **Clerk** (`@clerk/nextjs`). Auth MUST NOT be implemented any other way.

Before generating ANY Clerk-related code (sign-in/up, protecting routes, Server Actions, Route Handlers, user/session access, caching, `proxy.ts`), load the `clerk-nextjs-patterns` skill (`.github/skills/clerk-nextjs-patterns/SKILL.md`) and follow it and the matching file in its `references/` folder. The skill is the source of truth for Clerk usage; this file only records project-specific rules.

## Hard rules

1. **Clerk only.** Never add or use NextAuth/Auth.js, Better Auth, Lucia, Supabase Auth, custom JWT/session/cookie auth, hand-rolled password handling, or any other auth library or scheme.
2. **No custom auth UI.** Use Clerk components (`<SignIn />`, `<SignUp />`, `<UserButton />`, `<Show>`, etc.). Do not build custom sign-in/sign-up forms. Any wrapping UI must still follow `ui.instructions.md` (shadcn/ui).
3. **Server vs client APIs are never mixed.**
   - Server (Server Components, Route Handlers, Server Actions): `await auth()` / `currentUser()` from `@clerk/nextjs/server`. Always `await`.
   - Client Components: hooks (`useAuth`, `useUser`, `useSession`) from `@clerk/nextjs`.
4. **Protect in each resource.** Call `await auth.protect()` (or check `userId`/`isAuthenticated` and return the proper error) in every protected page, Route Handler, and Server Action. Do not rely on `proxy.ts` alone.
5. **Keep `proxy.ts` bare.** It uses `clerkMiddleware()` with no route protection logic. Do not add `createRouteMatcher` (deprecated in `@clerk/nextjs` 7). Next.js 16 uses `proxy.ts`, not `middleware.ts`. Keep the existing matcher so API routes are covered.
6. **Conditional UI uses `<Show>`** (`when="signed-in"` / `"signed-out"` or feature/plan/permission/role conditions), not `<SignedIn>`/`<SignedOut>` (Core 2 only).
7. **Authorize data access by `userId`.** Every DB query/mutation touching user-owned data (e.g. links) must be scoped by the Clerk `userId` obtained server-side. Never trust a `userId` from client input, query params, or request bodies.
8. **API responses:** `401` = not signed in, `403` = signed in without permission.
9. **Secrets.** Clerk keys live in `.env.local` (`NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`, `CLERK_SECRET_KEY`). Never hard-code or commit them.

## Cache Components / Suspense

- Wrap any Server Component that calls `auth()` or `currentUser()`, and any server-rendered `<Show>`, in `<Suspense>`, close to the auth-dependent UI. Keep `<ClerkProvider>` and static layout outside it.
- Pages that gate their whole render with `auth.protect()` / `redirect()` stay as-is; add a `loading.tsx` next to them.
- Wrap catch-all `<SignIn />` / `<SignUp />` pages in `<Suspense>`.
- Never call `auth()` inside `'use cache'`. Read `userId` outside and pass it in as an argument so it is part of the cache key.

## Setup facts

- SDK: `@clerk/nextjs` ^7 (Core 3), Next.js 16 (`proxy.ts`).
- `<ClerkProvider>` wraps the app in `app/layout.tsx`.
- Check `node_modules/next/dist/docs/` for Next.js APIs, as required by `AGENTS.md`.
