import { LitElement, type PropertyValues } from "lit";
import { LinkController } from "./link.js";
import "../icons/set/label.js";
import "../icons/set/link.js";
/**
 * Styles of one option in a row of choices (`<bk-tabs-item>`, `<bk-segmented-item>`). The box has the class
 * `item`; the subclass maps its public tokens to these private variables on `:host`:
 *   --_bk-ci-height, --_bk-ci-min-width, --_bk-ci-padding, --_bk-ci-gap, --_bk-ci-justify, --_bk-ci-radius,
 *   --_bk-ci-font-size, --_bk-ci-font-weight, --_bk-ci-icon-size, --_bk-ci-icon-color,
 *   --_bk-ci-fg, --_bk-ci-hover-fg, --_bk-ci-hover-bg, --_bk-ci-pressed-bg, --_bk-ci-selected-fg, --_bk-ci-selected-bg,
 *   --_bk-ci-count-bg, --_bk-ci-count-fg, --_bk-ci-count-selected-bg, --_bk-ci-count-selected-fg.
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
            useDefault: boolean;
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
    /** The parent fires `navigate` on the item after its own choice (`navigateClick`). */
    protected links: LinkController;
    constructor();
    protected willUpdate(changed: PropertyValues): void;
    /** Focuses the option (its link in link mode). */
    focus(options?: FocusOptions): void;
    /** Tooltip: the `label`. */
    protected get tip(): string | undefined;
    /** A subclass adds a mark between the label and the count here. */
    protected renderMark(): unknown;
    render(): import("lit-html").TemplateResult<1>;
}
//# sourceMappingURL=choice-item.d.ts.map