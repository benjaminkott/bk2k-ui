import { LitElement, type PropertyValues } from "lit";
/**
 * Styles of one option in a row of choices (`<bk-tabs-item>`, `<bk-segmented-item>`). The box has the class
 * `item`; the subclass maps its public tokens to these private variables on `:host`:
 *   --_ci-height, --_ci-min-width, --_ci-padding, --_ci-gap, --_ci-justify, --_ci-radius,
 *   --_ci-font-size, --_ci-font-weight, --_ci-icon-size, --_ci-icon-color,
 *   --_ci-fg, --_ci-hover-fg, --_ci-hover-bg, --_ci-pressed-bg, --_ci-selected-fg, --_ci-selected-bg,
 *   --_ci-count-bg, --_ci-count-fg, --_ci-count-selected-bg, --_ci-count-selected-fg.
 * The items fill a scrolling bar or a track: the focus ring goes inside the item.
 */
export declare const choiceItemStyles: import("lit").CSSResult[];
/**
 * Base of one option in a row of choices: `<bk-tabs-item>` (role tab, state `selected`) and
 * `<bk-segmented-item>` (role radio, state `checked`). The parent sets the role, the ARIA state, the
 * roving `tabindex` and the state property. The subclass declares the state property and returns
 * it from `current`.
 *
 * With `href` the item renders a real link; the current link gets `aria-current="page"`.
 */
export declare abstract class ChoiceItem extends LitElement {
    static properties: {
        value: {
            reflect: boolean;
        };
        icon: {};
        count: {};
        label: {};
        href: {
            reflect: boolean;
        };
        target: {};
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Value that selects this option in its group. */
    value: string;
    /** Leading icon name. */
    icon: string | undefined;
    /** Small count badge after the label, for example unread or matching items. */
    count: string | number | undefined;
    /** Accessible name and tooltip; needed when the option shows only an icon. */
    label: string | undefined;
    /** Renders a link instead of a choice (link mode, router-driven). */
    href: string | undefined;
    /** Link target in link mode (`_blank` adds `rel="noopener noreferrer"`). */
    target: string | undefined;
    /** Not selectable and skipped by the arrow keys. */
    disabled: boolean;
    /** True when the parent marked this option as the chosen one. */
    protected abstract get current(): boolean;
    private ownLabel;
    constructor();
    protected willUpdate(changed: PropertyValues): void;
    /** Focuses the option (its link in link mode). */
    focus(options?: FocusOptions): void;
    /** Tooltip: the `label`. */
    protected get tip(): string | undefined;
    render(): import("lit-html").TemplateResult<1>;
}
//# sourceMappingURL=choice-item.d.ts.map