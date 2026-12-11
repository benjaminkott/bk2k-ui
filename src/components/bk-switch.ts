import { css, html, nothing, type TemplateResult } from "lit";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { ToggleControl } from "../internal/toggle-control.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-switch.js";
import "#bk/i18n/parts/de/components/bk-switch.js";
import "#bk/i18n/parts/load/components/bk-switch.js";
// end of texts

/**
 * An on/off switch for settings that apply immediately.
 *
 * The element uses a native checkbox (role="switch"). It is form-associated and fires native-style
 * `input` and `change`. Read `event.target.checked`.
 *
 * `state-labels` shows the state in the track, opposite the knob: "On" or "Off" (i18n `switchOn`,
 * `switchOff`). The track becomes wider for the text. The text is a visual aid only, because the
 * switch already announces its state.
 *
 * @slot - Label content (alternative to the `label` attribute).
 * @csspart base - The `<label>` wrapping everything.
 * @csspart track - The switch track.
 * @csspart thumb - The moving knob.
 * @csspart state - The "On" / "Off" text of `state-labels`.
 * @csspart label - The label text.
 * @csspart description - The second line under the label.
 * @csspart error - The validation message.
 * @cssprop --bk-switch-height - Track height at every size (overrides the per-size tokens).
 * @cssprop --bk-switch-height-{sm|md|lg} - Track height per size (default --bk-icon-sm / --bk-icon-md / --bk-icon-lg: 16 / 20 / 24px at text scale 1).
 * @cssprop --bk-switch-width - Track width at every size (overrides the per-size tokens).
 * @cssprop --bk-switch-width-{sm|md|lg} - Track width per size (default 1.8 × the track height: 36px at `md`).
 * @cssprop --bk-switch-track - Track colour when off (default --bk-line-mid).
 * @cssprop --bk-switch-track-on - Track background when on (default --bk-accent-fill).
 * @cssprop --bk-switch-track-on-hover - Track background on hover when on (default --bk-accent-fill-hover).
 * @cssprop --bk-switch-border - Track outline when off (default --bk-line-strong, at least 3:1 on the surface).
 * @cssprop --bk-switch-border-hover - Track outline on hover when off (default --bk-line-hover).
 * @cssprop --bk-switch-thumb - Knob colour (default --bk-thumb).
 * @cssprop --bk-switch-thumb-shadow - Knob shadow (default --bk-shadow-control).
 * @cssprop --bk-switch-thumb-stretch - How far the knob stretches while the user presses the switch, as a share of the track height (default 0.3).
 * @cssprop --bk-switch-width-labelled - Track width with `state-labels` (default 2.6 × the track height).
 * @cssprop --bk-switch-state-fg - Colour of the state text when off (default --bk-text).
 * @cssprop --bk-switch-state-fg-on - Colour of the state text when on (default --bk-on-accent).
 * @cssprop --bk-switch-state-size - Size of the state text (default --bk-text-2xs).
 * @cssprop --bk-switch-state-weight - Weight of the state text (default --bk-weight-semibold).
 * @cssprop --bk-switch-inset - Space between track edge and knob (default --bk-space-0).
 * @cssprop --bk-switch-radius - Corner radius of the track; the thumb follows it (default: half the height × --bk-radius-scale, at most round).
 * @fires {Event} input - When toggled.
 * @fires {Event} change - When toggled.
 *
 * @tag bk-switch
 * @keyboard Space - Turn the switch on or off.
 * @a11y A native checkbox with `role="switch"` in its `<label>`. The label part is its name. The description and the error message are its description. The state labels of `state-labels` are hidden from assistive technology, because the role announces the state.
 */
export class BkSwitch extends ToggleControl {
  static properties = {
    ...ToggleControl.properties,
    stateLabels: { type: Boolean, attribute: "state-labels", reflect: true },
  };

  /** Shows "On" or "Off" in the track. */
  declare stateLabels: boolean;

  private readonly i18n = new LocalizeController(this);

  constructor() {
    super();
    this.stateLabels = false;
  }

  static styles = [base, ToggleControl.toggleStyles, css`
    :host {
      --_bk-switch-h: var(--bk-switch-height, var(--bk-switch-height-md, var(--bk-icon-md)));
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-md, calc(1.8 * var(--_bk-switch-h))));
    }
    /*
     * The track is centred on the first line of the label, in whole pixels (the 1px is the padding of .text).
     * A track that is higher than the line starts at the top of the label (see toggle-control.ts).
     */
    :host {
      --_bk-switch-top: max(0px, round(calc((1lh - var(--_bk-switch-h)) / 2 + 1px), 1px));
      --_bk-toggle-control-centre: calc(var(--_bk-switch-top) + var(--_bk-switch-h) / 2);
    }
    :host([size="sm"]) {
      --_bk-switch-h: var(--bk-switch-height, var(--bk-switch-height-sm, var(--bk-icon-sm)));
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-sm, calc(1.8 * var(--_bk-switch-h))));
    }
    :host([size="lg"]) {
      --_bk-switch-h: var(--bk-switch-height, var(--bk-switch-height-lg, var(--bk-icon-lg)));
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-lg, calc(1.8 * var(--_bk-switch-h))));
    }
    :host([state-labels]) {
      --_bk-switch-w: var(--bk-switch-width, var(--bk-switch-width-labelled, calc(2.6 * var(--_bk-switch-h))));
    }
    .indicator {
      --_bk-switch-inset: var(--bk-switch-inset, var(--bk-space-0));
      /* Round at the default --bk-radius-scale; a look with sharper corners makes the track and the thumb squarer. */
      --_bk-switch-radius: var(--bk-switch-radius, calc(var(--_bk-switch-h) / 2 * min(1, var(--bk-radius-scale))));
      flex: none; width: var(--_bk-switch-w); height: var(--_bk-switch-h); margin-top: var(--_bk-switch-top); border-radius: var(--_bk-switch-radius);
      background: var(--bk-switch-track, var(--bk-line-mid)); box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border, var(--bk-line-strong));
      transition: background-color var(--bk-duration) var(--bk-ease);
    }
    /*
     * While the user presses the switch, the knob stretches toward the other end (--_bk-switch-stretch), as
     * the knob of a slider grows while held. A knob that is on keeps its end and stretches inward.
     * The knob moves with inset-inline-start, not with translate: a transform paints between the pixels, and
     * the knob then sits off the centre of a track that stands on half a pixel.
     */
    .thumb {
      --_bk-switch-stretch: 0px;
      position: absolute; top: var(--_bk-switch-inset); inset-inline-start: var(--_bk-switch-inset);
      width: calc(var(--_bk-switch-h) - 2 * var(--_bk-switch-inset) + var(--_bk-switch-stretch)); height: calc(var(--_bk-switch-h) - 2 * var(--_bk-switch-inset));
      border-radius: max(0px, calc(var(--_bk-switch-radius) - var(--_bk-switch-inset))); background: var(--bk-switch-thumb, var(--bk-thumb)); box-shadow: var(--bk-switch-thumb-shadow, var(--bk-shadow-control));
      transition: inset-inline-start var(--bk-duration) var(--bk-ease), width var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { :host(:not([disabled]):not(:state(disabled)):not([checked])) label:hover .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border-hover, var(--bk-line-hover)); } }
    :host(:not([disabled]):not(:state(disabled))) label:active .thumb { --_bk-switch-stretch: calc(var(--bk-switch-thumb-stretch, 0.3) * var(--_bk-switch-h)); }
    :host([invalid]) .indicator, :host(:state(invalid)) .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-danger-solid); }
    .state {
      position: absolute; inset-block: 0; inset-inline-end: calc(var(--_bk-switch-h) / 3); display: grid; align-items: center;
      font-size: var(--bk-switch-state-size, var(--bk-text-2xs)); font-weight: var(--bk-switch-state-weight, var(--bk-weight-semibold));
      line-height: 1; color: var(--bk-switch-state-fg, var(--bk-text)); user-select: none; pointer-events: none;
    }
    :host([checked]) .state { inset-inline-end: auto; inset-inline-start: calc(var(--_bk-switch-h) / 3); color: var(--bk-switch-state-fg-on, var(--bk-on-accent)); }
    :host([checked]) .indicator { background: var(--bk-switch-track-on, var(--bk-accent-fill)); box-shadow: none; }
    @media (hover: hover) { :host([checked]:not([disabled]):not(:state(disabled))) label:hover .indicator { background: var(--bk-switch-track-on-hover, var(--bk-accent-fill-hover)); } }
    :host([checked]) .thumb { inset-inline-start: calc(var(--_bk-switch-w) - var(--_bk-switch-h) + var(--_bk-switch-inset) - var(--_bk-switch-stretch)); }
  `];

  protected inputAttrs() {
    return { role: "switch" };
  }

  protected renderIndicator(input: TemplateResult) {
    const state = this.stateLabels ? html`<span class="state" part="state" aria-hidden="true">${this.i18n.t(this.checked ? "switchOn" : "switchOff")}</span>` : nothing;
    return html`<span class="indicator" part="track">${input}${state}<span class="thumb" part="thumb"></span></span>`;
  }
}

define("bk-switch", BkSwitch);

declare global {
  interface HTMLElementTagNameMap { "bk-switch": BkSwitch; }
}
