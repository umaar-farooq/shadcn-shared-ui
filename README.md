# @shared/ui

[shadcn/ui](https://ui.shadcn.com) components (New York style, Radix) with one shared theme. Install it in any React 19 + Tailwind v4 app, import one stylesheet, and change the brand colour. Everything else about the look stays identical across projects.

## Use it in an app

1. The app needs Tailwind v4 wired up as usual (`@tailwindcss/postcss` in Next.js, `@tailwindcss/vite` in Vite) and this package installed (see [Installing](#installing)).

2. In the app's CSS entry point, **replace** `@import "tailwindcss"` with the package stylesheet. It imports Tailwind itself, so keeping both would emit the base styles twice.

   ```css
   @import "@shared/ui/styles.css";
   ```

   That is the whole setup. The stylesheet tells Tailwind where the compiled components live, so their classes are generated without any `@source` or `content` configuration in the app.

3. Import components from the barrel or from their own path:

   ```tsx
   import { Button, Card, CardContent } from "@shared/ui"
   import { Input } from "@shared/ui/components/ui/input"
   import { cn } from "@shared/ui/lib/utils"
   ```

   Per-path imports keep bundles smallest. The components carry `"use client"`, so they work in Next.js server components without extra configuration.

4. Dark mode is the `.dark` class on `<html>`, the shadcn default. With `next-themes` use `attribute="class"`. If you use tooltips, wrap the app once in `TooltipProvider`.

## Theming

Every colour is a CSS variable, and one of them, `--brand`, feeds `--primary`, `--ring`, `--sidebar-primary` and `--chart-1`. To re-skin a project, set it after the import:

```css
@import "@shared/ui/styles.css";

:root {
  --brand: oklch(0.546 0.245 262.881);
  --brand-foreground: oklch(0.985 0 0);
}

.dark {
  --brand: oklch(0.623 0.214 259.815);
  --brand-foreground: oklch(0.985 0 0);
}
```

`--brand-foreground` is the text colour on top of the brand colour: near-white for most hues, near-black for light ones such as amber. Any colour format works, not only `oklch()`.

Ready-made presets exist for `blue`, `violet`, `green`, `emerald`, `teal`, `rose`, `orange` and `amber`:

```css
@import "@shared/ui/styles.css";
@import "@shared/ui/themes/blue.css";
```

Any other token can be overridden the same way, for example `--radius`, `--background`, `--destructive` or `--sidebar`. The full list is at the top of `src/styles/globals.css`. In your own CSS use `var(--primary)` rather than a literal colour so light and dark both work; in Tailwind classes the tokens are `bg-primary`, `text-muted-foreground`, `bg-brand` and so on.

The playground (`pnpm playground`) shows every component, lets you pick a colour live, and prints the exact CSS to paste into your app.

## Installing

The package ships compiled ESM, type declarations and the stylesheets in `dist/`, so any of these work:

**From a git tag** (no registry needed). Tag a release here, then in the app:

```json
{ "dependencies": { "@shared/ui": "github:<owner>/shadcn-shared-ui#v0.2.1" } }
```

The package builds itself on install through its `prepare` script (verified with pnpm 10). If `node_modules/@shared/ui/dist` is missing after install because the package manager skipped dependency scripts, allow it in the app's `package.json`:

```json
{ "pnpm": { "onlyBuiltDependencies": ["@shared/ui"] } }
```

**From a registry.** `pnpm publish` builds first (`prepublishOnly`). For GitHub Packages the scope must match the GitHub org, so rename the package (below) and add `"publishConfig": { "registry": "https://npm.pkg.github.com" }`.

**Inside a pnpm workspace.** Put this repo at `packages/shared-ui` (a git submodule or a copy), depend on it with `"@shared/ui": "workspace:*"`, and run `pnpm --filter @shared/ui build` (or `dev` for watch mode) before the app.

**Renaming.** Change `name` in `package.json`, the import paths in the apps, and the two mentions in `src/styles/globals.css` and `scripts/add.mjs`. Nothing else depends on it.

## Developing the package

| Command                     | What it does                                                   |
| --------------------------- | -------------------------------------------------------------- |
| `pnpm install`              | Installs and builds `dist/` (via `prepare`).                   |
| `pnpm build`                | Compiles `src/` to `dist/` and checks the output.              |
| `pnpm dev`                  | Rebuilds on change (useful in a workspace).                    |
| `pnpm typecheck`            | Type-checks without emitting.                                  |
| `pnpm ui:add dialog select` | Adds shadcn components and regenerates the barrel.             |
| `pnpm gen:index`            | Regenerates `src/index.ts` after adding files by hand.         |
| `pnpm playground`           | Runs the Vite playground at `playground/`.                     |

### Adding components

```bash
pnpm ui:add sonner calendar
```

Use the script rather than `shadcn add` directly: shadcn 4.23 rewrites the `cn` import to a package literally named `cn` and installs it, and the script undoes both. Components come from the official registry with `style: new-york`, `baseColor: neutral` and `rsc: true` (`components.json`). Components that bring their own dependency (`sonner`, `calendar`, `chart`, `command`, `drawer`, `form`, `input-otp`, `resizable`) are not included yet; the CLI adds the dependency when you add them.

Local changes to shadcn's defaults are marked with an `// @shared/ui:` comment; re-apply them if you overwrite a component. Today there are three:

- `SelectContent` opens as a dropdown below the trigger (`position="popper"`, `align="start"`) instead of shadcn's native-looking `item-aligned`. Pass `position="item-aligned"` to get the old behaviour back for a single select.
- `Slider` takes `thumbLabels` (an `aria-label` per handle) and `getAriaValueText` (an `aria-valuetext` per handle).
- `CarouselPrevious` and `CarouselNext` render their `children` instead of the default arrow when given some, e.g. `<CarouselNext aria-label="Next bike"><ChevronRight /></CarouselNext>`.

Components that depend on `button` (such as `carousel`) make the CLI ask to overwrite `button.tsx`; answer no.

If a new component introduces colour variables, the CLI appends them to `src/styles/globals.css`. Decide whether they should follow `--brand` and edit accordingly.

Included today: accordion, alert, alert-dialog, avatar, badge, breadcrumb, button, button-group, card, carousel, checkbox, collapsible, dialog, dropdown-menu, empty, field, input, input-group, kbd, label, native-select, popover, progress, radio-group, scroll-area, select, separator, sheet, sidebar, skeleton, slider, spinner, switch, table, tabs, textarea, toggle, toggle-group, tooltip, plus the `useIsMobile` hook and `cn`.

### Releasing

Bump `version` in `package.json`, run `pnpm build`, commit, and tag (`git tag v0.2.0`). Apps that install from git pin the tag; apps that install from a registry get `pnpm publish`.

### How the build works

`tsc` emits one ES module and one `.d.ts` per source file into `dist/`, keeping each file's `"use client"` directive. `tsc-alias` rewrites the `@/` imports the shadcn CLI writes into relative paths. The stylesheets are copied to `dist/styles/`, where the relative `@source "../components"` in `globals.css` points at the compiled components. The build fails if any `@/` import or `"use client"` directive is lost.

## Layout

```
src/
  index.ts              generated barrel
  components/ui/*.tsx   shadcn components (CLI-managed)
  hooks/use-mobile.ts
  lib/utils.ts          cn()
  styles/globals.css    Tailwind import, tokens, @theme mapping, base layer
  styles/themes/*.css   brand presets
scripts/                build, add, gen-index, prepare
playground/             Vite app for visual checks
components.json         shadcn CLI config
```
