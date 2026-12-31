# KPI Performance design system — conventions

KPI / performance-review product. The app speaks **Vietnamese (default)**, Traditional Chinese and English through i18n: write copy in the language of the brief, Vietnamese if it does not say, and keep one language per screen. The one exception is Chinese captions under table headers (`sub` in `DataGrid`). Component text is passed as props; the built-in defaults are English, so pass your own. Dates read `15 Jan 2015`, in business tables `2026/10/01`; percentages `8.2%`. Font is **Be Vietnam Pro** (already loaded by `components/bundle.css`; `font-sans` = `font-login` = Be Vietnam Pro).

## Setup
- No provider/wrapper component. Components are plain React; load `components/bundle.js` (global `window.KpiDS`) and `components/bundle.css` (ALL tokens + Tailwind utilities).
- Dark mode = class `dark` on `<html>`. Every token flips automatically — **never write `dark:` variants for token classes**.
- `<Toaster />` goes once at the app root; call `toast.success/error/warning/info(...)` (from `KpiDS`) anywhere. Use `FormAlert` (not toast) for errors that must stay in a form.

## Styling idiom: Tailwind v4 utilities over semantic tokens
Use token classes only — never raw hex or `indigo-600`. Spacing is a 4px scale (`p-4`=16, `gap-6`=24). Class vocabulary (all exist in the shipped CSS):
- **Brand**: `bg-brand-gradient` (primary actions only), `bg-brand`, `ring-brand`, `text-brand-text` (links), `text-info`
- **Status** (green/amber/red mean status only): `bg-success|warning|danger`, soft fills `bg-success-soft|warning-soft|danger-soft`, text `text-success-text|warning-text|danger-text`, `text-danger-strong`, `border-danger-border`
- **Surfaces / text / borders**: `bg-page`, `bg-background`, `bg-card`, `bg-muted`, `bg-accent`, `text-foreground`, `text-text-secondary`, `text-muted-foreground`, `text-placeholder`, `border-border`, `border-border-strong`
- **Type scale**: `text-xs`(12) `text-label`(13) `text-sm`(14) `text-body`(15) `text-base` `text-title`(30) `text-3xl`; numbers always get `tabular-nums`
- **Radius**: `rounded-md|lg|xl|2xl`; `rounded-control` (large inputs, toasts) and `rounded-hero` (login form card)
- **Shadow**: `shadow-card`, `shadow-panel`, `shadow-brand`, `shadow-brand-hover`, `shadow-field`, `shadow-toast`. `Card variant="raised"`, `TableCard`, `InfoCard` and buttons bring their own; plain `Card` is a hairline only. Do not stack more
- **Page background**: `flat-backdrop` (pale blue-grey with a faint dot grid). `AppShell` applies it; add it yourself on screens without a shell
- **White text on the brand gradient**: put `on-band` on the container. It re-maps the tokens (text, borders, `Pill`, `Button`, avatar) to white-on-blue; never hand-pick white text classes there
- **Retired, never use**: `bg-glass`, `border-glass-border`, `shadow-glass`, `bg-shell`, `bg-panel`, `liquid-panel`, `login-glass`, and the `GlassCard` component
- **Layout glue** (shipped, safe to use): spacing `p|px|py|pt|pb|pl|pr|m*|gap|gap-x|gap-y|space-x|space-y` × {0–8,10,12,14,16,20,24}; `grid`, `grid-cols-{1-6,12}` (+`sm:`/`md:`/`lg:`), `flex`, `flex-col|row|wrap|1`, `items-*`, `justify-*`, `w|h|size-{4…96}`, `w-full`, `max-w-{xs…7xl}`, `font-{normal|medium|semibold|bold}`, `text-{left|center|right}`, `border`, `truncate`. Other utilities are NOT guaranteed to exist — prefer a style attribute over inventing classes.
- Merge classes with `cn(...)` (exported from `KpiDS`).

## Design rules
- Solid white cards on the pale page, no blur, no translucent panels, on login screens too. The brand gradient belongs to the shell (sidebar, header band), `PageBanner`, the one primary button per screen, and progress fills. No other decorative gradient or animation.
- Status is never colour-alone: use `Badge status=…` (`dat` On track, `canh-bao` At risk, `chua-dat` Behind, `nhap` Draft, `cho-duyet` Pending review, `da-duyet` Approved — each has icon + English default label; pass `children` to override) and `StatCard` trend arrows.
- KPI colour thresholds (`ProgressBar`, `getKpiTone`): ≥90 success, 60–89 warning, <60 danger. Pass `StatCard trend.inverse` when a decrease is good (e.g. error rate).
- Form field = `Label` + `Input` (`aria-invalid` shows the error ring; `size="lg"` + `startIcon` is the login style).
- Dropdown/select-style menus: `Popover` + `PopoverTrigger` (`render={<Button variant="outline" />}`) + `PopoverContent` (portal to body, as wide as the trigger; add `style={{minWidth}}` for more) + `PopoverClose`. All exported from `KpiDS`; docs in `components/Popover/README.md`. Give option lists `padding: 4` and rounded options.
- Public / pre-login screens use the info cards `InfoCard`, `ClockCard`, `CountdownCard`, `QuarterProgress`, `AnnouncementCard`, `UpdatesList` (all exported from `KpiDS`; they animate in and respect `prefers-reduced-motion`). They take already-formatted text props and must show public information only, never names or internal KPI data.
- **Signed-in app frame**: `AppShell` (`sidebar`, `header`, `children`) + `AppSidebar` (`logo`, `name`, `toggle={<SidebarToggle …/>}`, `collapsed`) holding `SidebarNavGroup` (`label`) → `SidebarNavItem` (`icon`, `label`, `active`, `badge`, `render={<Link/>}`). Desktop layout starts at `lg` (1024px); below it the sidebar becomes a drawer (`mobileSidebar`). The sidebar is a brand-gradient column with white text; the active item is a tab in the page colour. The header sits on a gradient band that `AppShell` draws and stretches to the bottom of the page's `PageBanner`: give the header no background, height 64, `marginTop: 12`, `padding: "0 28px 0 36px"`. Put `AccountMenu` (`name`, `initials`, `items`) at its right. Roles without a sidebar: omit `sidebar`, put logo + app name in the header.
- **Page content** goes in `PageShell` (the `<main>`, brings padding and gaps) and starts with `PageBanner` (`icon`, `title`, `subtitle`, `badges`; a badge with `onClick` is a filter toggle). Inside `AppShell` the banner is transparent, white text on the band. Anywhere else pass `standalone`, or its white text has nothing behind it.
- **Overview / dashboard cards**: `MetricCard` (`label`, `tag={<Pill>Q4</Pill>}`, `value`, `unit`, `caption`, `footer` = progress bar or `<Sparkline values tone>`), section titles with `Eyebrow`, chips with `Pill tone=neutral|brand|success|warning|danger`, line charts with `TrendChart` (`points`, `ticks`, `target`, `callout`, `ariaLabel`). These use `Card variant="raised"`.
- **Overlays** are controlled: `Dialog` / `ConfirmDialog` take `open` + `onOpenChange` (`ConfirmDialog tone="danger"` for log out / delete); `Tooltip` wraps one trigger element (`content`, `shortcut`); show shortcuts with `Kbd`.
- **Wide business tables**: `DataGrid` inside `TableCard` → `TableCardBody className="flex flex-col"` (the grid must be its direct child). Full-window pages use `TableCard fit` (height follows the rows, min 5 rows visible, only the table scrolls) and `PageBanner compact`. Columns take `header`, `sub`, `note`, `width` (px), `pinned` (leading columns stick left and get `shadow-grid-pin` once scrolled), `tone`; `groups` take `span`, `label`, `tone`, `marker`, `collapse={{collapsed,onToggle,label}}` (collapses to a 40px column). `wrapHeaders` lets long headers wrap instead of truncating. Group/head tones: `read`, `input`, `warn`, `info`, `salary`, `success`, `locked` (opaque `bg-grid-group-*` / `bg-grid-head-*` tokens; sticky cells need opaque fills); rejected rows `bg-grid-row-danger`. Money is right-aligned `tabular-nums`, negatives in parentheses with `text-danger-text`; dates `2026/10/01`. A-B-C ratings use `AbcChip` (`count`, `grade`). While rows load, put `TableSkeleton` (`rows`, `label`) in the `TableCardBody`; title and pager rows are `TableCardBar`. `ConfirmDialog` accepts `children` (e.g. a required reason textarea) and `confirmDisabled`.
- Compose cards from `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`, `CardFooter` (all exported from `KpiDS`; docs live in `components/Card/README.md`).

## Where the truth lives
Read before styling: `tokens.css` / `tokens.json` (every token, light and dark), `components/bundle.css` (the utilities that exist), `guidelines/design-system.md` (what each token and component is for, in Vietnamese), and per component `components/<Name>/README.md` + `components/index.d.ts`. For a whole page, start from the examples in `components/AppShell/README.md` and `components/PageShell/README.md`.

## Example
```jsx
const { Card, CardHeader, CardTitle, CardDescription, CardAction, CardContent, StatCard, Badge, Button } = window.KpiDS;

<Card>
  <CardHeader>
    <CardTitle>KPI Q3 2026</CardTitle>
    <CardDescription>Sales Department</CardDescription>
    <CardAction><Badge status="canh-bao" /></CardAction>
  </CardHeader>
  <CardContent className="grid grid-cols-2 gap-4">
    <StatCard label="Revenue" value="12.4" unit="billion VND" trend={{ value: 8.2, caption: "vs. last quarter" }} progress={92} />
    <StatCard label="Error rate" value="1.8" unit="%" trend={{ value: -0.6, inverse: true }} progress={55} />
  </CardContent>
  <div className="flex justify-end gap-2 px-4 pb-4"><Button variant="outline">View details</Button><Button>Update</Button></div>
</Card>
```
