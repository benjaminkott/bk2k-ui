import { BkElement } from "../internal/element.js";
/**
 * A small heading above a group of `<bk-menu-item>`s in a `<bk-menu-list>` or `<bk-menu>`. It is not
 * focusable. Screen readers read it as plain text in the menu.
 *
 * It looks like every group heading (`groupLabel`). The global --bk-group-label-* knobs style it.
 *
 * A group can show a picture before its name (`start`, for example a project icon) and a quiet note at
 * the end (`end`, for example where it runs). The picture uses the column of the icons of the items, so the
 * name starts where their labels start. A filtering `<bk-menu>` searches the name only.
 * In the panel of a `<bk-menu>`, a heading stays in view while its items scroll under it.
 *
 * ```html
 * <bk-menu-label><bk-icon slot="start" name="folder"></bk-icon>my-project<span slot="end">Local</span></bk-menu-label>
 * ```
 *
 * @slot - Heading text.
 * @slot start - Picture before the name, in the icon column of the items.
 * @slot end - Quiet note at the end of the row.
 * @cssprop --bk-menu-label-color - Text colour (default --bk-group-label-color, else --bk-text-muted).
 * @cssprop --bk-menu-label-size - Text size (default --bk-group-label-size, else --bk-text-xs).
 * @cssprop --bk-menu-label-weight - Font weight (default --bk-group-label-weight, else --bk-label-weight, else --bk-weight-medium).
 * @cssprop --bk-menu-label-padding - Padding (default --bk-space-2 --bk-row-pad-inline --bk-space-1).
 * @cssprop --bk-menu-label-gap - Space between picture, name and note (default --bk-menu-item-gap, else --bk-row-gap).
 * @cssprop --bk-menu-label-start-size - Width of the column of the picture (default --bk-icon-sm, the icon size of the items).
 * @cssprop --bk-menu-label-note-color - Colour of the note (default --bk-text-muted).
 * @cssprop --bk-menu-label-note-size - Text size of the note (default --bk-text-xs).
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour). See `tokens.ts`.
 *
 * @tag bk-menu-label
 */
export declare class BkMenuLabel extends BkElement {
    constructor();
    /** The heading text, without the content of the named slots (what a filtering menu searches). */
    get text(): string;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-menu-label": BkMenuLabel;
    }
}
//# sourceMappingURL=bk-menu-label.d.ts.map