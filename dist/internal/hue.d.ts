/** Stable hue 0–359 from a string, so the same name always gets the same colour. */
export declare function hue(text: string): number;
/**
 * The tile colours of a name: `--_bk-hue-bg` and `--_bk-hue-fg` from the hue in `--_bk-hue-h`. Set the hue with
 * `setHostVars(this, { "--_bk-hue-h": String(hue(name)) })` in `willUpdate`. Shared by `bk-avatar` and `bk-logo`.
 */
export declare const hueColors: import("lit").CSSResult;
//# sourceMappingURL=hue.d.ts.map