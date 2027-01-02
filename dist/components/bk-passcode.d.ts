import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "#bk/i18n/parts/en/components/bk-passcode.js";
import "#bk/i18n/parts/de/components/bk-passcode.js";
/**
 * A short code to read: a pairing code that the user compares with the code on the display of a device, a code
 * to type on another device, a support PIN. The characters are large, in a monospace font, and in groups.
 * For a code that the user types, use `<bk-input-code>`.
 *
 * ```html
 * <bk-passcode value="123456" label="Pairing code"></bk-passcode>
 * <bk-passcode value="WDJBMJHT" group="4" variant="boxes" size="lg" copyable></bk-passcode>
 * ```
 *
 * - `value` is the code without separators. The element removes white space from it.
 * - `group` is the number of characters in each group (default 3, `0` shows no groups). A gap separates the groups.
 *   The gap is not a character: a selection and a copy contain the code only.
 * - `variant="plain"` (default) shows the characters as text. `variant="boxes"` shows one box for each character,
 *   as `<bk-input-code>` does.
 * - `size="sm|md|lg"` sets the text size (default `md`). Use `lg` on a touch screen that the user reads from a distance.
 * - `copyable` adds a `<bk-button-copy>` that copies the code without the gaps.
 * - The code reads from left to right, also in a right to left page.
 *
 * i18n keys: `copyItem` (name of the copy button with a `label`: "Copy Pairing code").
 *
 * @csspart code - The characters, in their groups.
 * @csspart group - One group of characters.
 * @csspart char - One character (the box with `variant="boxes"`).
 * @csspart copy - The copy button.
 * @cssprop --bk-passcode-font-family - Font of the characters (default --bk-font-mono).
 * @cssprop --bk-passcode-font-size - Size of the characters (default from `size`: --bk-type-h3, --bk-type-h2, --bk-type-h1; `boxes`: --bk-type-lead, --bk-type-h3, --bk-type-h2).
 * @cssprop --bk-passcode-font-weight - Weight of the characters (default --bk-weight-semibold).
 * @cssprop --bk-passcode-fg - Colour of the characters (default --bk-text).
 * @cssprop --bk-passcode-char-gap - Space between two characters of a group (default --bk-space-0; `boxes`: --bk-space-1).
 * @cssprop --bk-passcode-group-gap - Space between two groups (default --bk-space-3).
 * @cssprop --bk-passcode-gap - Space between the code and the copy button (default --bk-space-2).
 * @cssprop --bk-passcode-box-size - Width and height of a box with `variant="boxes"` (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-passcode-box-bg - Background of a box (default --bk-layer-sunken-bg).
 * @cssprop --bk-passcode-box-border - Border colour of a box (default --bk-line).
 * @cssprop --bk-passcode-box-radius - Corners of a box (default --bk-radius-control, else --bk-radius-md).
 *
 * @tag bk-passcode
 * @a11y Screen readers read the code character by character ("1 2 3 4 5 6"), not as a number. With `label` the element is a `group` with that name. The copy button has a name and announces "Copied".
 */
export declare class BkPasscode extends BkElement {
    static properties: {
        value: {};
        group: {
            type: NumberConstructor;
        };
        label: {};
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        copyable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** The code, without separators. */
    value: string;
    /** Number of characters in each group (default 3). `0` shows the code without groups. */
    group: number;
    /** Name of the code ("Pairing code"). The element is then a group with this name, and the copy button says what it copies. */
    label: string;
    /** `plain`: the characters as text (default). `boxes`: one box for each character. */
    variant: "plain" | "boxes";
    /** Text size: `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Shows a button that copies the code without the gaps. */
    copyable: boolean;
    private i18n;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    /** The code without white space. */
    private get code();
    private get groups();
    protected willUpdate(changed: PropertyValues): void;
    /** `updateComplete` includes the load of the copy button while `copyable` is set. */
    protected settling(): Promise<void>;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-passcode": BkPasscode;
    }
}
//# sourceMappingURL=bk-passcode.d.ts.map