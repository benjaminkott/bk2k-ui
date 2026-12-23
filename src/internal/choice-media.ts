import { css } from "lit";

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
export const choiceMediaStyles = css`
  /* Without a picture the wrapper has no box: the parts are in the row of the control. */
  .words { display: contents; }
  .media { display: none; }
  :host(:state(media)) [part="base"] { flex-direction: column; align-items: stretch; gap: 0; padding: 0; min-height: 0; }
  :host(:state(media)) .words {
    flex: none; display: flex; align-items: center; gap: var(--_bk-choice-media-gap); min-width: 0; padding: var(--_bk-choice-media-padding);
  }
  :host(:state(media)) .words[hidden] { display: none; }
  :host(:state(media)) .media {
    flex: none; display: block; position: relative; overflow: hidden; aspect-ratio: var(--_bk-choice-media-ratio); background: var(--_bk-choice-media-bg);
    --_bk-choice-media-corner: max(0px, calc(var(--_bk-choice-media-radius) - var(--bk-border-width)));
    border-start-start-radius: var(--_bk-choice-media-corner); border-start-end-radius: var(--_bk-choice-media-corner);
  }
  :host(:state(media)) .media:has(+ .words[hidden]) { border-radius: var(--_bk-choice-media-corner); }
  .media ::slotted(*) { display: block; box-sizing: border-box; inline-size: 100%; block-size: 100%; object-fit: var(--_bk-choice-media-fit); }
  /* The tint of the pointer is over the picture: a picture covers the background of the card. */
  .media::after { content: ""; position: absolute; inset: 0; pointer-events: none; transition: background-color var(--bk-duration-fast); }
  @media (hover: hover) {
    :host(:state(media):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly)):hover) .media::after { background: var(--_bk-choice-media-hover); }
  }
  :host(:state(media):not([checked]):not([disabled]):not(:state(disabled)):not(:state(readonly)):active) .media::after { background: var(--_bk-choice-media-pressed); }
  /* A pressed control stays solid: its own tint is transparent, and the picture shows the press. */
  :host(:state(media):not([checked]):not([indeterminate]):not([disabled]):not(:state(disabled)):not(:state(readonly)):active) .mark { background-color: var(--_bk-choice-media-mark); }
  /* The control is on the picture. The ring separates it from a picture of the same colour. */
  :host(:state(media)) .mark {
    position: absolute; z-index: 1; margin: 0; inset-block-start: var(--_bk-choice-media-inset); inset-inline-end: var(--_bk-choice-media-inset);
    box-shadow: var(--bk-ring-separator);
  }
  /* The chosen card has a second line inside its border. */
  :host(:state(media)[checked]) [part="base"]::after {
    content: ""; position: absolute; inset: 0; pointer-events: none; border: var(--bk-border-width) solid var(--_bk-choice-media-selected);
    border-radius: max(0px, calc(var(--_bk-choice-media-radius) - var(--bk-border-width)));
  }
  @media (forced-colors: active) { :host(:state(media)[checked]) [part="base"]::after { border-color: Highlight; } }
`;
