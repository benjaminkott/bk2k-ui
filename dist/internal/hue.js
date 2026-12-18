import { css, unsafeCSS } from "lit";
function hue(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++)
    h = h * 31 + text.charCodeAt(i) >>> 0;
  return h % 360;
}
function tileColors(h) {
  return {
    bg: `light-dark(oklch(0.9 0.05 ${h}), oklch(0.36 0.06 ${h}))`,
    fg: `light-dark(oklch(0.38 0.09 ${h}), oklch(0.9 0.06 ${h}))`
  };
}
function nameColors(name) {
  return tileColors(hue(name));
}
const shared = tileColors("var(--_bk-hue-h)");
const hueColors = css`
  :host {
    --_bk-hue-bg: ${unsafeCSS(shared.bg)};
    --_bk-hue-fg: ${unsafeCSS(shared.fg)};
  }
`;
export {
  hue,
  hueColors,
  nameColors
};
//# sourceMappingURL=hue.js.map
