# bk2k UI

The shared component set for all bk2k apps: generic, composable [Lit](https://lit.dev) web
components with a token-based theme. Every app builds on it instead of keeping its own button,
dialog and select.

```html
<bk-card>
  <bk-cluster slot="header" justify="space-between"><strong>Settings</strong><bk-chip tone="accent">Beta</bk-chip></bk-cluster>
  <bk-input label="Display name" name="name" required></bk-input>
  <bk-cluster slot="footer" justify="end"><bk-button variant="solid" tone="accent" type="submit">Save</bk-button></bk-cluster>
</bk-card>
```

- **Composable**: small primitives with slots (`bk-stack`, `bk-cluster`, `bk-grid`, `bk-card`, …), not configurable mega-components.
- **Native behaviour**: form fields are form-associated (FormData, validation, reset, `<label for>`, Enter submits) and fire native `input`/`change`.
- **Themable by tokens**: global `--bk-*` tokens plus per-component tokens; app CSS always wins.
- **Accessible**: WCAG 2.2 AA, checked with axe on every story in light and dark (`make a11y`).
- **Light**: only `lit` as a peer dependency; tokens, icons and components tree-shake per import.

How apps use it: **[USAGE.md](USAGE.md)**. How to work on it: **[AGENTS.md](AGENTS.md)**.

## Commands

```
make install      npm install
make start        Storybook in the background → http://localhost:6020
make dev          Storybook in the foreground
make check        typecheck + tests + build (fast, while you work)
make verify       check + all browser checks on the changed stories (before every commit)
make verify-all   the same on all stories (~5 min)
make build        dist/ + custom-elements.json
make outdated     dependencies must always be on latest
make help         everything else
```

## Using it in an app

```bash
cd ../my-app && npm install github:benjaminkott/bk2k-ui#v0.1.0   # a release tag, see USAGE.md
```

```ts
import "@bk2k/ui/bk-button.js";
```

See USAGE.md for theming, forms and icons.

## Structure

```
src/tokens.ts                 global design tokens (single source; also built to dist/tokens.css)
src/components/bk-*.ts        one component per file, JSDoc is the API documentation
src/components/bk-*.stories.ts  Storybook stories (CSF3, autodocs)
src/components/*.test.ts      browser tests (Vitest + Playwright Chromium)
src/internal/                 shared base classes and styles (FormControl, field styles, ...)
src/icons/                    icon registry + generated core set
src/stories/                  Foundations, Theming and Patterns stories
scripts/                      icon generator, tokens.css writer, a11y check, Storybook runner
```
