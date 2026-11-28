import { css, html } from "lit";
import { define } from "../internal/define.js";
import { base } from "../internal/styles.js";
import { ToggleControl } from "../internal/toggle-control.js";

/**
 * An on/off switch for settings that apply immediately.
 *
 * Built on a native checkbox (role="switch"), form-associated, fires native-style `input` and
 * `change`; read `event.target.checked`.
 *
 * @slot - Label content (alternative to the `label` attribute).
 * @csspart base - The `<label>` wrapping everything.
 * @csspart track - The switch track.
 * @csspart thumb - The moving knob.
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
 * @cssprop --bk-switch-border - Track outline when off (default transparent).
 * @cssprop --bk-switch-border-hover - Track outline on hover when off (default --bk-line-hover).
 * @cssprop --bk-switch-thumb - Knob colour (default --bk-thumb).
 * @cssprop --bk-switch-thumb-shadow - Knob shadow (default --bk-shadow-control).
 * @cssprop --bk-switch-inset - Space between track edge and knob (default --bk-space-0).
 * @fires input - When toggled.
 * @fires change - When toggled.
 *
 * @tag bk-switch
 */
export class BkSwitch extends ToggleControl {
  static styles = [base, ToggleControl.toggleStyles, css`
    :host {
      --_h: var(--bk-switch-height, var(--bk-switch-height-md, var(--bk-icon-md)));
      --_w: var(--bk-switch-width, var(--bk-switch-width-md, calc(1.8 * var(--_h))));
    }
    :host([size="sm"]) {
      --_h: var(--bk-switch-height, var(--bk-switch-height-sm, var(--bk-icon-sm)));
      --_w: var(--bk-switch-width, var(--bk-switch-width-sm, calc(1.8 * var(--_h))));
    }
    :host([size="lg"]) {
      --_h: var(--bk-switch-height, var(--bk-switch-height-lg, var(--bk-icon-lg)));
      --_w: var(--bk-switch-width, var(--bk-switch-width-lg, calc(1.8 * var(--_h))));
    }
    .indicator {
      --_inset: var(--bk-switch-inset, var(--bk-space-0));
      flex: none; width: var(--_w); height: var(--_h); border-radius: var(--bk-radius-full);
      background: var(--bk-switch-track, var(--bk-line-mid)); box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border, transparent);
      transition: background-color var(--bk-duration) var(--bk-ease);
    }
    .thumb {
      position: absolute; top: var(--_inset); inset-inline-start: var(--_inset);
      width: calc(var(--_h) - 2 * var(--_inset)); height: calc(var(--_h) - 2 * var(--_inset));
      border-radius: 50%; background: var(--bk-switch-thumb, var(--bk-thumb)); box-shadow: var(--bk-switch-thumb-shadow, var(--bk-shadow-control));
      transition: translate var(--bk-duration) var(--bk-ease);
    }
    @media (hover: hover) { :host(:not([disabled]):not(:state(disabled)):not([checked])) label:hover .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-switch-border-hover, var(--bk-line-hover)); } }
    :host(:not([disabled]):not(:state(disabled))) label:active .thumb { scale: 0.9; }
    :host([invalid]) .indicator, :host(:state(invalid)) .indicator { box-shadow: inset 0 0 0 var(--bk-border-width) var(--bk-danger-solid); }
    :host([checked]) .indicator { background: var(--bk-switch-track-on, var(--bk-accent-fill)); box-shadow: none; }
    @media (hover: hover) { :host([checked]:not([disabled]):not(:state(disabled))) label:hover .indicator { background: var(--bk-switch-track-on-hover, var(--bk-accent-fill-hover)); } }
    :host([checked]) .thumb { translate: calc(var(--_w) - var(--_h)) 0; }
    :host([checked]:dir(rtl)) .thumb { translate: calc(var(--_h) - var(--_w)) 0; }
  `];

  protected inputAttrs() {
    return { role: "switch" };
  }

  protected renderIndicator() {
    return html`<span class="indicator" part="track"><span class="thumb" part="thumb"></span></span>`;
  }
}

define("bk-switch", BkSwitch);

declare global {
  interface HTMLElementTagNameMap { "bk-switch": BkSwitch; }
}
