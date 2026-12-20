// Brand theme build.
//   node theme/build.mjs                      refresh brand.css from tokens.json and rebuild brandkit.html
//   node theme/build.mjs <source.html> <out>  compile any page that uses the brand includes
//
// Includes a source page can use:
//   <!--brand:fonts-->                 the Google Fonts links (Latin and Vietnamese)
//   <!--brand:fonts ja-->              extra fonts for a page in that language (ja, ko, zh); set <html lang> to match
//   <!--brand:css-->                   brand.css inlined in a <style>
//   <!--brand:sprite-->                both marks as <symbol>s (put once, right after <body>)
//   <!--brand:icons-->                 shared 24x24 UI and 3D icon sprite (put once after <body>)
//   <!--brand:mark codepawl-->         a mark as <svg><use>: light, recoloured through --mark-* on an ancestor
//   <!--brand:mark crucible inline-->  a full inline copy, needed for per-layer motion (.brand-animate)
// Extra words after the name become extra classes: <!--brand:mark codepawl inline brand-animate-->
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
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
    ['mark-molten', 'var(--molten)'],
    ['mark-molten-deep', 'var(--molten-deep)'],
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
    .replace(/class="(body|shadow|face|face-shadow|eye|molten|molten-deep)"/g, 'class="$1" style="fill:var(--mark-$1)"');
  return { inner, viewBox: mark.viewBox };
}

function label(name) {
  return name === 'codepawl' ? 'CodePawl' : 'Crucible';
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
  const fonts = '<link rel="preconnect" href="https://fonts.googleapis.com">\n' + fontLink(tokens.type.fontsUrl);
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

function writeDtcgTokens() {
  const semanticHints = {
    bg: 'Flat primary page reading canvas; keep achromatic',
    surface: 'Primary card and control container background',
    'surface-2': 'Subtle neutral fill for secondary buttons, chips, and table rows',
    action: 'Monochrome primary CTA pill fill only; never use molten orange',
    'action-fg': 'High-contrast text and icon color inside primary CTA pills',
    'glass-bg': 'Floating Liquid Glass overlay surface strictly over media or viewports',
    'glass-blur': 'Maximum backdrop blur cap; never exceed 18px',
    'code-active-line': 'Highlight active code lines without dimming neighbor lines',
    'viewport-select': 'Reserved strictly for 3D viewport selection and timeline playhead',
  };
  const paletteTokens = {};
  Object.entries(tokens.palette).forEach(([tokenName, tokenValue]) => {
    paletteTokens[tokenName] = {
      $type: 'color',
      $value: tokenValue,
      ...(tokens.paletteUse && tokens.paletteUse[tokenName] ? { $description: tokens.paletteUse[tokenName] } : {}),
    };
  });
  const semanticTokens = {};
  Object.entries(tokens.theme.light).forEach(([tokenName, lightValue]) => {
    const isDimension = lightValue.endsWith('px');
    const isShadow = tokenName.includes('shadow');
    const tokenType = isDimension ? 'dimension' : isShadow ? 'shadow' : 'color';
    const darkValue = tokens.theme.dark[tokenName];
    semanticTokens[tokenName] = {
      $type: tokenType,
      $value: lightValue,
      ...(darkValue !== undefined ? { $extensions: { 'com.codepawl.modes': { light: lightValue, dark: darkValue } } } : {}),
      ...(semanticHints[tokenName] ? { $description: semanticHints[tokenName] } : {}),
    };
  });
  const radiusTokens = {};
  Object.entries(tokens.shape)
    .filter(([tokenName]) => tokenName.startsWith('radius-'))
    .forEach(([tokenName, pixels]) => {
      radiusTokens[tokenName] = { $type: 'dimension', $value: `${pixels}px` };
    });
  const spaceTokens = {};
  tokens.space.forEach((pixels, index) => {
    spaceTokens[`space-${index + 1}`] = { $type: 'dimension', $value: `${pixels}px` };
  });
  const durationTokens = {};
  Object.entries(tokens.motion.durations).forEach(([tokenName, milliseconds]) => {
    durationTokens[tokenName] = { $type: 'duration', $value: `${milliseconds}ms` };
  });
  const dtcg = {
    $schema: 'https://tr.designtokens.org/format/',
    $description: 'W3C DTCG 2025.10 export generated from theme/tokens.json for agent-readable design consumption.',
    color: {
      palette: paletteTokens,
      semantic: semanticTokens,
    },
    dimension: {
      radius: radiusTokens,
      space: spaceTokens,
    },
    duration: durationTokens,
    cubicBezier: {
      ease: { $type: 'cubicBezier', $value: tokens.motion.ease },
      easeOut: { $type: 'cubicBezier', $value: tokens.motion.easeOut },
      easeInOut: { $type: 'cubicBezier', $value: tokens.motion.easeInOut },
      easeSpring: { $type: 'cubicBezier', $value: tokens.motion.easeSpring },
    },
    typography: {
      wordmark: { $type: 'fontFamily', $value: tokens.type.wordmark, $description: 'Logo wordmarks only' },
      display: { $type: 'fontFamily', $value: tokens.type.languages.default.display, $description: 'Unified Inter neo-grotesque display with optical sizing' },
      text: { $type: 'fontFamily', $value: tokens.type.languages.default.text, $description: 'Body and UI text with cv02/cv03/cv04/cv11' },
      mono: { $type: 'fontFamily', $value: tokens.type.mono, $description: 'Code, CLI, and 3D numeric coordinates' },
    },
  };
  writeFileSync(resolve(themeFolder, 'tokens.dtcg.json'), JSON.stringify(dtcg, null, 2) + '\n');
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
    '# CodePawl & Crucible Design System (DESIGN.md)',
    '',
    'Generated from `theme/tokens.json` via `node theme/build.mjs`. Edit `tokens.json`, never this file.',
    'Applies to `codepawl.com`, `an.codepawl.com`, and `crucible.codepawl.com`.',
    '',
    '## Visual Identity',
    '',
    `- **Style**: ${sanitizeProse(tokens.artDirection.style)} (locked ${tokens.artDirection.lockedDate})`,
    `- **Chrome**: ${sanitizeProse(tokens.artDirection.chrome)}`,
    `- **Ambient**: ${sanitizeProse(tokens.artDirection.ambient)}`,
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
    '## Marks & Media Surfaces',
    '',
    `- **Concept**: ${sanitizeProse(tokens.artDirection.marksRule.concept)}`,
    `- **Lockup scale**: ${sanitizeProse(tokens.artDirection.marksRule.lockupScale)}`,
    `- **Subtitles**: ${sanitizeProse(tokens.artDirection.marksRule.noSubtitles)}`,
    `- **Media corner radius**: \`${tokens.artDirection.media.cornerRadiusPx}px\``,
    `- **Product showcases**: ${sanitizeProse(tokens.artDirection.media.productShowcases)}`,
    `- **Editorial covers & banners**: ${sanitizeProse(tokens.artDirection.media.editorialCoversAndBanners)}`,
    `- **Post grid layout**: ${sanitizeProse(tokens.artDirection.media.postGridLayout)}`,
    '',
    '| Mark | Source File | ViewBox |',
    '| --- | --- | --- |',
    ...markRows,
    '',
    '## Reusable Runtime & Agent Contract',
    '',
    '- `@codepawlhq/theme`: published npm package exposing `tokens.css`, `tokens.json`, `tokens.dtcg.json`, `brand.css`, `brand.js`, `site-shell.css`, `site-shell.js`, `icons.svg`, `DESIGN.md`, `components.md`, `assets/*`, and the `codepawl-theme` sync CLI.',
    '- `@codepawlhq/ui`: typed React 19+ component library built on `@codepawlhq/theme`.',
    '- `theme/tokens.json`: canonical source of truth for palette, type, shape, motion, marks, and art direction.',
    '- `theme/tokens.css`: token-only CSS custom properties export generated by `build.mjs`.',
    '- `theme/tokens.dtcg.json`: W3C DTCG 2025.10 export generated by `build.mjs`.',
    '- `theme/brand.css` & `theme/brand.js`: shared component styles and runtime (`initBrandUI()`).',
    '- `theme/components.md`: component index, agent decision contract, and quantitative bounds.',
    '- `theme/icons.svg`: shared `24x24` `2px`-stroke monochrome icon sprite (`<!--brand:icons-->`).',
    '',
    '## Hard Slop Bans & Verification',
    '',
    '- No decorative `rounded-full` pill badge chips, status dots, or grey square icon tiles.',
    '- No `<hr>` dividers, eyebrow labels above headings, colored left-border callouts, or card-in-card stacked borders.',
    '- No `backdrop-filter: blur(>18px)` full-page glass cards or glass-on-glass stacking.',
    '- No orange web CTAs or focus rings (molten orange is reserved strictly for 3D scene highlights and viewport selection).',
    '- No em dashes, en dashes, middle dots, or semicolons in UI and editorial prose.',
    '- No foreign 3D viewers (such as raw Three.js templates or React Bits `ModelViewer`): use Crucible for realtime 3D.',
    '',
    '```sh',
    'node theme/build.mjs',
    'node theme/check-brand.mjs brandkit.html theme/brand.js theme/icons.svg CodePawl Crucible',
    'node ~/.agents/skills/tasteful/scripts/check-tasteful.mjs theme --skip-brand',
    'node ~/.agents/tools/house-lint/house-lint.mjs theme',
    '```',
    '',
  ];
  writeFileSync(resolve(themeFolder, 'DESIGN.md'), lines.join('\n'));
}

function writeTokensCss() {
  const header = '/* CodePawl & Crucible design tokens generated from tokens.json. Do not edit directly. */\n';
  writeFileSync(resolve(themeFolder, 'tokens.css'), header + tokenBlock() + '\n');
}

function syncPackageAssets() {
  const targetAssetsRoot = resolve(themeFolder, 'assets');
  const allowedExtensions = new Set(['.svg', '.png', '.ico', '.icns', '.webp']);
  const skippedSegments = new Set(['x', 'linkedin', 'youtube']);
  rmSync(targetAssetsRoot, { recursive: true, force: true });
  mkdirSync(targetAssetsRoot, { recursive: true });
  for (const brandDir of ['CodePawl', 'Crucible']) {
    const sourceDir = resolve(brandFolder, brandDir);
    if (existsSync(sourceDir)) {
      cpSync(sourceDir, resolve(targetAssetsRoot, brandDir), {
        recursive: true,
        filter: (srcPath) => {
          const normalized = srcPath.replaceAll('\\', '/');
          const baseName = normalized.split('/').pop() ?? '';
          if (baseName.startsWith('XOA-DI-') || skippedSegments.has(baseName)) {
            return false;
          }
          if (!normalized.slice(sourceDir.replaceAll('\\', '/').length)) {
            return true;
          }
          const dotIndex = baseName.lastIndexOf('.');
          if (dotIndex === -1) {
            return true;
          }
          return allowedExtensions.has(baseName.slice(dotIndex).toLowerCase());
        },
      });
    }
  }
}

const css = refreshCss();
writeTokensCss();
writeDtcgTokens();
writeDesignMd();
syncPackageAssets();
const [sourceArgument, outArgument] = process.argv.slice(2);
if (sourceArgument && outArgument) {
  compile(resolve(sourceArgument), resolve(outArgument), css);
} else {
  compile(resolve(themeFolder, 'brandkit.src.html'), resolve(brandFolder, 'brandkit.html'), css);
}
