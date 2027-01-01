# CodePawl Design System (DESIGN.md)

Generated from `theme/tokens.json` via `node theme/build.mjs`. Edit `tokens.json`, never this file.
Local-only SSOT synced into `codepawl-web`, `batten`, and new apps via `node theme/sync-theme.mjs`.

## Agent Quick Spec (10-Second Rules)

- **Single style:** Minimal Monochrome Gallery + Floating Glass.
- **Canvas:** flat `#fafafa` light / `#111114` dark (`--bg`). Quiet secondary fills `--surface-2` (`4%` light / `5%` dark).
- **Actions:** `999px` monochrome pill CTAs (`--action` `#181818` light / `#ffffff` dark, `--action-fg` inverted).
- **Reserved accent:** `--signal` Proof Red (`#c83226` light / `#f05248` dark) strictly for surgical diagram/data highlights, never buttons or focus rings.
- **Glass:** `.brand-glass` (`14px` blur) strictly on floating overlays, menus, popovers, and command palettes (never nested, never on reading pages).
- **Logo:** exact bare `CodePawl/codepawl-mark.svg` CP-1 one-stroke Posca-marker `cp` doodle mark (`20px` next to `21px` lowercase `codepawl` in `Pawl Sans 700`), zero tiles, shadows, or subtitles.
- **Blueprint covers:** pure-vector Figma-style `.bp-cover` / `.bp-stage` / `.bp-scene` primitives live in `theme/brand.css` (dot-grid canvas, `--bp-card` fill, `--signal` Proof Red callouts, zero raster glass covers).
- **Device-relative sizing:** scale gutters, spacing, and headings relatively with `--gutter`, `--section-gap`, `--section-pad`, `--group-gap`, `--prose-max`, `clamp()`, and `@container` so phone, tablet, laptop, and ultrawide each fit naturally.
- **Syntax-highlighted code:** render multi-line code inside `.brand-code-block` or `.brand-editor` on adaptive `--code-bg` (`#f6f6f8` light / `#17161a` dark) with `--syn-*` WCAG-AA tokens and a quiet language/copy header.
- **Role-based sections:** give each band one clear job via `.brand-section` / `.brand-section-band` with `>= 2.5x` macro-vs-micro gap instead of cramming mixed roles together.
- **Never add:** pastel ambient haze, halftone dots, orange chrome, horizontal divider lines, eyebrow kickers, fake corner HUD telemetry, nested card borders, decorative pill chips, em/en dashes, or middle dots.

### Page Archetypes

| Archetype | Layout & density | Key tokens / primitives |
| --- | --- | --- |
| **Landing** (`codepawl.com`) | Flat canvas, `64px` icon-free topbar, calm hero + `999px` pill CTA, max 3 to 5 sections, quiet footer | `--bg`, `--surface-2`, `--action`, `--radius-pill`, `--radius-media` |
| **Docs & Blog** | Centered prose (`623-660px`, `17px/28px`), wide `<figure>` media, syntax-highlighted code (`--code-bg`) | `--code-bg`, `--syn-*`, `--code-active-line`, `--font-mono` |
| **Tool & App** (`batten`, `loupe`) | Working canvas fills 70%+ of viewport, compact `8px` controls (`36px` height), floating glass overlays | `tailwind.css` shadcn / `solidcn` bridge, `.brand-glass`, `--radius-control` |
| **Experiment** | Focused single-column showcase, real live artifact + concise notes, zero marketing fluff | `--font-display`, `--font-mono`, real outputs |

### Component Stack Routing (Local-Only, Zero npm Publish)

- **React + Tailwind v4 apps:** copy any needed component directly from **shadcn/ui** into `src/components/ui/`, styled automatically via vendored `tailwind.css`.
- **SolidJS + Tailwind v4 apps (`batten`):** copy any needed component from **Solid UI / `solidcn`** (Kobalte + corvu) into `src/components/ui/`, styled automatically via vendored `tailwind.css`.
- **Static HTML / docs:** vendor `tokens.css` + `brand.css` + `site-shell.css`.
- **Sync command:** `node ~/Documents/brand/theme/sync-theme.mjs --dir <repo-or-app>` (copies files into the target repo so CI/Cloudflare builds never depend on external paths or npm).

## Palette & Theme Tokens

| Token | Value | Use |
| --- | --- | --- |
| `white` | `#ffffff` | Elevated light card surface, dark-mode ink, primary button text on light |
| `paper` | `#ffffff` | Alias of pure white canvas for legacy surfaces and light icon tiles |
| `ink` | `#0d0d0d` | Primary light-mode text, 2px monochrome icons, dark-mode primary button ink |
| `ink-dark` | `#111114` | Primary dark page canvas (#111114) |
| `charcoal` | `#181818` | Primary light-mode pill CTA fill (#181818) |
| `charcoal-on-dark` | `#222226` | Elevated dark container surface |
| `shadow` | `#181818` | Dark mark shade on light |
| `shadow-on-dark` | `#1c1c20` | Dark mark shade on dark |
| `face-shadow` | `#d4d4d8` | Soft neutral shade inside marks |
| `proof` | `#c83226` | Proof Red surgical highlight for blueprint datum lines, media markers, and winning chart series (light #c83226, dark #f05248) |
| `proof-deep` | `#a4241a` | Deep Proof Red for hover/active data emphasis |
| `proof-bright` | `#f05248` | Dark-mode Proof Red surgical highlight (#f05248) |

### Light & Dark Semantic Roles

| CSS Variable | Light | Dark |
| --- | --- | --- |
| `--bg` | `#fafafa` | `#111114` |
| `--surface` | `#ffffff` | `#18181c` |
| `--surface-2` | `rgba(13, 13, 13, 0.04)` | `rgba(255, 255, 255, 0.05)` |
| `--surface-hover` | `rgba(13, 13, 13, 0.06)` | `rgba(255, 255, 255, 0.09)` |
| `--fg` | `#0d0d0d` | `#ffffff` |
| `--muted` | `rgba(13, 13, 13, 0.60)` | `rgba(255, 255, 255, 0.70)` |
| `--subtle` | `rgba(13, 13, 13, 0.44)` | `rgba(255, 255, 255, 0.54)` |
| `--accent` | `#0d0d0d` | `#ffffff` |
| `--action` | `#181818` | `#ffffff` |
| `--action-fg` | `#ffffff` | `#0d0d0d` |
| `--signal` | `#c83226` | `#f05248` |
| `--signal-tint` | `rgba(200, 50, 38, 0.08)` | `rgba(240, 82, 72, 0.14)` |
| `--bp-card` | `#ffffff` | `#202026` |
| `--line` | `rgba(13, 13, 13, 0.10)` | `rgba(255, 255, 255, 0.12)` |
| `--glass-bg` | `rgba(255, 255, 255, 0.72)` | `rgba(24, 24, 28, 0.66)` |
| `--glass-border` | `rgba(255, 255, 255, 0.85)` | `rgba(255, 255, 255, 0.16)` |
| `--glass-ring` | `rgba(13, 13, 13, 0.08)` | `rgba(0, 0, 0, 0.36)` |
| `--glass-shadow` | `0 8px 28px rgba(13, 13, 13, 0.08)` | `0 12px 32px rgba(0, 0, 0, 0.38)` |
| `--glass-blur` | `14px` | `14px` |
| `--ok` | `#2e7d4f` | `#5fc48a` |
| `--warn` | `#b26a00` | `#f0b34a` |
| `--bad` | `#c0392b` | `#ee7a6c` |
| `--info` | `#1d63b8` | `#6cb2ff` |
| `--code-bg` | `#f6f6f8` | `#17161a` |
| `--code-active-line` | `rgba(13, 13, 13, 0.05)` | `rgba(255, 255, 255, 0.06)` |
| `--syn-comment` | `#6e6e77` | `#8a8a96` |
| `--syn-keyword` | `#9b3b1e` | `#ff8f6b` |
| `--syn-string` | `#236b43` | `#6ad196` |
| `--syn-fn` | `#1d5fa8` | `#7ab8ff` |
| `--syn-number` | `#a85a00` | `#f3b859` |
| `--syn-prop` | `#4f46a5` | `#c4b5fd` |
| `--syn-type` | `#0f6b74` | `#5cd3d9` |
| `--syn-op` | `#5a5a66` | `#b4b4c2` |
| `--syn-punct` | `#6e6e77` | `#9b9ba8` |

## Typography, Shape, Layout & Motion

- **Wordmark font**: `"Pawl Sans", "Sarasa UI SC", "Noto Sans CJK SC", "PingFang SC", "Hiragino Sans", "Microsoft YaHei UI", "Malgun Gothic", system-ui, sans-serif` (weight `700`, logos only)
- **Display & UI font**: `"Pawl Sans", "Sarasa UI SC", "Noto Sans CJK SC", "PingFang SC", "Hiragino Sans", "Microsoft YaHei UI", "Malgun Gothic", system-ui, sans-serif` (display weight `600`, tracking `-0.025em`)
- **Mono font**: `"Pawl Mono", "Sarasa Mono SC", "Noto Sans Mono CJK SC", "MS Gothic", ui-monospace, monospace`
- **Fonts URL**: `./theme/fonts.css`
- **Spacing scale**: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `72px`
- `--nav-container`: `min(1200px, calc(100% - 48px))`
- `--gutter`: `clamp(16px, 4vw, 48px)`
- `--section-gap`: `clamp(56px, 8vw, 104px)`
- `--section-pad`: `clamp(40px, 6vw, 80px)`
- `--group-gap`: `clamp(16px, 2.5vw, 28px)`
- `--prose-max`: `68ch`

### Type Scale

| Role | Size |
| --- | --- |
| `hero` | `64px` |
| `h1` | `48px` |
| `h2` | `28px` |
| `h3` | `20px` |
| `body` | `16px` |
| `small` | `13px` |

### Shape & Radii

| Token | Value |
| --- | --- |
| `radius-media` | `6px` |
| `radius-plate` | `16px` |
| `radius-card` | `12px` |
| `radius-chip` | `6px` |
| `radius-pill` | `999px` |
| `icon-tile-radius-percent` | `22%` |
| `icon-mark-percent` | `68%` |
| `mark-lockup-scale` | `0.92em` |
| `navbar-mark-px` | `20px` |
| `radius-control` | `8px` |

### Motion

| Token | Value |
| --- | --- |
| `--duration-fast` | `120ms` |
| `--duration-base` | `180ms` |
| `--duration-overlay` | `220ms` |
| `--duration-slow` | `320ms` |
- `--ease`: `cubic-bezier(0.22, 1, 0.36, 1)`
- `--ease-out`: `cubic-bezier(0.23, 1, 0.32, 1)`
- `--ease-in-out`: `cubic-bezier(0.77, 0, 0.175, 1)`
- `--ease-spring`: `cubic-bezier(0.34, 1.24, 0.64, 1)`

## Marks & Media

- **Concept**: Bare monochrome CP-1 one-stroke Posca-marker cp doodle mark, rendered without square dark tiles or drop shadows. Never paw prints, gears, or cogs.
- **Lockup scale**: 1:1 with wordmark letter height (0.92em in .brand-lockup, 19-20px in navbars next to 21-22px lowercase Pawl Sans).
- **Subtitles**: Never place role subtitles under or beside logos.
- **Media corner radius**: `6px`
- **Product showcases**: Pure-vector Figma-style Blueprint Frame covers (.bp-cover), real product screenshots, and live tool outputs across multi-ratio surfaces (21:9, 16:9, 16:10, 4:5, 1:1) with zero raster glass covers or baked HUD overlays.
- **Post grid layout**: Clean 3-column square-cover grid (repeat(3, minmax(0, 1fr)) desktop, 2 tablet, 1 mobile) for feeds, left-aligned Pawl Sans 600 title, and quiet Category + Date line.

| Mark | Source File | ViewBox |
| --- | --- | --- |
| `codepawl` | `CodePawl/codepawl-mark.svg` | `0 0 64 64` |
| `batten` | `CodePawl/products/batten-mark.svg` | `0 0 64 64` |
| `loupe` | `CodePawl/products/loupe-mark.svg` | `0 0 64 64` |
| `marrow` | `CodePawl/products/marrow-mark.svg` | `0 0 64 64` |

## Generated Files & Verification

- `theme/tokens.json`: canonical SSOT.
- `theme/tokens.css`: framework-agnostic CSS custom properties.
- `theme/tailwind.css`: Tailwind v4 `@theme inline` bridge mapping standard shadcn/ui and `solidcn` variables (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`) straight to CodePawl tokens.
- `theme/fonts.css` & `theme/fonts/`: self-hosted `Pawl Sans` + `Pawl Mono` v0.2.0 (`core`/`sym` WOFF2s, SIL OFL 1.1).
- `theme/brand.css` & `theme/brand.js`: shared vanilla CSS primitives and runtime (`initBrandUI()`).
- `theme/site-shell.css` & `theme/site-shell.js`: shared topbar and page shell.
- `theme/icons.svg`: shared `24x24` `2px`-stroke monochrome icon sprite.

```sh
node theme/build.mjs
node theme/check-brand.mjs brandkit.html theme/brand.js theme/icons.svg CodePawl
house-lint --only ui brandkit.html theme/brand.css
```
