#!/usr/bin/env node
// Syncs exported brand assets and @codepawlhq/theme files into any consumer repository.
// Usage:
//   codepawl-theme [sync] [--check] [--dir <path>] [--manifest <file>]
//   codepawl-theme [--check] --target codepawl-web|crucible --dir <worktree-path>
import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TEXT_EXTENSIONS = new Set(['.css', '.js', '.json', '.svg', '.mjs', '.html', '.txt', '.md']);

const themeFolder = dirname(fileURLToPath(import.meta.url));
const brandRoot = resolve(themeFolder, '..');

const TARGET_MAPS = {
  'codepawl-web': [
    ['CodePawl/codepawl-favicon.svg', 'public/favicon.svg'],
    ['CodePawl/codepawl-favicon.ico', 'public/favicon.ico'],
    ['CodePawl/codepawl-favicon.png', 'public/favicon.png'],
    ['CodePawl/codepawl-apple-touch-icon.png', 'public/apple-touch-icon.png'],
    ['CodePawl/codepawl-mark.svg', 'public/assets/brand/codepawl-mark.svg'],
    ['CodePawl/codepawl-logo.png', 'public/assets/brand/codepawl-logo.png'],
    ['CodePawl/codepawl-logo-dark.png', 'public/assets/brand/codepawl-logo-dark.png'],
    ['CodePawl/codepawl-lockup.png', 'public/assets/brand/codepawl-lockup.png'],
    ['CodePawl/codepawl-lockup-dark.png', 'public/assets/brand/codepawl-lockup-dark.png'],
    ['CodePawl/codepawl-avatar.png', 'public/assets/brand/codepawl-avatar.png'],
    ['Crucible/crucible-logo.png', 'public/assets/brand/crucible-logo.png'],
    ['Crucible/crucible-logo-dark.png', 'public/assets/brand/crucible-logo-dark.png'],
    ['theme/img/cover-horizon-molten.webp', 'public/assets/covers/cover-horizon-molten.webp'],
    ['theme/img/cover-emerald-field.webp', 'public/assets/covers/cover-emerald-field.webp'],
    ['theme/img/cover-cobalt-dawn.webp', 'public/assets/covers/cover-cobalt-dawn.webp'],
    ['theme/img/cover-pastel-veil.webp', 'public/assets/covers/cover-pastel-veil.webp'],
    ['theme/img/cover-studio-aperture.webp', 'public/assets/covers/cover-studio-aperture.webp'],
    ['theme/img/cover-glaze-prism.webp', 'public/assets/covers/cover-glaze-prism.webp'],
    ['theme/img/cover-lookdev-amber.webp', 'public/assets/covers/cover-lookdev-amber.webp'],
    ['theme/img/cover-lab-monolith.webp', 'public/assets/covers/cover-lab-monolith.webp'],
    ['theme/img/hero-wave-stipple-dark.webp', 'public/assets/covers/hero-wave-stipple-dark.webp'],
    ['theme/img/hero-wave-stipple-light.webp', 'public/assets/covers/hero-wave-stipple-light.webp'],
    ['theme/tokens.json', 'src/theme/tokens.json'],
    ['theme/tokens.css', 'src/theme/tokens.css'],
    ['theme/icons.svg', 'src/theme/icons.svg'],
    ['theme/brand.css', 'src/theme/brand.css'],
    ['theme/brand.js', 'src/theme/brand.js'],
    ['theme/site-shell.css', 'src/theme/site-shell.css'],
    ['theme/site-shell.js', 'src/theme/site-shell.js'],
  ],
  crucible: [
    ['Crucible/crucible-favicon.svg', 'public/favicon.svg'],
    ['Crucible/crucible-favicon.ico', 'public/favicon.ico'],
    ['Crucible/crucible-apple-touch-icon.png', 'public/apple-touch-icon.png'],
    ['Crucible/crucible-mark.svg', 'public/logo.svg'],
    ['Crucible/crucible-mark.svg', 'public/brand/crucible-mark.svg'],
    ['Crucible/crucible-mark-mono.svg', 'public/brand/crucible-mark-mono.svg'],
    ['Crucible/crucible-logo.png', 'public/brand/crucible-logo.png'],
    ['Crucible/crucible-logo-dark.png', 'public/brand/crucible-logo-dark.png'],
    ['Crucible/crucible-lockup.png', 'public/brand/crucible-lockup.png'],
    ['Crucible/crucible-lockup-dark.png', 'public/brand/crucible-lockup-dark.png'],
    ['CodePawl/codepawl-mark.svg', 'public/brand/codepawl-mark.svg'],
    ['CodePawl/codepawl-mark-mono.svg', 'public/brand/codepawl-mark-mono.svg'],
    ['CodePawl/codepawl-lockup.png', 'public/brand/codepawl-lockup.png'],
    ['CodePawl/codepawl-lockup-dark.png', 'public/brand/codepawl-lockup-dark.png'],
    ['theme/site-shell.css', 'src/site-shell.css'],
    ['theme/site-shell.js', 'src/site-shell.js'],
    ['theme/img/hero-wave-stipple-dark.webp', 'public/media/hero-wave-stipple-dark.webp'],
    ['theme/img/hero-wave-stipple-light.webp', 'public/media/hero-wave-stipple-light.webp'],
    ['theme/img/cover-horizon-molten.webp', 'public/media/cover-horizon-molten.webp'],
    ['theme/img/cover-lab-monolith.webp', 'public/media/cover-lab-monolith.webp'],
    ['theme/img/cover-lookdev-amber.webp', 'public/media/cover-lookdev-amber.webp'],
    ['theme/img/cover-cobalt-dawn.webp', 'public/media/cover-cobalt-dawn.webp'],
    ['theme/img/cover-emerald-field.webp', 'public/media/cover-emerald-field.webp'],
    ['theme/img/cover-pastel-veil.webp', 'public/media/cover-pastel-veil.webp'],
  ],
};

function readOptionValue(argumentList, flagName) {
  const flagIndex = argumentList.indexOf(flagName);
  if (flagIndex === -1 || flagIndex + 1 >= argumentList.length) {
    return null;
  }
  return argumentList[flagIndex + 1];
}

function resolveSourceFile(sourceRelative) {
  if (sourceRelative.startsWith('theme/')) {
    return resolve(themeFolder, sourceRelative.slice('theme/'.length));
  }
  const packagedAsset = resolve(themeFolder, 'assets', sourceRelative);
  if (existsSync(packagedAsset)) {
    return packagedAsset;
  }
  return resolve(brandRoot, sourceRelative);
}

function loadSyncPlan(commandArguments) {
  const checkOnly = commandArguments.includes('--check');
  const destinationArg = readOptionValue(commandArguments, '--dir');
  const resolvedDestination = resolve(destinationArg ?? process.cwd());
  const targetName = readOptionValue(commandArguments, '--target');
  const manifestArg = readOptionValue(commandArguments, '--manifest');

  if (targetName) {
    if (!TARGET_MAPS[targetName]) {
      console.error('Unknown --target. Expected: codepawl-web or crucible');
      process.exit(2);
    }
    const darkMarks = targetName === 'crucible'
      ? [['Crucible/crucible-mark.svg', 'public/brand/crucible-mark-dark.svg']]
      : [];
    return {
      checkOnly,
      resolvedDestination,
      label: targetName,
      filePairs: TARGET_MAPS[targetName],
      darkMarks,
    };
  }

  const manifestPath = resolve(resolvedDestination, manifestArg ?? '.brand.json');
  if (!existsSync(manifestPath)) {
    console.error('Usage: codepawl-theme [sync] [--check] [--dir <path>] [--manifest <file>]');
    console.error(`No manifest found at ${manifestPath}`);
    process.exit(2);
  }
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, ''));
  if (!Array.isArray(manifest.files)) {
    console.error(`Invalid manifest ${manifestPath}: expected "files" array of [source, dest] pairs`);
    process.exit(2);
  }
  return {
    checkOnly,
    resolvedDestination,
    label: manifestPath,
    filePairs: manifest.files,
    darkMarks: Array.isArray(manifest.darkMarks) ? manifest.darkMarks : [],
  };
}

function filesMatch(sourcePath, destinationPath) {
  if (!existsSync(destinationPath)) return false;
  if (TEXT_EXTENSIONS.has(extname(sourcePath).toLowerCase())) {
    const sourceText = readFileSync(sourcePath, 'utf8').replaceAll('\r\n', '\n');
    const destinationText = readFileSync(destinationPath, 'utf8').replaceAll('\r\n', '\n');
    return sourceText === destinationText;
  }
  return Buffer.compare(readFileSync(sourcePath), readFileSync(destinationPath)) === 0;
}

function createDarkMarkMarkup(sourcePath) {
  const tokens = JSON.parse(readFileSync(resolve(themeFolder, 'tokens.json'), 'utf8'));
  return readFileSync(sourcePath, 'utf8').replaceAll(tokens.palette.ink, tokens.palette.white);
}

const plan = loadSyncPlan(process.argv.slice(2));

if (plan.checkOnly) {
  const drifted = [];
  for (const [sourceRelative, destinationRelative] of plan.filePairs) {
    const sourcePath = resolveSourceFile(sourceRelative);
    const destinationPath = resolve(plan.resolvedDestination, destinationRelative);
    if (!filesMatch(sourcePath, destinationPath)) {
      drifted.push(destinationRelative);
    }
  }
  for (const [sourceRelative, destinationRelative] of plan.darkMarks) {
    const sourcePath = resolveSourceFile(sourceRelative);
    const destinationPath = resolve(plan.resolvedDestination, destinationRelative);
    const expectedDark = createDarkMarkMarkup(sourcePath).replaceAll('\r\n', '\n');
    const actualDark = existsSync(destinationPath) ? readFileSync(destinationPath, 'utf8').replaceAll('\r\n', '\n') : null;
    if (actualDark !== expectedDark) {
      drifted.push(destinationRelative);
    }
  }
  if (drifted.length > 0) {
    console.error(`drift (${drifted.length} file(s)): ${drifted.join(', ')}`);
    process.exit(1);
  }
  console.log(`sync clean (${plan.filePairs.length + plan.darkMarks.length} files)`);
  process.exit(0);
}

for (const [sourceRelative, destinationRelative] of plan.filePairs) {
  const sourcePath = resolveSourceFile(sourceRelative);
  if (!existsSync(sourcePath)) {
    console.error(`Missing brand source file: ${sourcePath}`);
    process.exit(1);
  }
  const destinationPath = resolve(plan.resolvedDestination, destinationRelative);
  mkdirSync(dirname(destinationPath), { recursive: true });
  copyFileSync(sourcePath, destinationPath);
}

for (const [sourceRelative, destinationRelative] of plan.darkMarks) {
  const sourcePath = resolveSourceFile(sourceRelative);
  if (!existsSync(sourcePath)) {
    console.error(`Missing brand mark source file: ${sourcePath}`);
    process.exit(1);
  }
  const destinationPath = resolve(plan.resolvedDestination, destinationRelative);
  mkdirSync(dirname(destinationPath), { recursive: true });
  writeFileSync(destinationPath, createDarkMarkMarkup(sourcePath));
}

console.log(`Synced ${plan.filePairs.length + plan.darkMarks.length} assets into ${plan.resolvedDestination} (${plan.label})`);
