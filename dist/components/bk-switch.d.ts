import { type TemplateResult } from "lit";
import { ToggleControl } from "../internal/toggle-control.js";
import "#bk/i18n/parts/en/components/bk-switch.js";
import "#bk/i18n/parts/de/components/bk-switch.js";
import "#bk/i18n/parts/load/components/bk-switch.js";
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
export declare class BkSwitch extends ToggleControl {
    static properties: {
        name: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        required: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        invalid: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        validationText: {
            state: boolean;
        };
        externalLabel: {
            state: boolean;
        };
        checked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        value: {};
        label: {};
        description: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        labelPosition: {
            attribute: string;
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
        };
        stateLabels: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
    };
    /** Shows "On" or "Off" in the track. */
    stateLabels: boolean;
    private readonly i18n;
    constructor();
    static styles: import("lit").CSSResult[];
    protected inputAttrs(): {
        role: string;
    };
    protected renderIndicator(input: TemplateResult): TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-switch": BkSwitch;
    }
}
//# sourceMappingURL=bk-switch.d.ts.map