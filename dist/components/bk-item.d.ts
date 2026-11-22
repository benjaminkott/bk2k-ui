import { LitElement } from "lit";
import "./bk-icon.js";
/**
 * A row of content: a leading visual, a title with an optional description, and trailing meta or
 * actions. The building block for settings rows, lists of people, files, payment methods or
 * integrations. Content without a surface: put items in a `<bk-item-group>` for list semantics,
 * dividers and density, and in a `<bk-card>`/`<bk-surface>` for a frame.
 *
 * ```html
 * <bk-item icon="lock" description="Two-factor authentication is on">
 *   Security
 *   <bk-button slot="end" size="sm">Manage</bk-button>
 * </bk-item>
 * ```
 *
 * With `href` the title becomes a link whose hit area covers the whole row (hover and focus ring on
 * the row); controls in `end` stay clickable on their own. Only a linked row has inline padding: a row
 * without `href` has no hover background, so its text lines up with the text around it.
 *
 * @slot - The title.
 * @slot start - Leading visual: `<bk-avatar>`, `<bk-logo>`, `<bk-icon>`, an image (instead of `icon`).
 * @slot description - Rich secondary line instead of the `description` attribute.
 * @slot end - Trailing content: meta text, a `<bk-chip>`, buttons, a switch.
 * @csspart base - The row.
 * @csspart start - The leading visual wrapper.
 * @csspart title - The title (the `<a>` with `href`).
 * @csspart description - The secondary line.
 * @csspart end - The trailing wrapper.
 * @cssprop --bk-item-pad-block - Block padding (default from the group's `density`: --bk-row-pad-*).
 * @cssprop --bk-item-pad-inline - Inline padding (default 0, so the text lines up with the content around it;
 *   --bk-space-3 with `href`, room for the hover background).
 * @cssprop --bk-item-gap - Space between start, text and end (default --bk-space-3).
 * @cssprop --bk-item-text-min - Narrowest the text gets before `end` wraps below it (default --bk-measure-min).
 * @cssprop --bk-item-text-gap - Space between title and description (default --bk-space-0).
 * @cssprop --bk-item-radius - Corner radius of hover and focus (default --bk-radius-md).
 * @cssprop --bk-item-fg - Title colour (default --bk-text).
 * @cssprop --bk-item-font-weight - Title weight (default --bk-weight-medium).
 * @cssprop --bk-item-font-size - Title size (default --bk-type-body).
 * @cssprop --bk-item-description-fg - Description colour (default --bk-text-muted).
 * @cssprop --bk-item-description-font-size - Description size (default --bk-type-small).
 * @cssprop --bk-item-icon-color - Colour of the `icon` (default --bk-text-muted).
 * @cssprop --bk-item-hover-bg - Hover background of a linked row (default --bk-hover).
 * @cssprop --bk-item-pressed-bg - Pressed background of a linked row (default --bk-pressed).
 *
 * @tag bk-item
 */
export declare class BkItem extends LitElement {
    static properties: {
        icon: {};
        description: {};
        href: {};
        truncate: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        align: {
            reflect: boolean;
        };
        target: {};
        rel: {};
        download: {};
    };
    /** Leading icon name (shorthand for a `<bk-icon>` in `start`). */
    icon: string | undefined;
    /** Secondary line under the title. */
    description: string;
    /** Makes the row a link. */
    href: string | undefined;
    /** Title and description stay on one line each. Text that does not fit ends with an ellipsis. */
    truncate: boolean;
    /** `start`: the leading visual and the end sit on the first line, for rows with long text. Unset (default): centred. */
    align: "start" | undefined;
    target: string | undefined;
    rel: string | undefined;
    download: string | undefined;
    private slots;
    private internals;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-item": BkItem;
    }
}
//# sourceMappingURL=bk-item.d.ts.map