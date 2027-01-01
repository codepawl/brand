// Brand theme build.
//   node theme/build.mjs                      refresh brand.css from tokens.json and rebuild brandkit.html
//   node theme/build.mjs <source.html> <out>  compile any page that uses the brand includes
//
// Includes a source page can use:
//   <!--brand:fonts-->                 the Google Fonts links (Latin and Vietnamese)
//   <!--brand:fonts ja-->              extra fonts for a page in that language (ja, ko, zh); set <html lang> to match
//   <!--brand:css-->                   brand.css inlined in a <style>
//   <!--brand:sprite-->                both marks as <symbol>s (put once, right after <body>)
//   <!--brand:icons-->                 shared 24x24 UI and media icon sprite (put once after <body>)
//   <!--brand:mark codepawl-->         a mark as <svg><use>: light, recoloured through --mark-* on an ancestor
//   <!--brand:mark codepawl inline-->  a full inline copy, needed for per-layer motion (.brand-animate)
// Extra words after the name become extra classes: <!--brand:mark codepawl inline brand-animate-->
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const themeFolder = dirname(fileURLToPath(import.meta.url));
const brandFolder = resolve(themeFolder, '..');
const tokens = JSON.parse(readFileSync(resolve(themeFolder, 'tokens.json'), 'utf8'));

function declarations(entries, indent) {
  return entries.map(([name, value]) => `${indent}--${name}: ${value};`).join('\n');
}

function tokenBlock() {
  const palette = Object.entries(tokens.palette);
  const shape = [
    ['radius-media', `${tokens.shape['radius-media']}px`],
    ['radius-plate', `${tokens.shape['radius-plate']}px`],
    ['radius-card', `${tokens.shape['radius-card']}px`],
    ['radius-chip', `${tokens.shape['radius-chip']}px`],
    ['radius-control', `${tokens.shape['radius-control']}px`],
    ['radius-pill', `${tokens.shape['radius-pill']}px`],
    ['mark-lockup-scale', `${tokens.shape['mark-lockup-scale']}em`],
    ['navbar-mark-px', `${tokens.shape['navbar-mark-px']}px`],
  ];
  const space = tokens.space.map((pixels, index) => [`space-${index + 1}`, `${pixels}px`]);
  const type = [
    ['font-wordmark', tokens.type.wordmark],
    ['font-wordmark-weight', tokens.type.wordmarkWeight],
    ['font-display', tokens.type.languages.default.display],
    ['font-text', tokens.type.languages.default.text],
    ['font-mono', tokens.type.mono],
    ['font-display-weight', tokens.type.displayWeight],
    ['font-display-tracking', tokens.type.displayTracking],
  ];
  const languageRules = Object.entries(tokens.type.languages)
    .filter(([language]) => language !== 'default')
    .map(([language, fonts]) => `:lang(${language}) {
  --font-display: ${fonts.display};
  --font-text: ${fonts.text};
}`);
  const mark = [
    ['mark-body', 'var(--charcoal)'],
    ['mark-shadow', 'var(--shadow)'],
    ['mark-face', 'var(--white)'],
    ['mark-face-shadow', 'var(--face-shadow)'],
    ['mark-eye', 'var(--ink)'],
  ];
  const fixed = [
    ...palette,
    ...type,
    ...shape,
    ...(tokens.layout ? Object.entries(tokens.layout) : []),
    ...space,
    ['ease', tokens.motion.ease],
    ...(tokens.motion.easeOut ? [['ease-out', tokens.motion.easeOut]] : []),
    ...(tokens.motion.easeInOut ? [['ease-in-out', tokens.motion.easeInOut]] : []),
    ...(tokens.motion.easeSpring ? [['ease-spring', tokens.motion.easeSpring]] : []),
    ['duration-fast', `${tokens.motion.durations.fast}ms`],
    ['duration-base', `${tokens.motion.durations.base}ms`],
    ...(tokens.motion.durations.overlay ? [['duration-overlay', `${tokens.motion.durations.overlay}ms`]] : []),
    ['duration-slow', `${tokens.motion.durations.slow}ms`],
    ['invert-bg', tokens.invert.bg],
    ['invert-text', tokens.invert.text],
    ['invert-muted', tokens.invert.muted],
    ['invert-border', tokens.invert.border],
    ['line-accent', 'color-mix(in srgb, var(--fg) 24%, transparent)'],
    ...mark,
  ];
  const light = [
    ...Object.entries(tokens.theme.light),
    ['shadow-elevated', tokens.elevation.light],
  ];
  const dark = [
    ...Object.entries(tokens.theme.dark),
    ['shadow-elevated', tokens.elevation.dark],
  ];
  return [
    ':root {',
    declarations(fixed, '  '),
    declarations(light, '  '),
    '  color-scheme: light;',
    '}',
    '@media (prefers-color-scheme: dark) {',
    '  :root:not([data-theme="light"]) {',
    declarations(dark, '    '),
    '    color-scheme: dark;',
    '  }',
    '}',
    ':root[data-theme="dark"],',
    '[data-theme="dark"] {',
    declarations(dark, '  '),
    '  color-scheme: dark;',
    '}',
    '[data-theme="light"] {',
    declarations(light, '  '),
    '  color-scheme: light;',
    '}',
    ...languageRules,
  ].join('\n');
}

function refreshCss() {
  const cssPath = resolve(themeFolder, 'brand.css');
  const css = readFileSync(cssPath, 'utf8').replace(/\r\n/g, '\n');
  const pattern = /\/\* tokens:start \*\/[\s\S]*?\/\* tokens:end \*\//;
  if (!pattern.test(css)) {
    throw new Error('brand.css has lost its tokens:start / tokens:end markers');
  }
  const next = css.replace(pattern, () => `/* tokens:start */\n${tokenBlock()}\n/* tokens:end */`);
  writeFileSync(cssPath, next);
  return next;
}

function markInner(name) {
  const mark = tokens.marks[name];
  if (!mark) {
    throw new Error(`unknown mark "${name}"`);
  }
  const svg = readFileSync(resolve(brandFolder, mark.file), 'utf8');
  const inner = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/<title>[\s\S]*?<\/title>/, '')
    .replace(/<style>[\s\S]*?<\/style>/, '')
    // The fill sits on each layer itself, so it survives inside a <use> copy, where page selectors cannot reach.
    .replace(/class="(body|shadow|face|face-shadow|eye)"/g, 'class="$1" style="fill:var(--mark-$1)"');
  return { inner, viewBox: mark.viewBox };
}

function label(name) {
  const labels = {
    codepawl: 'CodePawl',
    batten: 'batten',
    loupe: 'loupe',
    marrow: 'marrow',
  };
  return labels[name] ?? name;
}

function sprite() {
  const symbols = Object.keys(tokens.marks).map((name) => {
    const { inner, viewBox } = markInner(name);
    return `<symbol id="brand-mark-${name}" viewBox="${viewBox}">${inner}</symbol>`;
  });
  return `<svg class="brand-sprite" aria-hidden="true">${symbols.join('')}</svg>`;
}

function iconSprite() {
  const iconsPath = resolve(themeFolder, 'icons.svg');
  const iconsMarkup = readFileSync(iconsPath, 'utf8')
    .replace(/\r\n/g, '\n')
    .replace(/^<\?xml[^>]*>\s*/i, '')
    .replace(/\s+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/, '');
  return iconsMarkup.trim();
}

function markTag(argumentText) {
  const [name, ...rest] = argumentText.trim().split(/\s+/);
  const inline = rest.includes('inline');
  const classes = ['brand-mark', `brand-mark-${name}`, ...rest.filter((word) => word !== 'inline')].join(' ');
  const { inner, viewBox } = markInner(name);
  const open = `<svg class="${classes}" viewBox="${viewBox}" role="img" aria-label="${label(name)}">`;
  if (inline) {
    // A second inline copy must not reuse the sprite's clip-path id.
    const unique = `inline-${name}-${markTag.count++}`;
    return `${open}${inner.replaceAll('blob-clip', `blob-clip-${unique}`)}</svg>`;
  }
  // The symbol already carries the mark's viewBox, and a <use> copy is laid out from 0,0. The outer svg therefore
  // keeps only the width and height: repeating the offset here shifts the copy and crops its top and left edges.
  const [, , width, height] = viewBox.split(' ');
  const useOpen = `<svg class="${classes}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${label(name)}">`;
  return `${useOpen}<use href="#brand-mark-${name}"/></svg>`;
}
markTag.count = 0;

export function compile(sourcePath, outPath, css) {
  const fontLink = (url) => `<link rel="stylesheet" href="${url.replaceAll('&', '&amp;')}">`;
  const fonts = /^https?:\/\//.test(tokens.type.fontsUrl)
    ? '<link rel="preconnect" href="https://fonts.googleapis.com">\n' + fontLink(tokens.type.fontsUrl)
    : fontLink(tokens.type.fontsUrl);
  const runtimePath = resolve(themeFolder, 'brand.js');
  const runtimeJs = readFileSync(runtimePath, 'utf8')
    .replace(/\r\n/g, '\n')
    .replace(/^export\s+(?=function\b|const\b|let\b)/gm, '');
  const source = readFileSync(sourcePath, 'utf8').replace(/\r\n/g, '\n');
  const page = source
    .replace(/<!--brand:fonts-->/g, () => fonts)
    .replace(/<!--brand:fonts (\w+)-->/g, (whole, language) => fontLink(tokens.type.languages[language].fontsUrl))
    .replace(/<!--brand:css-->/g, () => `<style>\n${css}</style>`)
    .replace(/<!--brand:js-->/g, () => `<script>\n${runtimeJs}</script>`)
    .replace(/<!--brand:sprite-->/g, () => sprite())
    .replace(/<!--brand:icons-->/g, () => iconSprite())
    .replace(/<!--brand:mark ([^>]*?)-->/g, (whole, argumentText) => markTag(argumentText));
  writeFileSync(outPath, page);
  console.log(`built ${outPath} (${Math.round(page.length / 1024)} KB)`);
}

function sanitizeProse(text) {
  return String(text ?? '')
    .replaceAll('\u2014', ', ')
    .replaceAll('\u2013', ' to ')
    .replaceAll(';', ',');
}

function writeDesignMd() {
  const paletteRows = Object.entries(tokens.palette).map(
    ([name, value]) => `| \`${name}\` | \`${value}\` | ${sanitizeProse(tokens.paletteUse?.[name] ?? '')} |`,
  );
  const semanticKeys = [
    'bg',
    'surface',
    'surface-2',
    'surface-hover',
    'fg',
    'muted',
    'subtle',
    'accent',
    'action',
    'action-fg',
    'signal',
    'signal-tint',
    'bp-card',
    'line',
    'glass-bg',
    'glass-border',
    'glass-ring',
    'glass-shadow',
    'glass-blur',
    'ok',
    'warn',
    'bad',
    'info',
    'code-bg',
    'code-active-line',
    'syn-comment',
    'syn-keyword',
    'syn-string',
    'syn-fn',
    'syn-number',
    'syn-prop',
    'syn-type',
    'syn-op',
    'syn-punct',
    'viewport-select',
  ];
  const themeRows = semanticKeys
    .filter((key) => key in tokens.theme.light || key in tokens.theme.dark)
    .map((key) => `| \`--${key}\` | \`${tokens.theme.light[key] ?? ''}\` | \`${tokens.theme.dark[key] ?? ''}\` |`);
  const shapeRows = Object.entries(tokens.shape).map(
    ([name, value]) => {
      const unit = name.startsWith('radius-') || name.endsWith('-px') ? 'px' : name.endsWith('-percent') ? '%' : 'em';
      return `| \`${name}\` | \`${value}${unit}\` |`;
    },
  );
  const typeScaleRows = Object.entries(tokens.type.scale).map(
    ([name, value]) => `| \`${name}\` | \`${value}px\` |`,
  );
  const durationRows = Object.entries(tokens.motion.durations).map(
    ([name, value]) => `| \`--duration-${name}\` | \`${value}ms\` |`,
  );
  const markRows = Object.entries(tokens.marks).map(
    ([name, info]) => `| \`${name}\` | \`${info.file}\` | \`${info.viewBox}\` |`,
  );
  const spaceValues = tokens.space.map((px) => `\`${px}px\``).join(', ');
  const layoutEntries = Object.entries(tokens.layout ?? {})
    .map(([name, value]) => `- \`--${name}\`: \`${value}\``)
    .join('\n');

  const lines = [
    '# CodePawl Design System (DESIGN.md)',
    '',
    'Generated from `theme/tokens.json` via `node theme/build.mjs`. Edit `tokens.json`, never this file.',
    'Local-only SSOT synced into `codepawl-web`, `batten`, and new apps via `node theme/sync-theme.mjs`.',
    '',
    '## Agent Quick Spec (10-Second Rules)',
    '',
    '- **Single style:** Minimal Monochrome Gallery + Floating Glass.',
    '- **Canvas:** flat `#fafafa` light / `#111114` dark (`--bg`). Quiet secondary fills `--surface-2` (`4%` light / `5%` dark).',
    '- **Actions:** `999px` monochrome pill CTAs (`--action` `#181818` light / `#ffffff` dark, `--action-fg` inverted).',
    '- **Reserved accent:** `--signal` Proof Red (`#c83226` light / `#f05248` dark) strictly for surgical diagram/data highlights, never buttons or focus rings.',
    '- **Glass:** `.brand-glass` (`14px` blur) strictly on floating overlays, menus, popovers, and command palettes (never nested, never on reading pages).',
    '- **Logo:** exact bare `CodePawl/codepawl-mark.svg` CP-1 one-stroke Posca-marker `cp` doodle mark (`20px` next to `21px` lowercase `codepawl` in `Pawl Sans 700`), zero tiles, shadows, or subtitles.',
    '- **Blueprint covers:** pure-vector Figma-style `.bp-cover` / `.bp-stage` / `.bp-scene` primitives live in `theme/brand.css` (dot-grid canvas, `--bp-card` fill, `--signal` Proof Red callouts, zero raster glass covers).',
    '- **Device-relative sizing:** scale gutters, spacing, and headings relatively with `--gutter`, `--section-gap`, `--section-pad`, `--group-gap`, `--prose-max`, `clamp()`, and `@container` so phone, tablet, laptop, and ultrawide each fit naturally.',
    '- **Syntax-highlighted code:** render multi-line code inside `.brand-code-block` or `.brand-editor` on adaptive `--code-bg` (`#f6f6f8` light / `#17161a` dark) with `--syn-*` WCAG-AA tokens and a quiet language/copy header.',
    '- **Role-based sections:** give each band one clear job via `.brand-section` / `.brand-section-band` with `>= 2.5x` macro-vs-micro gap instead of cramming mixed roles together.',
    '- **Never add:** pastel ambient haze, halftone dots, orange chrome, horizontal divider lines, eyebrow kickers, fake corner HUD telemetry, nested card borders, decorative pill chips, em/en dashes, or middle dots.',
    '',
    '### Page Archetypes',
    '',
    '| Archetype | Layout & density | Key tokens / primitives |',
    '| --- | --- | --- |',
    '| **Landing** (`codepawl.com`) | Flat canvas, `64px` icon-free topbar, calm hero + `999px` pill CTA, max 3 to 5 sections, quiet footer | `--bg`, `--surface-2`, `--action`, `--radius-pill`, `--radius-media` |',
    '| **Docs & Blog** | Centered prose (`623-660px`, `17px/28px`), wide `<figure>` media, syntax-highlighted code (`--code-bg`) | `--code-bg`, `--syn-*`, `--code-active-line`, `--font-mono` |',
    '| **Tool & App** (`batten`, `loupe`) | Working canvas fills 70%+ of viewport, compact `8px` controls (`36px` height), floating glass overlays | `tailwind.css` shadcn / `solidcn` bridge, `.brand-glass`, `--radius-control` |',
    '| **Experiment** | Focused single-column showcase, real live artifact + concise notes, zero marketing fluff | `--font-display`, `--font-mono`, real outputs |',
    '',
    '### Component Stack Routing (Local-Only, Zero npm Publish)',
    '',
    '- **React + Tailwind v4 apps:** copy any needed component directly from **shadcn/ui** into `src/components/ui/`, styled automatically via vendored `tailwind.css`.',
    '- **SolidJS + Tailwind v4 apps (`batten`):** copy any needed component from **Solid UI / `solidcn`** (Kobalte + corvu) into `src/components/ui/`, styled automatically via vendored `tailwind.css`.',
    '- **Static HTML / docs:** vendor `tokens.css` + `brand.css` + `site-shell.css`.',
    '- **Sync command:** `node ~/Documents/brand/theme/sync-theme.mjs --dir <repo-or-app>` (copies files into the target repo so CI/Cloudflare builds never depend on external paths or npm).',
    '',
    '## Palette & Theme Tokens',
    '',
    '| Token | Value | Use |',
    '| --- | --- | --- |',
    ...paletteRows,
    '',
    '### Light & Dark Semantic Roles',
    '',
    '| CSS Variable | Light | Dark |',
    '| --- | --- | --- |',
    ...themeRows,
    '',
    '## Typography, Shape, Layout & Motion',
    '',
    `- **Wordmark font**: \`${tokens.type.wordmark}\` (weight \`${tokens.type.wordmarkWeight}\`, logos only)`,
    `- **Display & UI font**: \`${tokens.type.languages.default.display}\` (display weight \`${tokens.type.displayWeight}\`, tracking \`${tokens.type.displayTracking}\`)`,
    `- **Mono font**: \`${tokens.type.mono}\``,
    `- **Fonts URL**: \`${tokens.type.fontsUrl}\``,
    `- **Spacing scale**: ${spaceValues}`,
    layoutEntries,
    '',
    '### Type Scale',
    '',
    '| Role | Size |',
    '| --- | --- |',
    ...typeScaleRows,
    '',
    '### Shape & Radii',
    '',
    '| Token | Value |',
    '| --- | --- |',
    ...shapeRows,
    '',
    '### Motion',
    '',
    '| Token | Value |',
    '| --- | --- |',
    ...durationRows,
    `- \`--ease\`: \`${tokens.motion.ease}\``,
    `- \`--ease-out\`: \`${tokens.motion.easeOut}\``,
    `- \`--ease-in-out\`: \`${tokens.motion.easeInOut}\``,
    `- \`--ease-spring\`: \`${tokens.motion.easeSpring}\``,
    '',
    '## Marks & Media',
    '',
    `- **Concept**: ${sanitizeProse(tokens.artDirection.marksRule.concept)}`,
    `- **Lockup scale**: ${sanitizeProse(tokens.artDirection.marksRule.lockupScale)}`,
    `- **Subtitles**: ${sanitizeProse(tokens.artDirection.marksRule.noSubtitles)}`,
    `- **Media corner radius**: \`${tokens.artDirection.media.cornerRadiusPx}px\``,
    `- **Product showcases**: ${sanitizeProse(tokens.artDirection.media.productShowcases)}`,
    `- **Post grid layout**: ${sanitizeProse(tokens.artDirection.media.postGridLayout)}`,
    '',
    '| Mark | Source File | ViewBox |',
    '| --- | --- | --- |',
    ...markRows,
    '',
    '## Generated Files & Verification',
    '',
    '- `theme/tokens.json`: canonical SSOT.',
    '- `theme/tokens.css`: framework-agnostic CSS custom properties.',
    '- `theme/tailwind.css`: Tailwind v4 `@theme inline` bridge mapping standard shadcn/ui and `solidcn` variables (`--background`, `--foreground`, `--card`, `--popover`, `--primary`, `--secondary`, `--muted`, `--accent`, `--destructive`, `--border`, `--input`, `--ring`, `--radius`) straight to CodePawl tokens.',
    '- `theme/fonts.css` & `theme/fonts/`: self-hosted `Pawl Sans` + `Pawl Mono` v0.2.0 (`core`/`sym` WOFF2s, SIL OFL 1.1).',
    '- `theme/brand.css` & `theme/brand.js`: shared vanilla CSS primitives and runtime (`initBrandUI()`).',
    '- `theme/site-shell.css` & `theme/site-shell.js`: shared topbar and page shell.',
    '- `theme/icons.svg`: shared `24x24` `2px`-stroke monochrome icon sprite.',
    '',
    '```sh',
    'node theme/build.mjs',
    'node theme/check-brand.mjs brandkit.html theme/brand.js theme/icons.svg CodePawl',
    'house-lint --only ui brandkit.html theme/brand.css',
    '```',
    '',
  ];
  writeFileSync(resolve(themeFolder, 'DESIGN.md'), lines.join('\n'));
}

function writeTailwindCss() {
  const tw = [
    '/* CodePawl Tailwind v4 bridge for shadcn/ui (React) and Solid UI / solidcn (SolidJS + Kobalte).',
    '   Generated from tokens.json by theme/build.mjs. Do not edit directly. */',
    '',
    ':root,',
    '[data-theme="light"] {',
    '  --background: var(--bg);',
    '  --foreground: var(--fg);',
    '  --card: var(--surface);',
    '  --card-foreground: var(--fg);',
    '  --popover: var(--glass-bg);',
    '  --popover-foreground: var(--fg);',
    '  --primary: var(--action);',
    '  --primary-foreground: var(--action-fg);',
    '  --secondary: var(--surface-2);',
    '  --secondary-foreground: var(--fg);',
    '  --tw-muted: var(--surface-2);',
    '  --muted-foreground: rgba(13, 13, 13, 0.60);',
    '  --tw-accent: var(--surface-hover);',
    '  --accent-foreground: var(--fg);',
    '  --destructive: var(--bad);',
    '  --destructive-foreground: #ffffff;',
    '  --border: var(--line);',
    '  --input: var(--line);',
    '  --ring: color-mix(in srgb, var(--fg) 32%, transparent);',
    '  --radius: var(--radius-control);',
    '}',
    '',
    '@media (prefers-color-scheme: dark) {',
    '  :root:not([data-theme="light"]) {',
    '    --muted-foreground: rgba(255, 255, 255, 0.70);',
    '    --destructive-foreground: #111114;',
    '  }',
    '}',
    '',
    ':root[data-theme="dark"],',
    '[data-theme="dark"],',
    '.dark {',
    '  --background: var(--bg);',
    '  --foreground: var(--fg);',
    '  --card: var(--surface);',
    '  --card-foreground: var(--fg);',
    '  --popover: var(--glass-bg);',
    '  --popover-foreground: var(--fg);',
    '  --primary: var(--action);',
    '  --primary-foreground: var(--action-fg);',
    '  --secondary: var(--surface-2);',
    '  --secondary-foreground: var(--fg);',
    '  --tw-muted: var(--surface-2);',
    '  --muted-foreground: rgba(255, 255, 255, 0.70);',
    '  --tw-accent: var(--surface-hover);',
    '  --accent-foreground: var(--fg);',
    '  --destructive: var(--bad);',
    '  --destructive-foreground: #111114;',
    '  --border: var(--line);',
    '  --input: var(--line);',
    '  --ring: color-mix(in srgb, var(--fg) 36%, transparent);',
    '  --radius: var(--radius-control);',
    '}',
    '',
    '@theme inline {',
    '  --color-background: var(--background);',
    '  --color-foreground: var(--foreground);',
    '  --color-card: var(--card);',
    '  --color-card-foreground: var(--card-foreground);',
    '  --color-popover: var(--popover);',
    '  --color-popover-foreground: var(--popover-foreground);',
    '  --color-primary: var(--primary);',
    '  --color-primary-foreground: var(--primary-foreground);',
    '  --color-secondary: var(--secondary);',
    '  --color-secondary-foreground: var(--secondary-foreground);',
    '  --color-muted: var(--tw-muted);',
    '  --color-muted-foreground: var(--muted-foreground);',
    '  --color-accent: var(--tw-accent);',
    '  --color-accent-foreground: var(--accent-foreground);',
    '  --color-destructive: var(--destructive);',
    '  --color-destructive-foreground: var(--destructive-foreground);',
    '  --color-border: var(--border);',
    '  --color-input: var(--input);',
    '  --color-ring: var(--ring);',
    '  --radius-sm: calc(var(--radius) - 2px);',
    '  --radius-md: var(--radius);',
    '  --radius-lg: var(--radius-card);',
    '  --radius-xl: var(--radius-plate);',
    '  --font-sans: var(--font-text);',
    '  --font-mono: var(--font-mono);',
    '}',
    '',
  ].join('\n');
  writeFileSync(resolve(themeFolder, 'tailwind.css'), tw);
}

function writeTokensCss() {
  const header = '/* CodePawl design tokens generated from tokens.json. Do not edit directly. */\n';
  writeFileSync(resolve(themeFolder, 'tokens.css'), header + tokenBlock() + '\n');
}

const css = refreshCss();
writeTokensCss();
writeTailwindCss();
writeDesignMd();
const [sourceArgument, outArgument] = process.argv.slice(2);
if (sourceArgument && outArgument) {
  compile(resolve(sourceArgument), resolve(outArgument), css);
} else {
  compile(resolve(themeFolder, 'brandkit.src.html'), resolve(brandFolder, 'brandkit.html'), css);
}
