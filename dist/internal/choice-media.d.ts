/**
 * A choice card with a picture (`<bk-radio>`, `<bk-checkbox>`): the picture is at the top from edge to edge, the words
 * are below it, and the control is in the top end corner of the picture. The component sets the custom state `media`
 * and renders this structure in its part `base`:
 *   the control with the class `mark`, `.media` with the slot `media`, and `.words` around the other parts.
 * It maps its public tokens to these private variables on `:host`:
 *   --_bk-choice-media-padding, --_bk-choice-media-gap, --_bk-choice-media-radius, --_bk-choice-media-selected,
 *   --_bk-choice-media-hover, --_bk-choice-media-pressed, --_bk-choice-media-ratio, --_bk-choice-media-fit,
 *   --_bk-choice-media-bg, --_bk-choice-media-inset, --_bk-choice-media-mark.
 */
export declare const choiceMediaStyles: import("lit").CSSResult;
//# sourceMappingURL=choice-media.d.ts.map