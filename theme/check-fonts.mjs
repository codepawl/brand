// Font check on the rendered page: asks Chrome which font actually drew every piece of text and fails when a
// glyph came from a font outside the brand stacks (a silent fallback, such as Vietnamese marks missing in a font).
//   node theme/check-fonts.mjs <page.html or URL> [...]
// Needs playwright-core and Chrome; set PLAYWRIGHT_PACKAGE_JSON to a package.json whose node_modules has it.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

function loadChromium() {
  const home = homedir();
  const packageCandidates = [
    process.env.PLAYWRIGHT_PACKAGE_JSON,
    join(process.cwd(), 'package.json'),
    join(home, 'Documents', 'projects', 'loupe', 'package.json'),
    join(home, 'Documents', 'projects', 'codepawl', 'codepawl-web', 'package.json'),
    join(home, 'Documents', 'codepawl', 'codepawl-web', 'package.json'),
  ].filter(Boolean);

  for (const candidate of packageCandidates) {
    if (!existsSync(candidate)) continue;
    const localRequire = createRequire(candidate);
    for (const moduleName of ['playwright-core', 'playwright']) {
      try {
        return localRequire(moduleName).chromium;
      } catch {
        // try next package or root
      }
    }
  }
  throw new Error('Could not find playwright-core or playwright. Set PLAYWRIGHT_PACKAGE_JSON to a package.json that has it.');
}

function resolveChromePath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const candidates =
    process.platform === 'darwin'
      ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome']
      : process.platform === 'win32'
        ? ['C:/Program Files/Google/Chrome/Application/chrome.exe']
        : ['/usr/bin/google-chrome', '/usr/bin/chromium'];
  return candidates.find((candidate) => existsSync(candidate));
}

const themeFolder = dirname(fileURLToPath(import.meta.url));
const tokens = JSON.parse(readFileSync(resolve(themeFolder, 'tokens.json'), 'utf8'));
const chromium = loadChromium();
const chromePath = resolveChromePath();

const GENERIC_FAMILIES = new Set(['system-ui', 'sans-serif', 'monospace', 'ui-monospace']);
const stacks = [tokens.type.wordmark, tokens.type.mono, ...Object.values(tokens.type.languages).flatMap((fonts) => [fonts.display, fonts.text])];
const brandFamilies = new Set(
  stacks
    .flatMap((stack) => stack.split(',').map((family) => family.trim().replace(/"/g, '')))
    .filter((family) => !GENERIC_FAMILIES.has(family)),
);

// Chrome reports the installed face, which can carry a weight ("JetBrains Mono Medium") or the foundry's own
// spelling ("Rounded Mplus 1c" for "M PLUS Rounded 1c").
const PLATFORM_ALIASES = { 'Rounded Mplus 1c': 'M PLUS Rounded 1c' };
function isBrandFont(platformName) {
  const aliased = Object.entries(PLATFORM_ALIASES).reduce((name, [from, to]) => name.replace(from, to), platformName);
  return [...brandFamilies].some((family) => aliased.toLowerCase().startsWith(family.toLowerCase()));
}

const targets = process.argv.slice(2);
if (targets.length === 0) {
  console.error('usage: node check-fonts.mjs <page.html or URL> [...]');
  process.exit(2);
}

function tagTextElements() {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const parents = new Set();
  while (walker.nextNode()) {
    const parent = walker.currentNode.parentElement;
    if (walker.currentNode.textContent.trim() !== '' && parent.closest('script, style, template') === null) {
      parents.add(parent);
    }
  }
  let index = 0;
  for (const parent of parents) {
    parent.setAttribute('data-font-check', String(index));
    index += 1;
  }
  return index;
}

const launchOptions = { args: ['--disable-audio-output'] };
if (chromePath) launchOptions.executablePath = chromePath;
const browser = await chromium.launch(launchOptions);
let problemCount = 0;
for (const target of targets) {
  const url = /^(https?|file):/.test(target) ? target : pathToFileURL(resolve(target)).href;
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  const elementCount = await page.evaluate(tagTextElements);
  const session = await page.context().newCDPSession(page);
  await session.send('DOM.enable');
  await session.send('CSS.enable');
  const { root } = await session.send('DOM.getDocument', { depth: 0 });
  const { nodeIds } = await session.send('DOM.querySelectorAll', { nodeId: root.nodeId, selector: '[data-font-check]' });
  const strays = new Set();
  for (const nodeId of nodeIds) {
    const { fonts } = await session.send('CSS.getPlatformFontsForNode', { nodeId });
    for (const font of fonts) {
      if (!isBrandFont(font.familyName)) {
        const { outerHTML } = await session.send('DOM.getOuterHTML', { nodeId });
        const sample = outerHTML.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60);
        strays.add(`${font.familyName} drew ${font.glyphCount} glyphs in "${sample}"`);
      }
    }
  }
  for (const stray of strays) {
    console.log(`${target}: fallback font ${stray}`);
  }
  console.log(`${target}: ${elementCount} text elements, ${strays.size} with a fallback font`);
  problemCount += strays.size;
  await page.close();
}
await browser.close();
console.log(problemCount === 0 ? 'clean' : `${problemCount} problems`);
process.exit(problemCount === 0 ? 0 : 1);
