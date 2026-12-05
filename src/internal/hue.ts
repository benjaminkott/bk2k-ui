import { css, unsafeCSS } from "lit";

/** Stable hue 0–359 from a string, so the same name always gets the same colour. */
export function hue(text: string) {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) >>> 0;
  return h % 360;
}

/** The background and the text colour of a tile in a hue (a number or a CSS expression). Both follow the theme. */
function tileColors(h: string | number) {
  return {
    bg: `light-dark(oklch(0.9 0.05 ${h}), oklch(0.36 0.06 ${h}))`,
    fg: `light-dark(oklch(0.38 0.09 ${h}), oklch(0.9 0.06 ${h}))`,
  };
}

/**
 * The colours that `bk-avatar` and `bk-logo` give a name: `bg` and `fg` as CSS colours that follow the theme. An app
 * paints other surfaces of the same person or thing with them (a cover without an image).
 */
export function nameColors(name: string) {
  return tileColors(hue(name));
}

const shared = tileColors("var(--_bk-hue-h)");

/**
 * The tile colours of a name: `--_bk-hue-bg` and `--_bk-hue-fg` from the hue in `--_bk-hue-h`. Set the hue with
 * `setHostVars(this, { "--_bk-hue-h": String(hue(name)) })` in `willUpdate`. Shared by `bk-avatar` and `bk-logo`.
 */
export const hueColors = css`
  :host {
    --_bk-hue-bg: ${unsafeCSS(shared.bg)};
    --_bk-hue-fg: ${unsafeCSS(shared.fg)};
  }
`;
