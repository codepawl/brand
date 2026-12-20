# CodePawl Brand Kit Component Index

Single shared UI runtime for all CodePawl & Crucible web apps, docs, and tools (`@codepawlhq/theme`: `tokens.css`, `tokens.json`, `tokens.dtcg.json`, `DESIGN.md`, `brand.css`, `brand.js`, `site-shell.css`, `site-shell.js`, `icons.svg`, and the `codepawl-theme` sync CLI). React 19+ apps pair it with `@codepawlhq/ui`. Import directly instead of building duplicate per-repo dropdowns, dialogs, sliders, syntax blocks, or agent controls.

## Quick start

```sh
pnpm add @codepawlhq/theme
# For React 19+ apps:
pnpm add @codepawlhq/ui
```

```html
<!-- Static HTML compiled with theme/build.mjs -->
<!--brand:fonts-->
<!--brand:css-->
<!--brand:sprite-->
<body class="brand">
  ...
  <!--brand:js-->
</body>
```

For bundled apps, import `@codepawlhq/theme/brand.css` (or `@codepawlhq/theme/tokens.css` for tokens only), set `class="brand"` on `<body>` (plus `data-theme="light" | "dark"`), and call `initBrandUI()` from `@codepawlhq/theme/brand.js`. Use a `.brand.json` manifest with `codepawl-theme sync --check` to keep static favicons, marks, and covers in sync.

## Surfaces & glass

| Primitive | Purpose | Notes |
| --- | --- | --- |
| `.brand-plate` / `.brand-card` | Primary surface plates | Zero borders on quiet text blocks, container-query responsive |
| `.brand-card-interactive` | Clickable card hover | Subtle lift + edge highlight (`@media (hover: hover)`) |
| `.brand-glass` | Floating Liquid Glass overlay | `14px` blur (`--glass-blur`), reserved strictly for HUDs, bars, popovers, and tooltips |
| `.brand-fluted-glass` | Vertical fluted optical lens pane | Repeating specular glass ribs over `6px` 3D media |
| `.brand-glow-surface[data-glow]` | Pointer-tracked optical sheen | `180ms` hover enter, `320ms` calm unhover settle |
| `.brand-frame` | Media frame (`6px` radius) | Pair with `21:9`, `16:9`, `16:10`, `4:5`, or `1:1` frames |
| `.brand-empty` | Contextual blank slate | Supports first-use (`primary sm` CTA), zero-search, and `.brand-empty.is-error` retry variants |
| `.brand-ambient` | Slow living page backdrop | Add to a page root (`body` or the top wrapper) that paints no opaque background of its own. Two fixed `::before` / `::after` layers (`z-index: -1`, `pointer-events: none`, `contain: strict`) cross-fade and drift the five pastel sweeps (`--ambient-blush-peach`, `--ambient-ice-periwinkle`, `--ambient-celadon-mint`, `--ambient-wisteria-lilac`, `--ambient-warm-champagne`, low alpha, deeper in dark). `transform` and `opacity` only, `47s` to `97s` loops, no script. Static under `prefers-reduced-motion`, hidden under `forced-colors` and print. Keep it off 3D viewports and editor panels |
| `.brand-ambient-quiet` | Faint backdrop for long reads | Add beside `.brand-ambient` on docs, legal, changelog and post pages. Sets `--ambient-strength: 22%` (default `60%`) so the field never competes with text |
| `.brand-scroll` | Slim monochrome scrollbar | Every page gets it globally (`:root` and `*`); the class stays as an alias for the same look |

## Actions & overlays

| Primitive | Purpose | Notes |
| --- | --- | --- |
| `.brand-button` | `999px` pill CTA | Variants: `primary`, `secondary`, outline (default), `quiet`, `danger`, `glass`, `luminous` (`data-glow`). Sizes: `sm`, default, `lg`, `icon-only` |
| `[data-dropdown]` + `.brand-menu.brand-glass` | Portaled select or popover menu | Add `[data-dropdown="select"]` for option state + toast, or `"menu"` for action lists |
| `[data-context-target="<menuId>"]` | Right-click Liquid Glass menu | Opens `[data-context-menu]` at pointer position clamped inside viewport (`[data-context-open]` for button trigger) |
| `.brand-modal-backdrop` + `.brand-dialog` | Live modal dialog | Toggle with `[data-modal-open="<id>"]` / `[data-modal-close]` or `openBrandModal()` |
| `.brand-settings[data-brand-settings]` | Settings dialog: section list left, one section right | `a.brand-settings-link[href="#id"]` + `section.brand-settings-section#id` inside `.brand-settings-panel`; `initBrandSettings()` picks the section from the hash, fires `brand-settings:change`; under `640px` list and section take turns (`[data-settings-back]`) |
| `dialog.brand-frame-dialog` | Modal that frames a whole page (`showModal()`) | `96vw` max `960x680`, full screen under `640px`, `.brand-icon-close` pinned top right over the frame |
| `.brand-drawer-backdrop` + `.brand-drawer` | Slide-over floating inspector sheet | `380px` width, `280ms` X glide, container-queried, focus-trapped, toggle with `[data-drawer-open="<id>"]` / `[data-drawer-close]` |
| `.brand-cmdk-backdrop` + `.brand-cmdk` | Searchable `Ctrl+K` / `Cmd+K` command palette | Live filter, group hiding, empty state, focus trap, OS mod badge `[data-mod-key]`, toggle via `[data-cmdk-open]` |
| `.brand-shortcuts-backdrop` + `.brand-shortcuts` | Press `?` keyboard shortcuts matrix | Focus-trapped 2-column Liquid Glass reference sheet, toggle via `?` or `[data-shortcuts-open]` |
| `[data-tooltip]` | Instant-warm Liquid Glass tooltip | Desktop hover + keyboard focus |
| `.brand-toast-stack` + `.brand-toast-item` | Stacked actionable notification pills | Up to 3 stacked Liquid Glass pills, pause on hover, supports `Undo` button via `showBrandToast(msg, { actionLabel, onAction })` |
| `.brand-topbar` | `64px` icon-free navigation bar | Fixed `--nav-container` alignment |

## Forms & navigation

| Primitive | Purpose | Notes |
| --- | --- | --- |
| `.brand-input`, `.brand-textarea` | Text controls + invalid state | Unified `1px` border + `3px` halo on focus (`.is-invalid` for errors) |
| `.brand-range` | Silky slider (`--fill`) | Auto-synced progress fill via `syncRangeFill()` |
| `.brand-switch`, `.brand-check` | Spring toggle switch & checkbox | `220ms` spring thumb / SVG draw animation |
| `.brand-tabs` + `.brand-tab-indicator` | GPU-gliding underline tabs | `transform: translateX() scaleX()` active bar |
| `.brand-accordion` | Smooth expandable FAQ / settings | CSS `grid-template-rows: 0fr -> 1fr` fold |
| `.brand-avatar`, `.brand-avatar-group` | Interactive user stack | Opaque surface cutouts, hover fan-out, click `[data-avatar-toggle]` on `[data-avatar-group]` to expand/collapse `.brand-avatar-extra` items |
| `.brand-skeleton` | Shimmer placeholder bar | Pauses under `prefers-reduced-motion` |
| `.brand-prose`, `.brand-link`, `<code>` | Readable prose & inline code | High-contrast emphasis + crisp inline pill formatting |

## Code, docs & Crucible 3D

| Primitive | Purpose | Notes |
| --- | --- | --- |
| `.brand-editor` + `.syn-*` | Syntax-highlighted code block | Tokens: `comment`, `keyword`, `string`, `fn`, `number`, `prop`, `punct`. Supports `.is-active`, `.is-warn`, `.is-bad`, `.brand-lint-underline` |
| `.brand-lint-list` + `.brand-status` | Lint diagnostic rows | Semantic status icons (`ok`, `info`, `warn`, `bad`) + file/rule locators |
| `.brand-crumb`, `.brand-kbd`, `.brand-callout`, `.brand-table` | Documentation primitives | Borderless row-spaced tables + keycap pills + soft-tinted `info`/`warn` callouts |

## AI agent & motion primitives

| Primitive | Purpose | Notes |
| --- | --- | --- |
| `.brand-agent-card` | Container-queried agent block | Stacks compact sub-rows cleanly when placed inside narrow sidebars (`<= 380px`) |
| `.brand-thinking` + `.brand-spinner` + `.brand-shimmer-text` | Calm AI working indicator | Set `data-state="done"` to settle spinner into crisp `.brand-status.ok` check |
| `[data-tool-call]` + `.brand-tool-call` | Collapsible single-line tool call | Smooth grid fold revealing `.brand-tool-call-payload` arguments & timings |
| `[data-approval]` + `.brand-approval-slot` + `.brand-approval` | Animated human-in-the-loop gate bar | `280ms` collapsible entrance via `showBrandApproval()`, wire `[data-approval-action="approve" | "reject" | "reset"]` |
| `.brand-msg-actions` | Quiet reply action icons | Subtle opacity reveal on card hover or keyboard focus |
| `.brand-state-btn` + `[data-state-button]` | Locked-width state morph button | Morphs smoothly across `idle`, `loading`, and `success` without width jump |
| `.brand-magnetic` + `[data-magnetic]` | Tactile magnetic spring pull | Clamped to `+-5px` under `pointer: fine`, snaps back cleanly on unhover |
| `.brand-ring` | Circular SVG progress ring | Tabular `%` readout + smooth `stroke-dashoffset` sweep via `setBrandRingProgress()` |
| `[data-blur-group]` + `.brand-blur-in` | Staggered optical blur entrance | Clears `6px` blur + `10px` lift on scroll or `triggerBrandBlurIn()` |
| `[data-ticker]` + `.brand-ticker` | Smooth numeric roll (`tabular-nums`) | Configure via `data-prefix`, `data-suffix`, `data-decimals`, `data-duration`, replay via `animateBrandTicker()` |
| `[data-text-reveal]` + `.brand-text-reveal` | Achromatic luminance sweep | Smooth monochrome headline reveal, replay via `triggerBrandReveal()` |
| `[data-look-picker]` + `.brand-look-option` | Multi-option visual look picker | Keyboard `1`/`2`/`3` and arrow selection across 2 to 3 rendered options |

## JS exports (`brand.js` / `window.CodePawlBrand`)

- `initBrandUI(root)`
- `showBrandToast(message, toastOptions)`
- `copyBrandText(value)`
- `syncRangeFill(rangeElement)`
- `openBrandModal(modalElement)` / `closeBrandModal(modalElement)`
- `openBrandDrawer(drawerBackdrop)` / `closeBrandDrawer(drawerBackdrop)`
- `openBrandCommandPalette(paletteBackdrop)` / `closeBrandCommandPalette(paletteBackdrop)`
- `openBrandShortcuts(shortcutsBackdrop)` / `closeBrandShortcuts(shortcutsBackdrop)`
- `initBrandSettings(settingsRoot)`
- `closeAllDropdowns(exceptElement)`
- `showBrandApproval(slotElement, visible, resetDecision)`
- `setBrandRingProgress(ringElement, percentValue)`
- `triggerBrandBlurIn(container)`
- `animateBrandTicker(element)`
- `triggerBrandReveal(element)`

## Agent decision contract

| Need | Shared primitive | Hook / Attribute | Hard bound |
| --- | --- | --- | --- |
| `floating-hud` | `.brand-glass` | Floating overlay over `6px` media | `blur <= 18px` (`14px` default) |
| `select-popover` | `.brand-dropdown` + `.brand-menu` | `[data-dropdown="select"|"menu"]` | Portaled to `body`, `12px` edge pad |
| `context-menu` | `[data-context-target]` | `[data-context-menu]` | Clamped inside `clientWidth/Height` |
| `ai-progress` | `.brand-thinking` + `.brand-shimmer-text` | `data-state="working"|"done"` | Stops spinner on done/reduced-motion |
| `ai-approval` | `.brand-approval-slot` + `.brand-approval` | `showBrandApproval(slot, bool)` | `280ms` glide + ok/bad confirm |
| `side-inspector` | `.brand-drawer-backdrop` + `.brand-drawer` | `[data-drawer-open]` / `openBrandDrawer()` | `380px` width, container-queried |
| `action-feedback` | `.brand-state-btn` + `.brand-ring` | `[data-state-button]` / `setBrandRingProgress()` | Fixed width across `idle`/`loading`/`success` |
| `command-palette` | `.brand-cmdk-backdrop` + `.brand-cmdk` | `[data-cmdk]` / `Ctrl+K` or `Cmd+K` | Focus-trapped, fuzzy filter, empty state |
| `toast-stack` | `.brand-toast-stack` + `.brand-toast-item` | `showBrandToast(msg, { actionLabel, onAction })` | Max 3 stacked, pauses on hover |
| `look-picker` | `[data-look-picker]` | Radio `1`, `2`, `3` keys | 2 to 3 taste options |
| `numeric-stat` | `.brand-ticker` | `[data-ticker]` / `animateBrandTicker()` | Tabular nums, cancels when `document.hidden` |

## Quantitative rules & guardrails

| Rule ID | Bound | Do | Don't |
| --- | --- | --- | --- |
| `glass/floating-cap` | `blur <= 18px` | Reserve `.brand-glass` (`14px`) for HUDs, docks, menus, and drawers | Blur reading pages or exceed `18px` |
| `glass/no-glass-on-glass` | `1 layer + fallback` | Keep floating glass single-layer and honor `prefers-reduced-transparency` | Stack nested `backdrop-filter` panels or drop high-contrast outlines |
| `surface/no-dividers` | `0 border-y` | Separate rows with gaps, `--surface-2` pills, or `1px` inset rings | Stack `<hr>`, `border-top`, or `border-bottom` dividers |
| `media/multi-ratio-6px` | `6px corners` | Ship `21:9`, `16:9`, `16:10`, `4:5`, `1:1` pure geometry or Crucible renders | Put plants, tables, windows, or baked HUD text inside cover images |
| `chrome/monochrome-cta` | `0 raw #hex` | Use monochrome `999px` pills (`--action`) and `tokens.json` vars | Put molten orange or icons inside topbar CTA buttons |
| `icons/two-tier-mono` | `16 / 24px` | Pair bare `16-20px` indicators and `24-28px` `2px` icons with icon-free topbar buttons | Wrap icons in grey square tiles or stack pill badge clouds |
| `a11y/focus-trap` | `Tab loop` | Trap Tab focus in dialogs, drawers, and command palettes and restore focus on Escape | Let keyboard focus escape overlays |
| `layout/container-query` | `<= 380px stack` | Add `@container (max-width: 380px)` on cards, tool rows, and bars | Rely solely on window breakpoints or clip mono lines |
| `motion/ambient-backdrop` | `<= 3 fields, >= 60s` | Drift and cross-fade low-alpha sweeps with `transform` and `opacity` only, static under reduced motion | Animate colour or blur, run a rAF loop, add noise canvases, or let text lose contrast |
| `motion/asymmetric-gpu` | `180 / 320ms` | Animate `transform` & `opacity`, cancel rAF on `document.hidden` | Use `transition: all` or skip `prefers-reduced-motion` |
| `overlay/portal-clamped` | `12px edge pad` | Portal open menus to `body`, anchor to trigger edge, clamp to `clientWidth` | Trap fixed popovers inside blur ancestors or measure closed scaled rects |
| `agent/approval-gate` | `280ms slot` | Glide `.brand-approval-slot` cleanly when ready and confirm state | Pop unstyled confirm boxes mid-flight |
| `code/active-line-tint` | `>= 4.5:1 AA` | Highlight focused lines via `--code-active-line` | Dim neighbor context lines below AA contrast |
| `studio/axis-and-select` | `X/Y/Z + orange` | Reserve `--axis-x/y/z` for transforms and molten highlight for 3D selection | Bleed molten orange into web CTAs or form focus rings |
| `copy/no-slop-punctuation` | `clean prose` | Write direct English/Vietnamese prose paired with crisp icons | Emit em/en dashes, middle dots, or semicolons |

## Shared icon sprite (`icons.svg`)

- Exported from `@codepawl/theme/icons.svg` and injected into HTML templates with `<!--brand:icons-->` right after `<!--brand:sprite-->`.
- All 32 symbols share a `24x24` grid with `2px` round-cap / round-join monochrome geometry (`currentColor` inherits parent contrast automatically).
- Keep standard UI utility actions in Core UI (single MIT-style `2px` baseline) and craft bespoke monochrome geometry for Crucible 3D tools and hero feature cards.
- Render any symbol cleanly with `<svg aria-hidden="true"><use href="#i-gizmo"/></svg>` inside `.brand-button.icon-only`, `.brand-empty`, or `.brand-icon-grid` (`.brand-icon-card` + `.brand-icon-name`).
- **Core UI (22)**: `i-check`, `i-cross`, `i-warn`, `i-info`, `i-search`, `i-x`, `i-tick`, `i-chevron`, `i-arrow-up`, `i-copy`, `i-down`, `i-upload`, `i-retry`, `i-play`, `i-stop`, `i-sliders`, `i-layers`, `i-lock`, `i-thumb-up`, `i-eye`, `i-trash`, `i-plus`.
- **Crucible 3D & AI (10)**: `i-spark`, `i-cube`, `i-camera`, `i-gizmo`, `i-wireframe`, `i-glaze`, `i-keyframe`, `i-sun-light`, `i-viewport`, `i-code`.

## Verification pipeline

```sh
node theme/build.mjs
node theme/check-brand.mjs brandkit.html theme/brand.js CodePawl Crucible
node ~/.agents/skills/tasteful/scripts/check-tasteful.mjs theme --skip-brand
node ~/.agents/tools/house-lint/house-lint.mjs theme
```
