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
    resolve(brandFolder, '..', 'projects', 'loupe'),
    resolve(brandFolder, '..', 'projects', 'codepawl', 'codepawl-web'),
    resolve(brandFolder, '..', 'codepawl', 'codepawl-web'),
    join(home, 'Documents', 'projects', 'loupe'),
    join(home, 'Documents', 'projects', 'codepawl', 'codepawl-web'),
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
  return readFileSync(resolve(brandFolder, 'CodePawl', `${name}-mark-mono.svg`), 'utf8');
}

const { chromium } = loadPlaywright();
const codepawlSvg = readMonoSvg('codepawl');
const bannerBackdropPath = resolve(themeFolder, 'img', 'hero-wave-stipple-light.webp');
const bannerBackdropData = existsSync(bannerBackdropPath)
  ? `data:image/webp;base64,${readFileSync(bannerBackdropPath).toString('base64')}`
  : '';

const lightCanvas = tokens.theme.light.bg;
const lightInk = tokens.theme.light.fg;
const darkCanvas = tokens.theme.dark.bg;
const darkInk = tokens.theme.dark.fg;
const wordmarkWeight = tokens.type.wordmarkWeight ?? 700;
const displayTracking = tokens.type.displayTracking ?? '-0.025em';
const lockupScale = tokens.shape['mark-lockup-scale'] ?? 0.92;

function buildInlineFontCss() {
  const weights = [
    ['PawlSans-Regular-core.woff2', 400],
    ['PawlSans-SemiBold-core.woff2', 600],
    ['PawlSans-Bold-core.woff2', 700],
  ];
  return weights
    .map(([file, weight]) => {
      const fontPath = resolve(themeFolder, 'fonts', file);
      if (!existsSync(fontPath)) return '';
      const b64 = readFileSync(fontPath).toString('base64');
      return `@font-face { font-family: "Pawl Sans"; font-weight: ${weight}; font-style: normal; src: url("data:font/woff2;base64,${b64}") format("woff2"); }`;
    })
    .filter(Boolean)
    .join('\n');
}

const inlineFontCss = buildInlineFontCss();

mkdirSync(resolve(brandFolder, 'CodePawl', 'x'), { recursive: true });
mkdirSync(resolve(brandFolder, 'CodePawl', 'linkedin'), { recursive: true });
mkdirSync(resolve(brandFolder, 'CodePawl', 'youtube'), { recursive: true });

const launchArgs = ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist', '--disable-audio-output'];
let browser;
try {
  browser = await chromium.launch({ args: launchArgs });
} catch {
  browser = await chromium.launch({ channel: 'chrome', args: launchArgs });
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
      <style>
        ${inlineFontCss}
        body { margin:0; width:${width}px; height:${height}px; display:grid; place-items:center; background:${background}; color:${color}; }
        .lockup { display:inline-flex; align-items:center; gap:${gap}px; }
        .mark { width:${markSize}px; height:${markSize}px; flex:none; }
        .word { font-family:${tokens.type.wordmark}; font-weight:${wordmarkWeight}; font-size:${fontSize}px; letter-spacing:${displayTracking}; line-height:1; text-transform:lowercase; }
      </style>
    </head><body>
      <div class="lockup">${svg.replace('<svg ', '<svg class="mark" ')}<span class="word">${word}</span></div>
    </body></html>`;
  }

  // Uses the active monochrome stipple backdrop when present, falling back to flat lightCanvas.
  function dreamyBannerDoc(svg, word, width, height, fontSize, shiftPercent = -16) {
    const markSize = Math.round(fontSize * lockupScale);
    const gap = Math.round(fontSize * 0.24);
    const veilCenter = 50 + shiftPercent;
    const backdropCss = bannerBackdropData
      ? `background:url("${bannerBackdropData}") 100% 62% / cover no-repeat; transform:scale(1.08); transform-origin:100% 62%;`
      : `background:${lightCanvas};`;
    return `<!doctype html><html><head>
      <style>
        ${inlineFontCss}
        * { box-sizing:border-box; }
        body {
          margin:0; width:${width}px; height:${height}px; position:relative; overflow:hidden;
          display:grid; place-items:center; background:${lightCanvas}; color:${lightInk};
        }
        .backdrop { position:absolute; inset:0; ${backdropCss} }
        .veil {
          position:absolute; inset:0;
          background:radial-gradient(ellipse 38% 60% at ${veilCenter}% 50%, rgba(250,250,250,0.82), rgba(250,250,250,0) 100%);
        }
        .lockup { position:relative; z-index:1; transform:translateX(${shiftPercent}vw); display:inline-flex; align-items:center; gap:${gap}px; }
        .mark { width:${markSize}px; height:${markSize}px; flex:none; }
        .word { font-family:${tokens.type.wordmark}; font-weight:${wordmarkWeight}; font-size:${fontSize}px; letter-spacing:${displayTracking}; line-height:1; text-transform:lowercase; }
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

  // Transparent 1800x600 lockups
  await renderMarkup({ width: 1800, height: 600, html: lockupDoc(codepawlSvg, 'codepawl', lightInk, 1800, 600, 196), outputPath: resolve(brandFolder, 'CodePawl/codepawl-lockup.png'), omitBackground: true });
  await renderMarkup({ width: 1800, height: 600, html: lockupDoc(codepawlSvg, 'codepawl', darkInk, 1800, 600, 196), outputPath: resolve(brandFolder, 'CodePawl/codepawl-lockup-dark.png'), omitBackground: true });

  // Avatars & touch icons
  await renderMarkup({ width: 1024, height: 1024, html: markDoc(codepawlSvg, lightInk, lightCanvas, 20), outputPath: resolve(brandFolder, 'CodePawl/codepawl-avatar.png') });
  await renderMarkup({ width: 1024, height: 1024, html: markDoc(codepawlSvg, lightInk, lightCanvas, 20), outputPath: resolve(brandFolder, 'CodePawl/x/codepawl-x-avatar.png') });
  await renderMarkup({ width: 1024, height: 1024, html: markDoc(codepawlSvg, lightInk, lightCanvas, 20), outputPath: resolve(brandFolder, 'CodePawl/youtube/codepawl-youtube-avatar.png') });
  await renderMarkup({ width: 180, height: 180, html: markDoc(codepawlSvg, lightInk, lightCanvas, 18), outputPath: resolve(brandFolder, 'CodePawl/codepawl-apple-touch-icon.png') });
  await renderMarkup({ width: 48, height: 48, html: markDoc(codepawlSvg, lightInk, lightCanvas, 14), outputPath: resolve(brandFolder, 'CodePawl/codepawl-favicon.png') });

  // Social banners (X 1500x500 light Dreamy Core + dark minimal, LinkedIn 1128x191 Dreamy Core, YouTube 2560x1440)
  await renderMarkup({ width: 1500, height: 500, html: dreamyBannerDoc(codepawlSvg, 'codepawl', 1500, 500, 88), outputPath: resolve(brandFolder, 'CodePawl/x/x-header-paper.png') });
  await renderMarkup({ width: 1500, height: 500, html: lockupDoc(codepawlSvg, 'codepawl', darkInk, 1500, 500, 88, darkCanvas), outputPath: resolve(brandFolder, 'CodePawl/x/x-header-ink.png') });
  await renderMarkup({ width: 1128, height: 191, html: dreamyBannerDoc(codepawlSvg, 'codepawl', 1128, 191, 46, -12), outputPath: resolve(brandFolder, 'CodePawl/linkedin/codepawl-linkedin-banner.png') });
  // An's personal LinkedIn profile: the round photo covers the lower left, so the lockup stays near the centre.
  await renderMarkup({ width: 1584, height: 396, html: dreamyBannerDoc(codepawlSvg, 'codepawl', 1584, 396, 72, -6), outputPath: resolve(brandFolder, 'CodePawl/linkedin/an-linkedin-profile-banner.png') });
  await renderMarkup({ width: 2560, height: 1440, html: dreamyBannerDoc(codepawlSvg, 'codepawl', 2560, 1440, 124, -10), outputPath: resolve(brandFolder, 'CodePawl/youtube/codepawl-youtube-banner.png') });

  console.log('Exported all CodePawl logos, lockups, avatars, and social banners from tokens.json.');
} finally {
  await browser.close();
}
