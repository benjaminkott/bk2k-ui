import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/image.js";
import "../icons/set/label.js";
/**
 * The picture of one key of a programmable keypad: a dark square with an icon or a picture, a light behind it and, if the
 * app wants it, its name. `bk-keypad` draws its keys with it. Use it alone for one key, for example beside the name of
 * the key in its editor.
 *
 * ```html
 * <bk-keypad-key icon="mic-off" label="Muted" hue="8"></bk-keypad-key>
 * <bk-keypad-key icon="bolt" label="Start the day" show-label hue="1"></bk-keypad-key>
 * ```
 *
 * Everything in the key is a share of its width, so it looks the same in each size. The corners follow
 * `--bk-radius-scale`: an app with square corners has square keys. The key is dark in both themes, as the display of a device.
 *
 * The key is a picture, not a control. For a button on the screen use `bk-button`.
 *
 * @tag bk-keypad-key
 * @csspart icon - The icon.
 * @csspart image - The picture.
 * @csspart label - The visible name.
 * @cssprop --bk-keypad-key-size - Width and height of a key alone (default --bk-control-lg). In a `bk-keypad` the key fills its place.
 * @cssprop --bk-keypad-key-radius - Corner radius (default 16 % of the width times --bk-radius-scale).
 * @cssprop --bk-keypad-key-bg - Background without a light (default --bk-layer-overlay-bg).
 * @cssprop --bk-keypad-key-fg - Colour of the icon and of the name (default --bk-text, on a light the colour that has contrast on it).
 * @cssprop --bk-keypad-key-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-keypad-key-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-keypad-key-selected-border - Border and ring of a `selected` key (default --bk-text).
 * @cssprop --bk-keypad-key-off-fg - Colour of the icon and of the name of a key that is `off` (default --bk-text-faint).
 * @a11y With a `label`, the key has the role `img` and this name, also when it does not show the name. Without a `label` it only decorates: the text beside it names it.
 */
export declare class BkKeypadKey extends BkElement {
    static properties: {
        icon: {};
        label: {};
        showLabel: {
            type: BooleanConstructor;
            reflect: boolean;
            attribute: string;
        };
        image: {};
        hue: {
            reflect: boolean;
        };
        selected: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        off: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Icon name. The icon says what the key does. */
    icon: string | undefined;
    /** What to call the key: the accessible name, and with `show-label` the text on the key. */
    label: string | undefined;
    /** Shows the name under the icon. The icon is then a little smaller. */
    showLabel: boolean;
    /** URL of a picture. It fills the key and replaces the icon and the light. */
    image: string | undefined;
    /** The light that fills the key: a category colour `1` to `8`, from `--bk-hue-N-*`. Without it the key is dark. */
    hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
    /** Marks the chosen key. */
    selected: boolean;
    /** The display has no power: the key has no light, and its content is faint. */
    off: boolean;
    /** The scope of the dark colours, and the role and the name of the picture. */
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues<this>): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-keypad-key": BkKeypadKey;
    }
}
//# sourceMappingURL=bk-keypad-key.d.ts.map