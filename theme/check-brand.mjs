// Brand lint: every colour and font in the given files must come from tokens.json.
//   node theme/check-brand.mjs <file-or-folder> [...] [--allow #rrggbb,...]
// Prints each stray value with its file and line, then "clean" or "<n> problems" on the last line.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const themeFolder = dirname(fileURLToPath(import.meta.url));
const tokens = JSON.parse(readFileSync(resolve(themeFolder, 'tokens.json'), 'utf8'));

const CHECKED_EXTENSIONS = new Set(['.html', '.css', '.svg', '.js', '.mjs', '.ts', '.tsx', '.jsx']);
const SKIPPED_FOLDERS = new Set(['node_modules', 'dist', 'build', 'out', '.git']);
const fontStacks = [tokens.type.wordmark, tokens.type.mono, ...Object.values(tokens.type.languages).flatMap((fonts) => [fonts.display, fonts.text])];
const ALLOWED_FONTS = [...new Set(fontStacks.flatMap((stack) => stack.split(',').map((family) => family.trim().replace(/"/g, '').toLowerCase()))), 'inherit'];

function normaliseHex(hex) {
  const value = hex.toLowerCase();
  if (value.length === 4) {
    return `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  return value.slice(0, 7);
}

const allowedColours = new Set(
  [...Object.values(tokens.palette), ...Object.values(tokens.theme.light), ...Object.values(tokens.theme.dark), '#ffffff', '#000000'].map(
    normaliseHex,
  ),
);

const paths = [];
for (let index = 2; index < process.argv.length; index += 1) {
  const argument = process.argv[index];
  if (argument === '--allow') {
    index += 1;
    for (const hex of process.argv[index].split(',')) {
      allowedColours.add(normaliseHex(hex.trim()));
    }
  } else {
    paths.push(resolve(argument));
  }
}
if (paths.length === 0) {
  console.error('usage: node check-brand.mjs <file-or-folder> [...] [--allow #rrggbb,...]');
  process.exit(2);
}

function collect(path, found) {
  const stats = statSync(path);
  if (stats.isDirectory()) {
    for (const entry of readdirSync(path)) {
      if (!SKIPPED_FOLDERS.has(entry)) {
        collect(join(path, entry), found);
      }
    }
  } else if (CHECKED_EXTENSIONS.has(extname(path))) {
    found.push(path);
  }
  return found;
}

const problems = [];
for (const file of paths.flatMap((path) => collect(path, []))) {
  const lines = readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, lineIndex) => {
    if (line.length > 2000) {
      return; // inlined mark paths and minified bundles carry no authored colours
    }
    for (const match of line.matchAll(/#[0-9a-fA-F]{3}\b|#[0-9a-fA-F]{6}(?:[0-9a-fA-F]{2})?\b/g)) {
      const before = line[match.index - 1];
      if (before === '&' || before === '/' || /[\w"'=(]/.test(before ?? '') === false && before === '#') {
        continue;
      }
      if (/href=["']$|url\($/.test(line.slice(0, match.index))) {
        continue; // an in-page link such as href="#fff" is not a colour
      }
      if (!allowedColours.has(normaliseHex(match[0]))) {
        problems.push(`${file}:${lineIndex + 1} colour ${match[0]} is not in the brand palette`);
      }
    }
    for (const match of line.matchAll(/font-family\s*:\s*([^;}"]+)|fontFamily\s*:\s*["'`]([^"'`]+)/g)) {
      const families = (match[1] ?? match[2]).split(',').map((family) => family.trim().replace(/["']/g, '').toLowerCase());
      for (const family of families) {
        if (family.startsWith('var(') || family === '') {
          continue;
        }
        if (!ALLOWED_FONTS.includes(family)) {
          problems.push(`${file}:${lineIndex + 1} font "${family}" is not a brand font`);
        }
      }
    }
  });
}

for (const problem of problems) {
  console.log(problem);
}
console.log(problems.length === 0 ? 'clean' : `${problems.length} problems`);
process.exit(problems.length === 0 ? 0 : 1);
