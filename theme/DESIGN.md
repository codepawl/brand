# CodePawl & Crucible Design System (DESIGN.md)

Generated from `theme/tokens.json` via `node theme/build.mjs`. Edit `tokens.json`, never this file.
Applies to `codepawl.com`, `an.codepawl.com`, and `crucible.codepawl.com`.

## Visual Identity

- **Style**: Light Liquid Glass + Dreamy Pure Geometry + OpenAI Minimalism (locked 2026-12-17)
- **Chrome**: Flat near-achromatic minimal reading canvases (theme.light / theme.dark), paired with a restrained Light Liquid Glass layer (.brand-glass, 14px blur, 1px specular edge) reserved strictly for floating overlays, HUDs, command bars, popovers, and custom .brand-dropdown / .brand-menu.brand-glass menus. Full monochrome component primitives: 999px pill buttons (primary #181818 light / #ffffff dark, secondary 4%, outline, quiet, danger, glass), hairline inputs/select triggers/switches/sliders, GPU-gliding underline tabs, dashed empty slots, centered-X dialogs, GPU-only origin-aware motion (ease, ease-out, ease-in-out, ease-spring), bare flat monochrome marks, and 2px-stroke rounded monochrome icons. Zero halftone dot backgrounds, zero warm paper #f8f7f1, zero orange web buttons.
- **Ambient**: Optional .brand-ambient backdrop: two stacked light-field layers of the 5 pastel sweeps (blush-peach, ice-periwinkle, celadon-mint, wisteria-lilac, warm champagne) at low alpha, cross-fading and drifting over about 90 seconds with transform and opacity only, static under reduced motion, hidden under forced colors. Reading canvases stay #ffffff / #111114.

## Palette & Theme Tokens

| Token | Value | Use |
| --- | --- | --- |
| `white` | `#ffffff` | Primary light page canvas, dark-mode ink, primary button text on light |
| `paper` | `#ffffff` | Alias of pure white canvas for legacy surfaces and light icon tiles |
| `ink` | `#0d0d0d` | Primary light-mode text, 2px monochrome icons, dark-mode primary button ink |
| `ink-dark` | `#111114` | Primary dark page canvas (#111114) |
| `charcoal` | `#181818` | Primary light-mode pill CTA fill (#181818) |
| `charcoal-on-dark` | `#222226` | Elevated dark container surface |
| `shadow` | `#181818` | Dark mark shade on light |
| `shadow-on-dark` | `#1c1c20` | Dark mark shade on dark |
| `face-shadow` | `#d4d4d8` | Soft neutral shade inside marks |
| `molten` | `#fc9132` | Reserved strictly for 3D render/product glow, never web chrome or buttons |
| `molten-deep` | `#df5829` | Reserved strictly for 3D render/product highlights, never web chrome |
| `molten-glow` | `#ffb25e` | Motion peak inside 3D/product glow only |

### Light & Dark Semantic Roles

| CSS Variable | Light | Dark |
| --- | --- | --- |
| `--bg` | `#ffffff` | `#111114` |
| `--surface` | `#ffffff` | `#18181c` |
| `--surface-2` | `rgba(13, 13, 13, 0.04)` | `rgba(255, 255, 255, 0.05)` |
| `--surface-hover` | `rgba(13, 13, 13, 0.06)` | `rgba(255, 255, 255, 0.09)` |
| `--fg` | `#0d0d0d` | `#ffffff` |
| `--muted` | `rgba(13, 13, 13, 0.60)` | `rgba(255, 255, 255, 0.70)` |
| `--subtle` | `rgba(13, 13, 13, 0.44)` | `rgba(255, 255, 255, 0.54)` |
| `--accent` | `#0d0d0d` | `#ffffff` |
| `--action` | `#181818` | `#ffffff` |
| `--action-fg` | `#ffffff` | `#0d0d0d` |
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
| `--viewport-select` | `#fc9132` | `#fc9132` |

## Typography, Shape, Layout & Motion

- **Wordmark font**: `"Plus Jakarta Sans", system-ui, sans-serif` (weight `600`, logos only)
- **Display & UI font**: `"Inter", system-ui, sans-serif` (display weight `500`, tracking `-0.032em`)
- **Mono font**: `"JetBrains Mono", ui-monospace, monospace`
- **Fonts URL**: `https://fonts.googleapis.com/css2?family=Inter:opsz,wght@14..32,400..700&family=Plus+Jakarta+Sans:wght@600;700&family=JetBrains+Mono:wght@400;500&display=swap`
- **Spacing scale**: `4px`, `8px`, `12px`, `16px`, `24px`, `32px`, `48px`, `72px`
- `--nav-container`: `min(1200px, calc(100% - 48px))`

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

## Marks & Media Surfaces

- **Concept**: Concept A monochrome geometric (CodePawl Tri-Pawl aperture, Crucible Faceted vessel), rendered bare without square dark tiles or drop shadows. Never cartoon eyes, paw prints, ratchets, gears, or cogs.
- **Lockup scale**: 1:1 with wordmark letter height (0.92em in .brand-lockup, 19-20px in navbars next to 21-22px lowercase Plus Jakarta Sans).
- **Subtitles**: Never place role subtitles (such as Studio or Engine 3D) under or beside logos.
- **Media corner radius**: `6px`
- **Product showcases**: Real Crucible 3D renders across multi-ratio surfaces (21:9 banners, 16:9 heroes and video cards, 16:10 viewports, and 1:1 galleries, zero baked HUD overlays).
- **Editorial covers & banners**: Diverse pure optical and mathematical geometry across seamless dreamy pastel light-field sweeps (16:9 heroes/slides/video, 21:9 headers, 4:5 portrait cards, and 1:1 posts, always 6px corners). Mix translucent liquid-glass curving ribbons, optical refractive lenses, Mobius minimal loops, stepped architectural reliefs, and nested polyhedra floating off-center in 65-70% endless pastel atmospheric mist with soft-focus optical halation, gentle caustics, and subtle film grain. Strict bans: zero nature, plants, grass, trees, flowers, water, windows, table ledges, dark blacks, sharp CGI gloss, sci-fi neon, or text overlays. Rotate 5 pastel sweeps across a series: blush-peach, ice-periwinkle, celadon-mint, wisteria-lilac, warm champagne.
- **Post grid layout**: OpenAI News 3-column square-cover grid (repeat(3, minmax(0, 1fr)) desktop, 2 tablet, 1 mobile) for post feeds, complemented by 21:9 banners, 16:9 heroes/video/slides, 16:10 viewport frames, and 4:5 editorial cards, each with 6px corners, left-aligned Inter 500 title, and quiet Category + Date line.

| Mark | Source File | ViewBox |
| --- | --- | --- |
| `codepawl` | `CodePawl/codepawl-mark.svg` | `0 0 64 64` |
| `crucible` | `Crucible/crucible-mark.svg` | `0 0 64 64` |

## Reusable Runtime & Agent Contract

- `@codepawlhq/theme`: published npm package exposing `tokens.css`, `tokens.json`, `tokens.dtcg.json`, `brand.css`, `brand.js`, `site-shell.css`, `site-shell.js`, `icons.svg`, `DESIGN.md`, `components.md`, `assets/*`, and the `codepawl-theme` sync CLI.
- `@codepawlhq/ui`: typed React 19+ component library built on `@codepawlhq/theme`.
- `theme/tokens.json`: canonical source of truth for palette, type, shape, motion, marks, and art direction.
- `theme/tokens.css`: token-only CSS custom properties export generated by `build.mjs`.
- `theme/tokens.dtcg.json`: W3C DTCG 2025.10 export generated by `build.mjs`.
- `theme/brand.css` & `theme/brand.js`: shared component styles and runtime (`initBrandUI()`).
- `theme/components.md`: component index, agent decision contract, and quantitative bounds.
- `theme/icons.svg`: shared `24x24` `2px`-stroke monochrome icon sprite (`<!--brand:icons-->`).

## Hard Slop Bans & Verification

- No decorative `rounded-full` pill badge chips, status dots, or grey square icon tiles.
- No `<hr>` dividers, eyebrow labels above headings, colored left-border callouts, or card-in-card stacked borders.
- No `backdrop-filter: blur(>18px)` full-page glass cards or glass-on-glass stacking.
- No orange web CTAs or focus rings (molten orange is reserved strictly for 3D scene highlights and viewport selection).
- No em dashes, en dashes, middle dots, or semicolons in UI and editorial prose.
- No foreign 3D viewers (such as raw Three.js templates or React Bits `ModelViewer`): use Crucible for realtime 3D.

```sh
node theme/build.mjs
node theme/check-brand.mjs brandkit.html theme/brand.js theme/icons.svg CodePawl Crucible
node ~/.agents/skills/tasteful/scripts/check-tasteful.mjs theme --skip-brand
node ~/.agents/tools/house-lint/house-lint.mjs theme
```
