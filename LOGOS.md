# Logos

A project can make its logo and its icons by the scheme of the demo logos (`Examples/Demo Logos` in Storybook). You
draw one mark. `scripts/logo-set.mjs` makes the files. This file and the script are not in the npm package.

The logo is the free-standing mark, without a box. Only the app icons have a tile behind the mark. Show the mark without
a box in a header, in a README and in a proposal for a logo. The marks of the demo logos on their tiles are app icons.

## Draw the mark

- Draw on a grid of 24. Make the longer side of the mark about 21, and put it in the middle.
- Use few large shapes with rounded corners. Do not use letters or thin lines.
- Make the mark look like folded paper, with three layers. Each layer is one `<path>` with this `id`:
  - `light`: the planes in the light.
  - `shadow`: the folds, where one plane turns into another.
  - `dark`: the planes in shade.
- The script paints `light` first. Let it reach a little below the other layers, so that no gap shows between them.
- The script fills each path with the rule `evenodd`: a shape inside a shape is a hole.
- Write coordinates only. Do not use `transform`.
- Make sure that you can read the mark at 16 px.

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <path id="light" d="…"/>
  <path id="shadow" d="…"/>
  <path id="dark" d="…"/>
</svg>
```

### From an image model

1. Let an image model draw the mark in three flat tones on a white background: light grey `#C4C4C4` for the lit planes,
   black `#111111` for the planes in shade, mid grey `#7A7A7A` for the folds. Ask for no gradients and no text.
2. Trace each tone to one path: light grey to `light`, black to `dark`, mid grey to `shadow`.
3. Scale the paths to the grid of 24.

Keep tracing tools outside of this repository.

## Choose the colours

- `--hue` is the hue in OKLCH, from 0 to 360: 25 is red, 85 is yellow, 145 is green, 255 is blue, 320 is magenta.
  Choose a hue that the other projects do not use.
- `--second` gives the folds a second hue, for example yellow folds on a blue icon. Without it, the mark has one colour.
- `--ground` sets the tile of the app icon:
  - `solid` (default): a strong tile with a white mark.
  - `light`: a pale tile with a coloured mark.
  - `bright`: a bright tile with a dark mark, for yellow and green hues.
  - `deep`: a dark tile with a luminous mark.

- `--on-light` and `--on-dark` replace the shades of the scheme with your own colours: three hex colours for `light`,
  `shadow` and `dark`, with commas between them. The mark uses the first set on a light page and the second set on a dark
  page. The tile `light` uses the first set, and the tile `deep` uses the second set.

## Make the files

```sh
node <bk2k-ui>/scripts/logo-set.mjs mark.svg --name "Paylark" --hue 255 --second 85 --ground solid --out logo
```

`<bk2k-ui>` is a checkout of this repository after `npm ci`, with Node 24 or later. The script does not overwrite a
file without `--force`.

## Put the files in a project

| File | Where it goes |
|---|---|
| `logo.svg` | The top of the repository. It changes its colours on a dark page. |
| `favicon.svg`, `favicon.ico`, `apple-touch-icon.png` | The root of the site. |
| `app-icon.svg` | A list of apps. It has the tile. |
| `icon-192.png`, `icon-512.png`, `icon-maskable-512.png` | The root of the site, for the web manifest. |
| `icons.html` | Nowhere. Copy its `<link>` lines and its `icons` block from it. |
| `mark.svg` | Inline SVG in the app. It has the colour of the text. |
| `mark-light.svg`, `mark-dark.svg` | An `<img>` on a light or a dark page. |
| `wordmark-light.svg`, `wordmark-dark.svg` | The README or a header. The name is outlines, so no font must load. |

A README on GitHub can select the wordmark by the theme of the reader:

```html
<picture>
  <source media="(prefers-color-scheme: dark)" srcset="logo/wordmark-dark.svg">
  <img src="logo/wordmark-light.svg" alt="Paylark">
</picture>
```

## Check the result

Look at these files at real size, on a light and on a dark background:

- 16 px: `favicon.ico`. You can still identify the mark.
- 32 px: `favicon.svg`. The three layers are visible, also in a browser with a dark theme.
- 180 px: `apple-touch-icon.png`. The mark is in the middle, and the shapes have no gaps.
