import { css } from "lit";
function hue(text) {
  let h = 0;
  for (let i = 0; i < text.length; i++)
    h = h * 31 + text.charCodeAt(i) >>> 0;
  return h % 360;
}
const hueColors = css`
  :host {
    --_bk-hue-bg: light-dark(oklch(0.9 0.05 var(--_bk-hue-h)), oklch(0.36 0.06 var(--_bk-hue-h)));
    --_bk-hue-fg: light-dark(oklch(0.38 0.09 var(--_bk-hue-h)), oklch(0.9 0.06 var(--_bk-hue-h)));
  }
`;
export {
  hue,
  hueColors
};
//# sourceMappingURL=hue.js.map
