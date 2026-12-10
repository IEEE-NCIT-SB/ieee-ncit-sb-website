# IEEE NCIT — Design System

The single source of truth for building on-brand, accessible UI across the IEEE NCIT
Student Branch **public site** and **CMS admin**. It combines the token foundation
(`styles/tokens/*`) with a token-driven component library (`@/components/ui`).

> Admin-specific patterns live in [`design-system/ieee-ncit-admin/MASTER.md`](design-system/ieee-ncit-admin/MASTER.md).
> This document is the umbrella spec; the admin doc layers CMS-shell rules on top.

---

## 1. Philosophy

- **Tokens over magic values.** Color, type, density, radius, elevation, and motion
  live in `styles/tokens/*.css`. Change a value once; the whole system updates.
- **IEEE brand first.** Follow IEEE Brand Experience digital guidelines. Prefer 2–3
  dominant colors (IEEE Blue / Navy / Cyan). See `AGENTS.md` for the brand lock.
- **Comfortable, not compact.** Default density is Comfortable / Large (17px body,
  44px tap targets). Accessible by default (target WCAG 2.0 Level A; prefer AA 4.5:1).
- **Accessible by construction.** Every primitive ships with ARIA roles, keyboard
  support, visible focus, and reduced-motion handling.
- **No new runtime deps.** Primitives use only `cn` (`@/lib/utils`) and `lucide-react`.
  Overlays (Modal/Tooltip) are hand-built — no Radix/Headless UI.

---

## 2. Quick start

```tsx
import { Button, Input, Alert, Tag, DataTable } from "@/components/ui";
import { ui } from "@/lib/design"; // shared form-field class recipes

export function Example() {
  return (
    <Alert variant="success" title="Saved">
      Your changes are live.
    </Alert>
  );
}
```

Tokens are exposed both as CSS variables (`var(--ieee-blue)`) and as Tailwind
utilities (`text-ieee-blue`, `bg-site-tint`, `border-site-line`, …) via the bridge
in `app/globals.css`.

---

## 3. Foundations

### 3.1 Color (`styles/tokens/colors.css`)

**Primary — always available as tokens + Tailwind utilities:**

| Role        | Hex       | Token          | Utility            |
|-------------|-----------|----------------|--------------------|
| IEEE Blue   | `#00629B` | `--ieee-blue`  | `text-ieee-blue`   |
| IEEE Navy   | `#002855`  | `--ieee-navy`  | `text-ieee-navy`   |
| Cyan        | `#00B5E2`  | `--ieee-cyan`  | `text-ieee-cyan`   |
| Gold (rare) | `#C5A059`  | `--ieee-gold`  | `text-ieee-gold`   |

- **Blue scale** `--ieee-blue-50…900` (Tailwind `brand-50…900`, `primary-50…900`).
- **Cyan scale** `--ieee-cyan-50…900` (Tailwind `secondary-50…900`).
- **Site roles** (4-color system): `--site-canvas`, `--site-ink`, `--site-brand`,
  `--site-accent`, plus `--site-muted`, `--site-line`, `--site-tint`.
- **Status** (meaning only): `--status-success/-warning/-danger` + `-strong/-tint/-line`.

> Never invent off-palette blues, purples, or neon. Prefer IEEE golds `#FFA300` /
> `#FFC72C` for warm accents over the heritage `--ieee-gold`.

### 3.2 Typography (`styles/tokens/type.css`)

- **Fonts:** Figtree (`font-sans`, UI) · Montserrat (`font-display`, headings) ·
  JetBrains Mono (`font-mono`, slugs/IDs only).
- **Scale is Comfortable:** body `--type-base` = **17px**, line-height **1.55**.
  Never ship below 15px (`--type-xs`).
- Tailwind `text-xs…text-7xl` are bridged to these tokens in `app/globals.css`, so
  utilities stay Comfortable site-wide.
- Always write **IEEE** in capitals.

### 3.3 Density & Spacing (`styles/tokens/density.css`)

Single density switch. Key tokens:

| Token                | Value   | Use                          |
|----------------------|---------|------------------------------|
| `--control-min-h`    | 2.75rem | Inputs / buttons (44px)      |
| `--control-pad-x/y`  | 14/10px | Field padding                |
| `--control-radius`   | 0.5rem  | Field radius                 |
| `--space-stack`      | 1.5rem  | Vertical page rhythm         |
| `--space-section`    | 2.5rem  | Section gaps                 |
| `--table-pad-y/x`    | 18/24px | Data tables (Large)          |
| `--rail-width`       | 16.25rem| Admin side nav               |
| `--header-h`         | 3.5rem  | App header                   |

### 3.4 Radius (`styles/tokens/foundations.css`)

`--radius-sm` 6px · `--radius-md` 8px (== `--control-radius`) · `--radius-lg` 12px
(cards/panels) · `--radius-xl` 16px (modals) · `--radius-2xl` 20px · `--radius-full`
(pills/avatars). Use `rounded-[var(--radius-lg)]` in components.

### 3.5 Elevation (`styles/tokens/foundations.css`)

Soft **navy-tinted** shadows (not gray, not neon): `--shadow-xs/sm/md/lg` and
`--shadow-focus` (cyan focus ring). Use `shadow-[var(--shadow-sm)]`.

### 3.6 Motion (`styles/tokens/foundations.css`)

`--dur-fast` 120ms · `--dur-base` 160ms · `--dur-slow` 240ms ·
`--ease-standard` cubic-bezier. All reduced to `0ms` under `prefers-reduced-motion`.

### 3.7 Z-index (`styles/tokens/foundations.css`)

`--z-base 1` · `--z-sticky 100` · `--z-header 200` · `--z-dropdown 1000` ·
`--z-modal 1100` · `--z-toast 1200`.

---

## 4. Component catalog

All primitives live in `components/ui/*` and re-export from `@/components/ui`.

| Component        | Import              | Key props / notes                                                  |
|------------------|---------------------|-------------------------------------------------------------------|
| `Button`         | `@/components/ui`   | `variant` primary/secondary/outline/ghost/danger · `size` sm/md/lg · `href` (renders Link) · `loading` + `loadingLabel` (spinner + `aria-busy`; a disabled/loading `href` button renders an inert span, never a navigable link). |
| `Input`          | `@/components/ui`   | `label`, `error`, `type` (incl. `file`), `hint`. Built on `ui.fieldControl` recipe. |
| `Textarea`       | `@/components/ui`   | `label`, `error`, `rows`.                                          |
| `Select`         | `@/components/ui`   | `label`, `options`, `placeholder`, `hint`, `error`. Native select. |
| `Checkbox`       | `@/components/ui`   | `checked`/`defaultChecked`, `indeterminate`, `label`, `error`.     |
| `Radio` / `RadioGroup` | `@/components/ui` | `Radio` must sit inside `RadioGroup`; `value`/`onChange` on group. |
| `Switch`         | `@/components/ui`   | `checked`, `onChange`, `label`, `description`, `size`.             |
| `Alert`          | `@/components/ui`   | `variant` info/success/warning/error · `title` · `onClose` · `action`. |
| `Tag`            | `@/components/ui`   | `variant` neutral/brand/cyan/success/warning/danger/gold · `dot` · `onRemove`. |
| `Progress`       | `@/components/ui`   | `value`, `max`, `indeterminate`, `variant`, `showValue`.           |
| `Spinner`        | `@/components/ui`   | `size` sm/md/lg · inherits `currentColor`.                         |
| `Skeleton` / `SkeletonText` | `@/components/ui` | Loading placeholders.                                   |
| `Avatar` / `AvatarGroup` | `@/components/ui` | `src`/`name` (initials fallback) · `status` dot · `size`.   |
| `DataTable`      | `@/components/ui`   | Generic `<T>`; `columns` (with `render`), `rows`, `rowKey`, `loading`, `empty`, `onRowClick`. |
| `Card` / `CardHeader` / `CardTitle` / `CardContent` | `@/components/ui` | Surface wrapper; `padding` none/sm/md/lg. |
| `Breadcrumb`     | `@/components/ui`   | `items: {label, href?}[]`; last item `aria-current="page"`.        |
| `Tabs`           | `@/components/ui`   | `items` (label/icon/content), arrow-key nav, controlled/uncontrolled. |
| `Accordion`      | `@/components/ui`   | `type` single/multiple; `items` with `title`/`content`.            |
| `Tooltip`        | `@/components/ui`   | `content`, `side`; hover + focus, `aria-describedby`.              |
| `Divider`        | `@/components/ui`   | `orientation` horizontal/vertical · `label` (centered rule).       |
| `Kbd`            | `@/components/ui`   | Keyboard key indicator.                                            |
| `Modal`          | `@/components/ui`   | `open`, `onClose`, `title`, `footer`; focus trap + ESC + scroll lock + portal. |

Full live demos: **`/style-guide`** (route `app/(style-guide)/page.tsx`).

---

## 5. Accessibility checklist

- [ ] Contrast ≥ 4.5:1 (normal) / 3:1 (large text).
- [ ] Every interactive element has a visible cyan focus ring (`focus-visible:ring-ieee-cyan`).
- [ ] Status never conveyed by color alone — pair with icon/label (`Tag` dot + text, `Alert` icon).
- [ ] Form controls have associated visible labels; errors use `aria-invalid` + text.
- [ ] `aria-disabled`/`disabled` set together; clickable targets ≥ 44px.
- [ ] `prefers-reduced-motion` honored via `--dur-*` → 0ms.
- [ ] Icons: `lucide-react` only. No emoji as icons.

---

## 6. Anti-patterns

- Glassmorphism, purple/indigo gradients, neon glows, generic SaaS “AI” look.
- Raw one-off hex in components when a token exists (`ieee-blue`, `site-*`, `status-*`).
- Swapping the Figtree/Montserrat stack mid-task.
- Nesting `<Link><Button/></Link>` — use `<Button href="…">`.
- Replacing IEEE Blue with “a nicer blue”.
- Astryx StyleX-painted CTAs that render black — use the Tailwind `Button`.
- Dark-mode-first admin; pill clusters; cards-in-cards; emoji icons.

---

## 7. Extending the system

**Add a token** → edit the relevant `styles/tokens/*` file (color/type/density/foundations),
then bridge it in `app/globals.css` `@theme` if you need a Tailwind utility. Never hardcode
in components.

**Add a component** → create `components/ui/<name>.tsx`:
1. `"use client"` if it uses state/hooks/handlers.
2. Token-driven classes only (`site-*`, `ieee-*`, `status-*`, `rounded-[var(--radius-name)]`, `shadow-[var(--shadow-name)]`).
3. Build accessibility in (roles, aria, keyboard, focus).
4. Export it from `components/ui/index.ts`.
5. Add a demo to `app/(style-guide)/page.tsx`.

**Add a pattern** → document it here or in the admin `MASTER.md`, and add a usage note
to `AGENTS.md` if it affects brand/implementation globally.

---

## 8. File map

```
styles/tokens/
  density.css      ← Comfortable padding, controls, rhythm
  type.css         ← site-wide type scale + Tailwind text-* bridge
  colors.css       ← IEEE palette + admin (--dash-*) aliases
  foundations.css  ← radius, elevation, z-index, motion
  index.css        ← import order (density → type → colors → foundations)
app/globals.css    ← Tailwind @theme bridge (color + font + radius/shadow utilities)
lib/design/ui.ts   ← shared form-field class recipes (ui.fieldLabel, etc.)
components/ui/*     ← token-driven primitives (barrel: components/ui/index.ts)
app/(style-guide)/ ← living style guide route (/style-guide)
DESIGN-SYSTEM.md   ← this document
design-system/ieee-ncit-admin/MASTER.md ← admin CMS shell rules
```
