import { css } from "lit";
/** Stable hue 0–359 from a string, so the same name always gets the same colour. */
export function hue(text) {
    let h = 0;
    for (let i = 0; i < text.length; i++)
        h = (h * 31 + text.charCodeAt(i)) >>> 0;
    return h % 360;
}
/**
 * The tile colours of a name: `--_hue-bg` and `--_hue-fg` from the hue in `--_h` (set it with
 * `style.setProperty("--_h", String(hue(name)))` in `willUpdate`). Shared by `bk-avatar` and `bk-logo`.
 */
export const hueColors = css `
  :host {
    --_hue-bg: light-dark(oklch(0.9 0.05 var(--_h)), oklch(0.36 0.06 var(--_h)));
    --_hue-fg: light-dark(oklch(0.38 0.09 var(--_h)), oklch(0.9 0.06 var(--_h)));
  }
`;
//# sourceMappingURL=hue.js.map