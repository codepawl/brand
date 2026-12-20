// Checks that every live CodePawl and Crucible site serves the brand kit's icon set: the SVG favicon, favicon.ico and
// the Apple touch icon, each byte-identical to the kit file (an SVG may differ by trailing whitespace only), and that
// the page links the SVG and the touch icon. A restyle that forgets the icons fails here.
//   node check-surfaces.mjs [host ...]     last line: `clean` or `<n> problems`
// A new site goes into SURFACES the day it ships. Add a host's own extra icons only when the kit has the file.
// Non-HTML or frozen exclusions (not checked here): accounts.codepawl.com (frozen 503), agent.codepawl.com (deleted),
// studio.codepawl.com (deleted), downloads.codepawl.com (R2 installer CDN), router.codepawl.com (OAuth aud / test string).
import { createHash } from 'node:crypto';
import dns from 'node:dns';
import { readFileSync } from 'node:fs';
import net from 'node:net';

dns.setDefaultResultOrder('ipv4first');
net.setDefaultAutoSelectFamily(false);

const BRAND_ROOT = new URL('../', import.meta.url);

const SURFACES = [
  { host: 'codepawl.com', brand: 'CodePawl' },
  { host: 'an.codepawl.com', brand: 'CodePawl' },
  { host: 'crucible.codepawl.com', brand: 'Crucible' },
  { host: 'build.codepawl.com', brand: 'CodePawl' },
  { host: 'try.codepawl.com', brand: 'CodePawl' },
  { host: 'radar.codepawl.com', brand: 'CodePawl' },
  // Explicit product-mark exception: serves its own product SVG and touch icons while keeping CodePawl's favicon.ico.
  { host: 'ohsnap.codepawl.com', brand: 'CodePawl', productMark: true },
];

function kitFile(brand, suffix) {
  return readFileSync(new URL(`${brand}/${brand.toLowerCase()}-${suffix}`, BRAND_ROOT));
}

const digest = bytes => createHash('sha256').update(bytes).digest('hex');
const trimmedText = bytes => Buffer.from(bytes).toString('utf8').trimEnd();

async function fetchBytes(url) {
  const response = await fetch(url, { redirect: 'follow' });
  return { status: response.status, bytes: Buffer.from(await response.arrayBuffer()) };
}

/** The href of the first <link rel="..."> matching the test, made absolute, without its cache-busting query. */
function linkedIcon(html, relTest, typeTest = () => true, base) {
  for (const tag of html.match(/<link\b[^>]*>/gi) ?? []) {
    const rel = tag.match(/\brel="([^"]*)"/i)?.[1] ?? '';
    const type = tag.match(/\btype="([^"]*)"/i)?.[1] ?? '';
    const href = tag.match(/\bhref="([^"]*)"/i)?.[1];
    if (href && relTest(rel) && typeTest(type, href)) return new URL(href, base).href;
  }
  return null;
}

async function checkSurface({ host, brand, productMark = false, expectRedirect = null }) {
  const problems = [];
  const base = `https://${host}/`;
  if (expectRedirect) {
    const response = await fetch(base, { redirect: 'manual' });
    const location = response.headers.get('location');
    const resolved = location ? new URL(location, base).href : null;
    if (response.status !== 301 && response.status !== 302 && response.status !== 308) {
      problems.push(`${host}: expected redirect to ${expectRedirect}, got HTTP ${response.status}`);
    } else if (resolved !== expectRedirect) {
      problems.push(`${host}: expected redirect to ${expectRedirect}, got ${resolved}`);
    }
    return problems;
  }
  const page = await fetchBytes(base);
  const html = page.bytes.toString('utf8');
  const svgUrl = linkedIcon(html, rel => rel.split(/\s+/).includes('icon'), (type, href) => type === 'image/svg+xml' || /\.svg(\?|$)/.test(href), base);
  const touchUrl = linkedIcon(html, rel => rel === 'apple-touch-icon', undefined, base);
  if (!svgUrl) problems.push(`${host}: the page links no SVG favicon; add <link rel="icon" type="image/svg+xml" href="/favicon.svg">`);
  if (!touchUrl) problems.push(`${host}: the page links no Apple touch icon; add <link rel="apple-touch-icon" href="/apple-touch-icon.png">`);

  const checks = [
    { url: svgUrl ?? `${base}favicon.svg`, kit: kitFile(brand, 'favicon.svg'), text: true, name: 'favicon.svg', matchKit: !productMark },
    { url: `${base}favicon.ico`, kit: kitFile(brand, 'favicon.ico'), name: 'favicon.ico', matchKit: true },
    { url: touchUrl ?? `${base}apple-touch-icon.png`, kit: kitFile(brand, 'apple-touch-icon.png'), name: 'apple-touch-icon.png', matchKit: !productMark },
  ];
  for (const check of checks) {
    const served = await fetchBytes(check.url);
    const kitName = `${brand}/${brand.toLowerCase()}-${check.name}`;
    if (served.status !== 200) {
      problems.push(`${host}: ${check.url} answers ${served.status}; serve the kit's ${kitName} there`);
      continue;
    }
    if (!check.matchKit) continue;
    const same = check.text ? trimmedText(served.bytes) === trimmedText(check.kit) : digest(served.bytes) === digest(check.kit);
    if (!same) problems.push(`${host}: ${check.url} is not the kit's ${kitName}; copy that file in and redeploy`);
  }
  return problems;
}

const wanted = process.argv.slice(2);
const surfaces = wanted.length ? SURFACES.filter(surface => wanted.includes(surface.host)) : SURFACES;
const problems = (await Promise.all(surfaces.map(checkSurface))).flat();
for (const problem of problems) console.log(problem);
console.log(problems.length ? `${problems.length} problems` : 'clean');
process.exitCode = problems.length ? 1 : 0;
