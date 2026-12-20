/**
 * Styles of a horizontal value bar (`<bk-progress>`, `<bk-meter>`): label row, track, fill and
 * extra text. `name` is the token prefix: the bar reads `--bk-<name>-height`, `-track`, `-radius`,
 * `-fill`, `-{tone}`, `-label-color` and `-value-color`. The fill fraction comes as `--_bk-bar-p` (0-1)
 * on the host; the tone as a class on the track.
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
}
/** Label row, track with fill, and extra text of a value bar. Use with `barStyles`. */
export declare function barTemplate(p: BarParts): import("lit-html").TemplateResult<1>;
//# sourceMappingURL=bar.d.ts.map