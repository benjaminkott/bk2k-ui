import { type PropertyValues } from "lit";
import { FormControl } from "../internal/form-control.js";
import { BkRadio } from "./bk-radio.js";
import "#bk/i18n/parts/en/components/bk-radio-group.js";
import "#bk/i18n/parts/de/components/bk-radio-group.js";
import "#bk/i18n/parts/load/components/bk-radio-group.js";
/**
 * A group of radio buttons: the user chooses exactly one of a few visible options.
 *
 * ```html
 * <bk-radio-group name="plan" label="Plan" value="team">
 *   <bk-radio value="solo" description="One person, all features.">Solo</bk-radio>
 *   <bk-radio value="team" description="Up to 20 people.">Team</bk-radio>
 *   <bk-radio value="org" disabled>Organization</bk-radio>
 * </bk-radio-group>
 * ```
 *
 * The element behaves like a group of native radio buttons (the WAI-ARIA radio group pattern). The
 * host is the role="radiogroup" and each `<bk-radio>` is a role="radio". Tab moves the focus to the
 * checked radio (or the first enabled one). The arrow keys move and select (wrapping, skipping
 * disabled radios). Space selects. The group is form-associated: `name`, `value`, `required`,
 * reset, disabled fieldsets, `<label for>` and state restore work as on a native control. It fires
 * native-style `input` and `change`.
 *
 * Name it with `label` (visible), an outer `<label for>`, or `aria-label`. The initial value comes
 * from `value`, else from a `<bk-radio checked>`.
 * A radio with `value=""` is the choice for the empty value (for example "Default"); it is selected
 * when the group value is empty, satisfies `required` and submits an empty string.
 *
 * `readonly` shows the choice at full strength but accepts no new choice (an answer that the user
 * already gave). The arrow keys still move the focus so that the user can read the options.
 *
 * `variant="card"` shows every radio as a choice card (bordered box, optional icon in the radio's
 * `start` slot, description). Use it for a few important options such as access levels, plans or
 * colour swatches. A single `<bk-radio variant="card">` can also be a card on its own. With
 * `orientation="horizontal"` the cards share the row in columns of the same width and wrap in these columns.
 * Many short cards make a grid of choices, for example the free time slots of a day (taken slots are `disabled`).
 *
 * A picture in the `media` slot of the radios makes a choice of pictures. With `orientation="horizontal"` these cards are a grid: columns
 * of the same width, also when a row is not full. In this grid ↑ and ↓ move by a row.
 *
 * ```html
 * <bk-radio-group label="Room" variant="card" orientation="horizontal">
 *   <bk-radio value="sea"><img slot="media" src="sea.webp" alt="">Sea view</bk-radio>
 *   <bk-radio value="loft" aria-label="Loft"><img slot="media" src="loft.webp" alt=""></bk-radio>
 * </bk-radio-group>
 * ```
 *
 * `hide-control` removes the circle from the cards, where it covers a part of a picture. The frame then shows the choice by
 * its width. For small dense tiles, set a small `--bk-radio-group-card-min-width` and small gaps. The picture fills the
 * card without a padding. A drawing that needs air around it has its own padding.
 *
 * ```html
 * <bk-radio-group class="tiles" aria-label="Pattern" variant="card" orientation="horizontal" hide-control>
 *   <bk-radio value="sand" aria-label="Sand"><img slot="media" src="sand.webp" alt=""></bk-radio>…
 * </bk-radio-group>
 * ```
 *
 * ```css
 * .tiles { --bk-radio-media-ratio: 1; --bk-radio-group-card-min-width: var(--bk-space-16);
 *   --bk-radio-group-gap: var(--bk-space-2); --bk-radio-group-gap-inline: var(--bk-space-2); }
 * ```
 *
 * **A guide that moves on after the choice.** Set `activation="manual"`: the arrow keys then move the focus only, and Enter,
 * Space or a click checks the radio. `change` does not fire for the radio that is already checked. Listen to `click` on the
 * group instead. As on a native radio, a press of the pointer and Space fire it, and here Enter too, also on the checked
 * radio. The arrow keys do not fire it. `value` is then already the new one. The label and a disabled radio also get clicks:
 *
 * ```js
 * group.addEventListener("click", (event) => {
 *   if (event.target.closest("bk-radio:not([disabled])")) goOn(group.value);
 * });
 * ```
 *
 * @slot - `<bk-radio>` elements.
 * @csspart field - Wrapper of label, group and hint.
 * @csspart label - The visible label.
 * @csspart group - The box that lays out the radios.
 * @csspart hint - The hint text.
 * @csspart error - The validation message.
 * @cssprop --bk-radio-group-gap - Space between radios stacked vertically (default --bk-space-1; cards: --bk-space-2; a grid of pictures: --bk-space-3).
 * @cssprop --bk-radio-group-gap-inline - Space between radios side by side (default --bk-space-4; cards: --bk-space-2; a grid of pictures: --bk-space-3).
 * @cssprop --bk-radio-group-card-min-width - The smallest width of a column of cards side by side (default 7rem; cards with pictures: --bk-width-xs). The cards fill the row in columns of the same width and wrap in these columns.
 * @cssprop --bk-radio-* - Look of each radio, see `<bk-radio>`.
 * @cssprop --bk-field-* - Shared label/hint tokens, see `<bk-input-text>`.
 * @fires {Event} input - When the user chooses another radio.
 * @fires {Event} change - When the user chooses another radio.
 *
 * @slot label-end - Content after the label in its row, for example a `<bk-popover-help>`.
 * @slot hint - Rich hint below the control, for example with inline `<code>`. Replaces the `hint` text. The control uses it as its description.
 * @tag bk-radio-group
 * @keyboard Tab - Move the focus into the group, to the checked radio (or the first one), and out of it.
 * @keyboard ←, →, ↑, ↓ - Move to the previous or next radio and check it (wrapping, skipping disabled ones). ← and → follow the writing direction.
 * @keyboard ↑, ↓ - In a grid of cards with pictures: move to the radio above or below and check it.
 * @keyboard ←, →, ↑, ↓ - With `activation="manual"`: move the focus only. The choice stays.
 * @keyboard Space - Check the focused radio. It fires `click`, also on the checked radio.
 * @keyboard Enter - With `activation="manual"`: the same as Space.
 * @a11y WAI-ARIA APG radio group: the host is a `radiogroup`, each `<bk-radio>` a `radio`. Name it with `label`, an outer `<label for>` or `aria-label`. In a `readonly` group the arrow keys move the focus and the choice stays. With `activation="manual"` a screen reader says the name of the focused radio and "not checked" while the arrow keys move, and "checked" after Enter or Space. When the focus leaves the group, Tab enters it again at the checked radio. With `hide-control` the role and the state stay, also where the frame is the only visible mark.
 */
export declare class BkRadioGroup extends FormControl {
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
        optional: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        value: {};
        label: {};
        hint: {};
        error: {};
        orientation: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        readonly: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        activation: {
            reflect: boolean;
            useDefault: boolean;
        };
        hideControl: {
            type: BooleanConstructor;
            attribute: string;
            reflect: boolean;
        };
    };
    /** Value of the checked radio; empty when none is checked. */
    value: string;
    /** Visible label above the radios. */
    label: string;
    /** Help text below the radios. */
    hint: string;
    /** Marks the field as one that may stay empty: "(optional)" after the label. A `required` field does not show it. */
    optional: boolean;
    /** Error text below the radios; also marks the group invalid. */
    error: string;
    /** `vertical` (default) stacks the radios; `horizontal` places them in a row that wraps. */
    orientation: "vertical" | "horizontal";
    /** `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** `default` or `card` (every radio is a choice card). */
    variant: "default" | "card";
    /** Shows the choice at full strength but accepts no new choice: the answer is already given (`aria-readonly`). */
    readonly: boolean;
    /** `automatic` (default): the arrow keys check the radio. `manual`: the arrow keys move the focus only, and Enter, Space or a click checks. */
    activation: "automatic" | "manual";
    /** With `variant="card"`: the cards have no radio circle. The width of the frame shows the choice. */
    hideControl: boolean;
    /** Initial value, restored on form reset. Defaults to the `value` attribute or a checked radio. */
    defaultValue: string;
    private radios;
    /** A radio has a picture (the state `media`). */
    private pictures;
    private observer;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    protected get control(): HTMLElement | null;
    protected formValue(): string | null;
    protected resetValue(): void;
    protected restoreValue(state: string): void;
    protected computeValidity(): {
        flags: ValidityStateFlags;
        message: string;
    };
    /** The checked radio, if any. */
    get selected(): BkRadio | undefined;
    /** Focuses the checked radio, or the first enabled one. */
    focus(options?: FocusOptions): void;
    protected willUpdate(changed: PropertyValues): void;
    protected updated(changed: PropertyValues): void;
    /** The arrow keys move the focus without a choice. */
    private get focusOnly();
    private onFocusout;
    private radioFrom;
    private pick;
    private onClick;
    private onKeydown;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-radio-group": BkRadioGroup;
    }
}
//# sourceMappingURL=bk-radio-group.d.ts.map