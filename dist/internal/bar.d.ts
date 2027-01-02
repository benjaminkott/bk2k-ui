/**
 * Styles of a horizontal value bar (`<bk-progress>`, `<bk-meter>`): label row, track, fill and
 * extra text. `name` is the token prefix: the bar reads `--bk-<name>-height`, `-track`, `-radius`,
 * `-fill`, `-{tone}`, `-label-color`, `-value-color` and `-segment-gap`. The fill fraction comes as `--_bk-bar-p` (0-1)
 * on the host; the tone as a class on the track. A bar in parts has one track for each part: each part sets its own
 * fraction.
 */
export declare function barStyles(name: "progress" | "meter"): import("lit").CSSResult;
export interface BarParts {
    role: "progressbar" | "meter";
    /** Visible label and accessible name. */
    label: string;
    /** Accessible name when there is no label. */
    fallbackName: string;
    /** Value text shown next to the label (undefined: none). Screen readers get it from `valueText`. */
    shown?: string;
    /** Tone class of the track (fill colour). */
    tone: string;
    /** Extra classes of the track. */
    trackClass?: string;
    min?: number;
    max?: number;
    now?: number;
    valueText?: string;
    /** The default slot (extra text under the bar) has content. */
    hasExtra: boolean;
    /** A mark on the bar: its place (0-1) comes as `--_bk-bar-mark-p` on the host, its look from the component. */
    mark?: boolean;
    /** What the mark means: shown under the bar and the description of the track. */
    markText?: string;
    /** A bar in parts: the fill fraction (0-1) of each part, from the start. */
    parts?: readonly number[];
    /** A bar in parts whose task runs: the part that fills now, and when each part moves (custom properties). */
    current?: number;
    /** Classes of each part (its tone, `current`), and its share of the width. */
    partClass?: readonly string[];
    partSize?: readonly number[];
    partVars?: readonly Record<string, string>[];
}
/** Label row, track with fill, and extra text of a value bar. Use with `barStyles`. */
export declare function barTemplate(p: BarParts): import("lit-html").TemplateResult<1>;
//# sourceMappingURL=bar.d.ts.map