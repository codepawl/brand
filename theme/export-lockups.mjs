// Cross-platform brand asset exporter driven solely by theme/tokens.json and the master SVGs.
// Run from ~/Documents/brand: node theme/export-lockups.mjs
import { existsSync, mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const themeFolder = dirname(fileURLToPath(import.meta.url));
const brandFolder = resolve(themeFolder, '..');
const tokens = JSON.parse(readFileSync(resolve(themeFolder, 'tokens.json'), 'utf8'));

function loadPlaywright() {
  const home = os.homedir();
  const candidates = [
    resolve(brandFolder, '..', 'crucible'),
    resolve(brandFolder, '..', 'codepawl', 'codepawl-web'),
    resolve(brandFolder, '..', 'codepawl', 'accounts'),
    resolve(brandFolder, '..', 'codepawl', 'crucible-studio'),
    join(home, 'Documents', 'crucible'),
    join(home, 'Documents', 'codepawl', 'codepawl-web'),
  ];
  for (const root of candidates) {
    const pkg = join(root, 'package.json');
    if (!existsSync(pkg)) {
      continue;
    }
    const localRequire = createRequire(pkg);
    for (const modName of ['playwright', 'playwright-core']) {
      try {
        return localRequire(modName);
      } catch {
        // try next candidate
      }
    }
  }
  throw new Error('Playwright not found in sibling Documents repos.');
}

function readMonoSvg(name) {
  const folder = name === 'codepawl' ? 'CodePawl' : 'Crucible';
  return readFileSync(resolve(brandFolder, folder, `${name}-mark-mono.svg`), 'utf8');
}

const { chromium } = loadPlaywright();
const codepawlSvg = readMonoSvg('codepawl');
const crucibleSvg = readMonoSvg('crucible');
const crucibleAppSvg = readFileSync(resolve(brandFolder, 'Crucible', 'crucible-app-icon.svg'), 'utf8');
const dreamyBannerPath = resolve(themeFolder, 'img', 'pure-geo-liquid-lens.webp');
const dreamyBannerData = existsSync(dreamyBannerPath)
  ? `data:image/webp;base64,${readFileSync(dreamyBannerPath).toString('base64')}`
  : '';

const lightCanvas = tokens.theme.light.bg;
const lightInk = tokens.theme.light.fg;
const darkCanvas = tokens.theme.dark.bg;
const darkInk = tokens.theme.dark.fg;
const wordmarkWeight = tokens.type.wordmarkWeight ?? 600;
const lockupScale = tokens.shape['mark-lockup-scale'] ?? 0.92;
const fontsUrl = tokens.type.fontsUrl;

mkdirSync(resolve(brandFolder, 'CodePawl', 'x'), { recursive: true });
mkdirSync(resolve(brandFolder, 'CodePawl', 'linkedin'), { recursive: true });
mkdirSync(resolve(brandFolder, 'CodePawl', 'youtube'), { recursive: true });

let browser;
try {
  browser = await chromium.launch();
} catch {
  browser = await chromium.launch({ channel: 'chrome' });
}
try {
  async function renderMarkup({ width, height, html, outputPath, omitBackground = false }) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
    await page.setContent(html, { waitUntil: 'networkidle' });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(120);
    await page.screenshot({ path: outputPath, type: 'png', omitBackground });
    await page.close();
  }

  function markDoc(svg, color, background, paddingPercent = 6) {
    return `<!doctype html><html><body style="margin:0;width:100vw;height:100vh;display:grid;place-items:center;background:${background};">
      <div style="width:100%;height:100%;display:grid;place-items:center;color:${color};padding:${paddingPercent}%;box-sizing:border-box;">
        ${svg.replace('<svg ', '<svg style="width:100%;height:100%;display:block" ')}
      </div>
    </body></html>`;
  }

  function lockupDoc(svg, word, color, width, height, fontSize, background = 'transparent') {
    const markSize = Math.round(fontSize * lockupScale);
    const gap = Math.round(fontSize * 0.24);
    return `<!doctype html><html><head>
      <link rel="stylesheet" href="${fontsUrl}">
      <style>
        body { margin:0; width:${width}px; height:${height}px; display:grid; place-items:center; background:${background}; color:${color}; }
        .lockup { display:inline-flex; align-items:center; gap:${gap}px; }
        .mark { width:${markSize}px; height:${markSize}px; flex:none; }
        .word { font-family:${tokens.type.wordmark}; font-weight:${wordmarkWeight}; font-size:${fontSize}px; letter-spacing:-0.035em; line-height:1; text-transform:lowercase; }
      </style>
    </head><body>
      <div class="lockup">${svg.replace('<svg ', '<svg class="mark" ')}<span class="word">${word}</span></div>
    </body></html>`;
  }

  // The glass ribbon sits on the right, so the lockup moves left by shiftPercent of the width to keep clear of it.
  function dreamyBannerDoc(svg, word, width, height, fontSize, shiftPercent = -16) {
    const markSize = Math.round(fontSize * lockupScale);
    const gap = Math.round(fontSize * 0.24);
    const veilCenter = 50 + shiftPercent;
    return `<!doctype html><html><head>
      <link rel="stylesheet" href="${fontsUrl}">
      <style>
        * { box-sizing:border-box; }
        body {
          margin:0; width:${width}px; height:${height}px; position:relative; overflow:hidden;
          display:grid; place-items:center; background:${lightCanvas}; color:${lightInk};
        }
        .backdrop {
          position:absolute; inset:0; background:url("${dreamyBannerData}") 100% 62% / cover no-repeat;
          transform:scale(1.15); transform-origin:100% 62%;
        }
        .veil {
          position:absolute; inset:0;
          background:radial-gradient(ellipse 38% 60% at ${veilCenter}% 50%, rgba(255,255,255,0.72), rgba(255,255,255,0) 100%);
        }
        .lockup { position:relative; z-index:1; transform:translateX(${shiftPercent}vw); display:inline-flex; align-items:center; gap:${gap}px; }
        .mark { width:${markSize}px; height:${markSize}px; flex:none; }
        .word { font-family:${tokens.type.wordmark}; font-weight:${wordmarkWeight}; font-size:${fontSize}px; letter-spacing:-0.035em; line-height:1; text-transform:lowercase; }
      </style>
    </head><body>
      <div class="backdrop"></div>
      <div class="veil"></div>
      <div class="lockup">${svg.replace('<svg ', '<svg class="mark" ')}<span class="word">${word}</span></div>
    </body></html>`;
  }

  // Transparent 512px logos
  await renderMarkup({ width: 512, height: 512, html: markDoc(codepawlSvg, lightInk, 'transparent', 6), outputPath: resolve(brandFolder, 'CodePawl/codepawl-logo.png'), omitBackground: true });
  await renderMarkup({ width: 512, height: 512, html: markDoc(codepawlSvg, darkInk, 'transparent', 6), outputPath: resolve(brandFolder, 'CodePawl/codepawl-logo-dark.png'), omitBackground: true });
  await renderMarkup({ width: 512, height: 512, html: markDoc(crucibleSvg, lightInk, 'transparent', 6), outputPath: resolve(brandFolder, 'Crucible/crucible-logo.png'), omitBackground: true });
  await renderMarkup({ width: 512, height: 512, html: markDoc(crucibleSvg, darkInk, 'transparent', 6), outputPath: resolve(brandFolder, 'Crucible/crucible-logo-dark.png'), omitBackground: true });

  // Transparent 1800x600 lockups
  await renderMarkup({ width: 1800, height: 600, html: lockupDoc(codepawlSvg, 'codepawl', lightInk, 1800, 600, 196), outputPath: resolve(brandFolder, 'CodePawl/codepawl-lockup.png'), omitBackground: true });
  await renderMarkup({ width: 1800, height: 600, html: lockupDoc(codepawlSvg, 'codepawl', darkInk, 1800, 600, 196), outputPath: resolve(brandFolder, 'CodePawl/codepawl-lockup-dark.png'), omitBackground: true });
  await renderMarkup({ width: 1800, height: 600, html: lockupDoc(crucibleSvg, 'crucible', lightInk, 1800, 600, 196), outputPath: resolve(brandFolder, 'Crucible/crucible-lockup.png'), omitBackground: true });
  await renderMarkup({ width: 1800, height: 600, html: lockupDoc(crucibleSvg, 'crucible', darkInk, 1800, 600, 196), outputPath: resolve(brandFolder, 'Crucible/crucible-lockup-dark.png'), omitBackground: true });

  // Avatars, touch icons & desktop app icon
  await renderMarkup({ width: 1024, height: 1024, html: markDoc(codepawlSvg, lightInk, lightCanvas, 20), outputPath: resolve(brandFolder, 'CodePawl/codepawl-avatar.png') });
  await renderMarkup({ width: 1024, height: 1024, html: markDoc(codepawlSvg, lightInk, lightCanvas, 20), outputPath: resolve(brandFolder, 'CodePawl/x/codepawl-x-avatar.png') });
  await renderMarkup({ width: 1024, height: 1024, html: markDoc(codepawlSvg, lightInk, lightCanvas, 20), outputPath: resolve(brandFolder, 'CodePawl/youtube/codepawl-youtube-avatar.png') });
  await renderMarkup({ width: 180, height: 180, html: markDoc(codepawlSvg, lightInk, lightCanvas, 18), outputPath: resolve(brandFolder, 'CodePawl/codepawl-apple-touch-icon.png') });
  await renderMarkup({ width: 48, height: 48, html: markDoc(codepawlSvg, lightInk, lightCanvas, 14), outputPath: resolve(brandFolder, 'CodePawl/codepawl-favicon.png') });

  await renderMarkup({ width: 1024, height: 1024, html: markDoc(crucibleSvg, darkInk, darkCanvas, 20), outputPath: resolve(brandFolder, 'Crucible/crucible-avatar.png') });
  await renderMarkup({ width: 1024, height: 1024, html: markDoc(crucibleSvg, darkInk, darkCanvas, 20), outputPath: resolve(brandFolder, 'Crucible/crucible-youtube-avatar.png') });
  await renderMarkup({ width: 180, height: 180, html: markDoc(crucibleSvg, darkInk, darkCanvas, 18), outputPath: resolve(brandFolder, 'Crucible/crucible-apple-touch-icon.png') });
  await renderMarkup({ width: 48, height: 48, html: markDoc(crucibleSvg, darkInk, darkCanvas, 14), outputPath: resolve(brandFolder, 'Crucible/crucible-favicon.png') });
  await renderMarkup({
    width: 1024,
    height: 1024,
    html: `<!doctype html><html><body style="margin:0;width:1024px;height:1024px;background:transparent;">${crucibleAppSvg.replace('<svg ', '<svg style="width:1024px;height:1024px;display:block" ')}</body></html>`,
    outputPath: resolve(brandFolder, 'Crucible/crucible-app-icon.png'),
    omitBackground: true,
  });

  // Social banners (X 1500x500 light Dreamy Core + dark minimal, LinkedIn 1128x191 Dreamy Core, YouTube 2560x1440)
  await renderMarkup({ width: 1500, height: 500, html: dreamyBannerDoc(codepawlSvg, 'codepawl', 1500, 500, 88), outputPath: resolve(brandFolder, 'CodePawl/x/x-header-paper.png') });
  await renderMarkup({ width: 1500, height: 500, html: lockupDoc(codepawlSvg, 'codepawl', darkInk, 1500, 500, 88, darkCanvas), outputPath: resolve(brandFolder, 'CodePawl/x/x-header-ink.png') });
  await renderMarkup({ width: 1128, height: 191, html: dreamyBannerDoc(codepawlSvg, 'codepawl', 1128, 191, 46, -12), outputPath: resolve(brandFolder, 'CodePawl/linkedin/codepawl-linkedin-banner.png') });
  // An's personal LinkedIn profile: the round photo covers the lower left, so the lockup stays near the centre.
  await renderMarkup({ width: 1584, height: 396, html: dreamyBannerDoc(codepawlSvg, 'codepawl', 1584, 396, 72, -6), outputPath: resolve(brandFolder, 'CodePawl/linkedin/an-linkedin-profile-banner.png') });
  await renderMarkup({ width: 2560, height: 1440, html: dreamyBannerDoc(codepawlSvg, 'codepawl', 2560, 1440, 124, -10), outputPath: resolve(brandFolder, 'CodePawl/youtube/codepawl-youtube-banner.png') });

  console.log('Exported all CodePawl & Crucible logos, lockups, avatars, and social banners from tokens.json.');
} finally {
  await browser.close();
}
