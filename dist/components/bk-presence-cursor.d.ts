import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * The pointer of another person in a shared page: an arrow with a name chip. The colour comes from the name, as on a
 * `<bk-avatar>`. The same name always has the same colour. The app places and moves the element: it sets `position`,
 * `inset-inline-start` and `inset-block-start`, or a `translate`, on it. The element has no sync logic.
 *
 * ```html
 * <bk-presence-cursor name="Alex Rivera"></bk-presence-cursor>
 * ```
 *
 * It is decorative: it is hidden from assistive technology and ignores the pointer. Also show who is there with text or a
 * `<bk-avatar-group>`.
 *
 * @csspart arrow - The arrow.
 * @csspart name - The chip with the name.
 * @cssprop --bk-presence-cursor-bg - Background of the chip and colour of the arrow (default derived from the name's hue).
 * @cssprop --bk-presence-cursor-fg - Text colour of the chip (default derived from the name's hue).
 * @cssprop --bk-presence-cursor-size - Size of the arrow (default --bk-icon-md).
 * @cssprop --bk-presence-cursor-radius - Corner radius of the chip (default --bk-radius-sm).
 * @cssprop --bk-presence-cursor-padding - Padding of the chip (default --bk-space-0 --bk-space-1-5).
 *
 * @tag bk-presence-cursor
 */
export declare class BkPresenceCursor extends BkElement {
    static properties: {
        name: {};
    };
    /** The person's name. The chip shows it, and the colour comes from it. */
    name: string;
    private readonly internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-presence-cursor": BkPresenceCursor;
    }
}
//# sourceMappingURL=bk-presence-cursor.d.ts.map