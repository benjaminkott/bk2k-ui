/** Stable hue 0–359 from a string, so the same name always gets the same colour. */
export declare function hue(text: string): number;
/**
 * The tile colours of a name: `--_hue-bg` and `--_hue-fg` from the hue in `--_h` (set it with
 * `style.setProperty("--_h", String(hue(name)))` in `willUpdate`). Shared by `bk-avatar` and `bk-logo`.
 */
export declare const hueColors: import("lit").CSSResult;
//# sourceMappingURL=hue.d.ts.map