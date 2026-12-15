---
description: UI conventions for this app. All UI must be built with shadcn/ui components.
applyTo: "app/**/*.tsx,components/**/*.tsx,app/globals.css"
---

# UI Instructions (shadcn/ui)

All UI in this app MUST be built with shadcn/ui components. Do not create custom components unless absolutely necessary.

Before writing or changing any UI, load the `shadcn` skill (`.github/skills/shadcn/SKILL.md`) and follow it and its `rules/*.md` files. They are the source of truth for current shadcn usage; this file only records project-specific facts.

## Project setup (from `components.json` / `npx shadcn@latest info`)

- Style `base-nova`, base **`base`** (Base UI, not Radix), Tailwind v4, RSC enabled, neutral base color, CSS variables.
- Icons: `lucide-react` (`iconLibrary: lucide`).
- Aliases: `@/components/ui` (components), `@/lib/utils` (`cn`), `@/hooks`.
- Global CSS and theme tokens: `app/globals.css`. Edit it; never create another global stylesheet.
- Package runner: `npx shadcn@latest ...`.

## Rules

1. **shadcn components only.** Compose pages from components in `components/ui/`. Compose before creating (e.g. settings = `Tabs` + `Card` + `Field`; lists = `Table`/`Card`/`Badge`; empty states = `Empty`; callouts = `Alert`; loading = `Skeleton`/`Spinner`).
2. **Missing component? Add it, don't write it.** Check `components/ui/` first (currently only `button`). If absent, run `npx shadcn@latest search` and then `npx shadcn@latest add <component>`. For non-`@shadcn` registries, ask the user which registry to use.
3. **Read docs before using a component.** Run `npx shadcn@latest docs <component>` and fetch the URLs to get the correct Base UI API.
4. **Review after adding.** Read the added files, check imports, composition, and the skill's critical rules.
5. **Do not hand-edit `components/ui/*`** except for intentional, minimal theming/variant changes. To update from upstream use `npx shadcn@latest add <component> --dry-run` / `--diff`; never `--overwrite` without user approval.
6. **A custom component is allowed only if** no shadcn component or composition can do the job. Then: build it from shadcn primitives, place it in `components/` (not `components/ui/`), use `cn()`, and note briefly why in the PR/summary.

## Base UI specifics (this project uses `base`, not Radix)

- Custom triggers/elements use the **`render`** prop, not `asChild`. Example: `<Button render={<Link href="/x" />} nativeButton={false}>Go</Button>` (see `rules/base-vs-radix.md`).
- Toasts use the shadcn `toast` component (`toast.add()`), not `sonner`.
- Check `rules/base-vs-radix.md` for `Select`, `ToggleGroup`, `Slider`, and `Accordion` differences.

## Styling

- Use semantic tokens (`bg-background`, `text-muted-foreground`, `bg-primary`), never raw colors (`bg-blue-500`) and no manual `dark:` color overrides.
- Prefer built-in variants (`variant`, `size`) over custom classes.
- `className` is for layout only (margin, width, flex/grid), not for restyling component colors or typography.
- Use `flex` + `gap-*`, never `space-x-*`/`space-y-*`. Use `size-*` when width equals height. Use `truncate`.
- Use `cn()` for conditional classes. No manual `z-index` on overlays.

## Composition

- Forms: `FieldGroup` + `Field` + `FieldLabel`; validation via `data-invalid` on `Field` and `aria-invalid` on the control.
- Inputs with adornments: `InputGroup` + `InputGroupInput` + `InputGroupAddon`.
- Items inside their groups (`SelectItem` in `SelectGroup`, etc.); `TabsTrigger` inside `TabsList`.
- `Dialog`/`Sheet`/`Drawer` always include a title (`sr-only` if hidden). `Avatar` always has `AvatarFallback`.
- Cards use the full structure: `CardHeader`/`CardTitle`/`CardDescription`/`CardContent`/`CardFooter`.
- Use `Separator`, `Badge`, `Skeleton`, `Alert`, `Empty` instead of custom markup.
- Button loading state: `Spinner` + `data-icon` + `disabled` (no `isLoading` prop).

## Icons

- Import from `lucide-react`; pass icons as component objects.
- Inside components such as `Button`, use `data-icon="inline-start"` / `"inline-end"` and no sizing classes.

## Next.js / React

- `rsc` is on: add `"use client"` only to files that use state, effects, event handlers, or browser APIs. Keep pages as Server Components and push interactivity to the smallest client leaf.
- Import via the `@/` alias.
- Read `node_modules/next/dist/docs/` for Next.js APIs, as required by `AGENTS.md`.
