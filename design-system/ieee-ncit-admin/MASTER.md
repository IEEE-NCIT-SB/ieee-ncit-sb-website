# IEEE NCIT Admin — Design System

**Reading:** CMS admin for IEEE Student Branch officers — institutional, trust-first, productive. Not marketing.

**Dials:** Variance 3 · Motion 2 · Density **4 (Comfortable / Large)** — body ≥16–17px, generous row padding. Not compact. **Same density as the public site** — tokens in `styles/tokens/`, not admin-only overrides.

## Brand lock (do not drift)

Follow root [`AGENTS.md`](../../AGENTS.md) and the [IEEE digital color palette](https://brand-experience.ieee.org/guidelines/digital/style-guide/branding-visual-elements/#colorpalette).

Keep existing public-site fonts and IEEE palette. Do **not** switch to Fira, Inter, glassmorphism, purple gradients, or dark-mode-first admin.

| Role | Token / value |
|------|----------------|
| Primary | `#00629B` (`ieee-blue`) |
| Navy / text strong | `#002855` (`ieee-navy`) |
| Accent / focus | `#00B5E2` (`ieee-cyan`) |
| Gold (rare, status) | `#C5A059` (`ieee-gold`) |
| Body bg | `#F4F6F8` (`dash-bg` → `styles/tokens/colors.css`) |
| Surface | `#FFFFFF` |
| Muted surface | `#EEF2F6` |
| Border | `#D8DEE6` |
| Text | `#0F172A` / muted `#64748B` |
| Destructive | `#DC2626` |
| Success | `#15803D` |
| Warning | `#B45309` |

**Type:** Montserrat (`font-display`) for page titles · Figtree (`font-sans`) for UI · JetBrains Mono for IDs/slugs only. Sizes from `styles/tokens/type.css`.

**Forms:** import `{ ui } from "@/lib/design"` — do not copy local `fieldLabel` / `fieldControl` strings.

## Layout

```
┌────────────────────────────────────────────────┐
│ Compact admin top bar (logo · View site · user) │
├──────────┬─────────────────────────────────────┤
│ SideNav  │ PageHeader (title + description + CTA) │
│ IEEE     │─────────────────────────────────────│
│ rail     │ Content canvas (dense, calm)        │
│          │ tables / forms / panels             │
└──────────┴─────────────────────────────────────┘
```

- **Admin is its own app shell** — never wrap `/dashboard` in public `SiteChrome` (no utility bar, public header, or HOME/EVENTS blue nav).
- Full-viewport (`100vh`) admin; soft gray canvas (`dash-bg`), white panels.
- Side nav: white surface, navy text, selected = left cyan bar + brand-50 fill.
- Page rhythm: `space-y-6`, content max readable width for forms (`max-w-3xl`), full width for tables.
- Comfortable StatCards (readable label + large number — room to breathe).
- No cards-in-cards. One panel per section. Tables sit in a single bordered surface with Large row type.

## Components (use shared primitives)

Import from `@/components/dashboard/*`:

| Primitive | Job |
|-----------|-----|
| `PageHeader` | Title, optional description, actions slot |
| `StatCard` | Metric label + large number + optional hint |
| `Panel` | White bordered surface (table/form wrapper) |
| `DataTable` | Thead/tbody styles — consistent padding, hover |
| `EmptyState` | Centered message + optional CTA |
| `QuickAction` | Icon + label link tiles for overview |

## Patterns

1. **List pages:** PageHeader + primary “Create” CTA → Panel with table or EmptyState.
2. **Overview:** Greeting + 3 StatCards → 2-col recent lists → Quick actions row (icons, not button soup).
3. **Forms:** PageHeader → Panel → stacked fields with visible labels; sticky or bottom action bar (Save / Cancel).
4. **Status:** Badge variants only — published=success, draft=warning, archived/error as needed.
5. **Actions in tables:** Edit as outline sm; Delete as danger sm; never both primary.

## Motion

150–200ms color/border transitions only. No scroll-reveal theater. Respect `prefers-reduced-motion`.

## Anti-patterns

- Gray-900 / generic Tailwind gray stacks instead of ieee-navy / slate muted
- Nested cards, pill clusters, emoji icons
- Glass blur on admin chrome
- Changing auth, RBAC, or data fetching while restyling
- Mixing Astryx StyleX paint for new admin chrome when Tailwind IEEE tokens work (buttons already use Tailwind)

## Checklist

- [ ] Contrast ≥ 4.5:1
- [ ] Focus rings use cyan
- [ ] Clickable elements have `cursor-pointer` + hover
- [ ] Mobile: stack header actions; tables scroll horizontally inside Panel
- [ ] Lucide icons only (already in package)
