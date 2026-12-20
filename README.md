# codepawl/brand

Shared design system and reusable UI packages for CodePawl and Crucible web apps, documentation sites, and tools.

## Packages

- `@codepawlhq/theme` (`theme/`): canonical `tokens.json`, generated `tokens.css`, `tokens.dtcg.json`, `DESIGN.md`, `brand.css`, `brand.js`, `site-shell.css`, `site-shell.js`, `icons.svg`, brand assets, and the `codepawl-theme` manifest sync CLI.
- `@codepawlhq/ui` (`packages/ui/`): typed React 19+ components built on `@codepawlhq/theme` CSS primitives (`BrandProvider`, `SiteHeader`, `Button`, `Icon`, `Dropdown`, `Modal`, `Drawer`, `CommandPalette`, `ToastStack`, `Tabs`, `Accordion`, `CodeBlock`, `AgentCard`, `Thinking`, `ToolCall`, `ApprovalSlot`, `LookPicker`).

## Usage

Install the theme package in any web, app, or docs repo:

```sh
pnpm add @codepawlhq/theme
```

For React 19+ apps, add the component library as well:

```sh
pnpm add @codepawlhq/ui
```

To keep static favicons, logos, or cover images synced across any repo, add a `.brand.json` manifest at the repo root:

```json
{
  "files": [
    ["CodePawl/codepawl-favicon.svg", "public/favicon.svg"],
    ["CodePawl/codepawl-favicon.ico", "public/favicon.ico"],
    ["CodePawl/codepawl-apple-touch-icon.png", "public/apple-touch-icon.png"]
  ]
}
```

Then run:

```sh
npx codepawl-theme sync
npx codepawl-theme sync --check
```

## Design Contract

Read [theme/DESIGN.md](theme/DESIGN.md) for the single-file specification of visual identity, palette, typography, radii, motion curves, marks, media ratios, and anti-slop rules. Edit `theme/tokens.json` only, then rebuild:

```sh
pnpm build
pnpm check
pnpm test
```

## License

MIT for code, CSS, JS, tokens, and tooling. CodePawl and Crucible marks remain reserved under [TRADEMARKS.md](TRADEMARKS.md).
