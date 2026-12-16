import { LitElement, type PropertyValues } from "lit";
/**
 * One option of a `<bk-radio-group>`. Use it only as a direct child of `<bk-radio-group>`. The
 * group sets its `checked` state and roving `tabindex`. The group also handles `value`, `name`,
 * validity and the events. The radio itself is role="radio" and uses its content as its name.
 *
 * `description` adds a second, muted line under the label. With `variant="card"` (on the radio or
 * on the whole group) the radio is a choice card: a bordered box with an optional leading icon
 * (`start` slot), label, description and trailing content (`end` slot).
 *
 * ```html
 * <bk-radio-group name="access" label="General access" variant="card" value="restricted">
 *   <bk-radio value="restricted" description="Only the people below can open it.">
 *     <bk-icon-tile slot="start" icon="lock"></bk-icon-tile>Restricted
 *   </bk-radio>
 *   <bk-radio value="public" description="Anyone with the link can view it.">
 *     <bk-icon-tile slot="start" icon="public" tone="success"></bk-icon-tile>Anyone with the link
 *   </bk-radio>
 * </bk-radio-group>
 * ```
 *
 * @slot - Label.
 * @slot start - Leading content, for example an icon, an icon tile or a colour swatch.
 * @slot end - Trailing content, for example a price or a chip.
 * @csspart base - The row (the card box with `variant="card"`).
 * @csspart control - The radio circle.
 * @csspart label - The label.
 * @csspart description - The second line.
 * @cssprop --bk-radio-size - Circle size at every size (default the checkbox size of the group's `size`: --bk-checkbox-size, else --bk-checkbox-size-{sm|md|lg}).
 * @cssprop --bk-radio-dot-size - Size of the dot in a checked circle (default 40 % of the circle).
 * @cssprop --bk-radio-bg - Circle background when unchecked (default --bk-surface).
 * @cssprop --bk-radio-border - Circle border when unchecked (default --bk-line-strong).
 * @cssprop --bk-radio-border-hover - Circle border on hover when unchecked (default --bk-line-hover).
 * @cssprop --bk-radio-pressed-bg - Circle background while pressed when unchecked (default --bk-pressed).
 * @cssprop --bk-radio-checked-bg - Circle background when checked (default --bk-accent-solid).
 * @cssprop --bk-radio-checked-hover-bg - Circle background on hover when checked (default --bk-accent-hover).
 * @cssprop --bk-radio-checked-pressed-bg - Circle background while pressed when checked (default --bk-accent-active).
 * @cssprop --bk-radio-checked-fg - Dot colour (default --bk-on-accent).
 * @cssprop --bk-radio-gap - Space between circle, icon and text (default --bk-space-inline).
 * @cssprop --bk-radio-fg - Label colour (default --bk-text).
 * @cssprop --bk-radio-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-radio-card-bg - Card background (default --bk-surface).
 * @cssprop --bk-radio-card-border - Card border colour (default --bk-line).
 * @cssprop --bk-radio-card-radius - Card corner radius (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-radio-card-padding-{sm|md|lg} - Card padding per size (default --bk-space-2 / --bk-space-3 / --bk-space-4).
 * @cssprop --bk-radio-card-gap - Space between the parts of a card (default --bk-space-3).
 * @cssprop --bk-radio-card-hover - Card background on hover (default --bk-hover).
 * @cssprop --bk-radio-card-pressed - Card background while pressed (default --bk-pressed).
 * @cssprop --bk-radio-card-label-weight - Card label weight (default --bk-weight-medium).
 * @cssprop --bk-radio-card-selected-bg - Card background when checked (default --bk-accent-soft).
 * @cssprop --bk-radio-card-selected-border - Card border colour when checked (default --bk-accent-solid).
 *
 * @tag bk-radio
 * @a11y The host is a `radio` and uses its content as its name. `description` is its accessible description. The `<bk-radio-group>` handles the keyboard and the tab order.
 */
export declare class BkRadio extends LitElement {
    static properties: {
        value: {
            reflect: boolean;
            useDefault: boolean;
        };
        description: {};
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        checked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
        };
    };
    /** The value that the group uses when the user chooses this radio. */
    value: string;
    /** Second line under the label. */
    description: string;
    /** The user cannot select it. The arrow keys skip it. */
    disabled: boolean;
    /** Set by `<bk-radio-group>` on the chosen radio. Set it in markup to choose the initial value. */
    checked: boolean;
    /** `card` shows the radio as a choice card; unset uses the `variant` of the group. */
    variant: "default" | "card" | undefined;
    private readonly internals;
    private slots;
    constructor();
    /** The group calls this method and passes the look and the state down. */
    setGroupState(o: {
        card: boolean;
        invalid: boolean;
        groupDisabled: boolean;
        size: string;
        readonly?: boolean;
    }): void;
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-radio": BkRadio;
    }
}
//# sourceMappingURL=bk-radio.d.ts.map