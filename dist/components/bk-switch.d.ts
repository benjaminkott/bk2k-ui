import { ToggleControl } from "../internal/toggle-control.js";
/**
 * An on/off switch for settings that apply immediately. Built on a native checkbox
 * (role="switch"), form-associated, fires native-style `input` and `change`; read
 * `event.target.checked`.
 *
 * @slot - Label content (alternative to the `label` attribute).
 * @csspart base - The `<label>` wrapping everything.
 * @csspart track - The switch track.
 * @csspart thumb - The moving knob.
 * @csspart label - The label text.
 * @csspart hint - The hint text.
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
export declare class BkSwitch extends ToggleControl {
    static styles: import("lit").CSSResult[];
    protected inputAttrs(): {
        role: string;
    };
    protected renderIndicator(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-switch": BkSwitch;
    }
}
//# sourceMappingURL=bk-switch.d.ts.map