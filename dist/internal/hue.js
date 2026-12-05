import { css } from "lit";
/** Stable hue 0–359 from a string, so the same name always gets the same colour. */
export function hue(text) {
    let h = 0;
    for (let i = 0; i < text.length; i++)
        h = (h * 31 + text.charCodeAt(i)) >>> 0;
    return h % 360;
}
/**
 * The tile colours of a name: `--_bk-hue-bg` and `--_bk-hue-fg` from the hue in `--_bk-hue-h`. Set the hue with
 * `setHostVars(this, { "--_bk-hue-h": String(hue(name)) })` in `willUpdate`. Shared by `bk-avatar` and `bk-logo`.
 */
export const hueColors = css `
  :host {
    --_bk-hue-bg: light-dark(oklch(0.9 0.05 var(--_bk-hue-h)), oklch(0.36 0.06 var(--_bk-hue-h)));
    --_bk-hue-fg: light-dark(oklch(0.38 0.09 var(--_bk-hue-h)), oklch(0.9 0.06 var(--_bk-hue-h)));
  }
`;
//# sourceMappingURL=hue.js.map