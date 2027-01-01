import { BkElement } from "../internal/element.js";
import { type Shortcut } from "../shortcuts.js";
import "./bk-kbd.js";
/**
 * An overview of every registered keyboard shortcut (see `registerShortcuts` in
 * `src/shortcuts.ts`). It groups the shortcuts by `group` and shows the keys of each as `<bk-kbd>`.
 * It follows the registry live.
 *
 * It renders inline (a settings page, a card). For the usual "Show keyboard shortcuts" command,
 * put it in a `<bk-dialog>`:
 *
 * ```html
 * <bk-dialog id="keys" heading="Keyboard shortcuts"><bk-kbd-shortcuts></bk-kbd-shortcuts></bk-dialog>
 * registerShortcuts([{ id: "help", keys: "Mod+/", label: "Show keyboard shortcuts", global: true }]);
 * onShortcut("help", () => document.querySelector("#keys").show());
 * ```
 *
 * The list leaves out shortcuts marked `hidden`. To list your own array instead, set `shortcuts`.
 *
 * @csspart group - One group (a `<section>`).
 * @csspart group-heading - A group heading.
 * @csspart row - One shortcut row.
 * @cssprop --bk-kbd-shortcuts-gap - Space between groups (default --bk-space-5).
 * @cssprop --bk-kbd-shortcuts-row-padding - Block padding of a row (default --bk-space-2).
 * @cssprop --bk-kbd-shortcuts-divider - Line between rows (default --bk-line).
 * @cssprop --bk-kbd-shortcuts-heading-color - Group heading colour (default --bk-text-muted).
 * @cssprop --bk-kbd-shortcuts-heading-size - Group heading size (default --bk-text-xs).
 * @cssprop --bk-kbd-shortcuts-fg - Row text colour (default --bk-text).
 * @cssprop --bk-kbd-shortcuts-font-size - Row text size (default --bk-text-md).
 *
 * @tag bk-kbd-shortcuts
 */
export declare class BkKbdShortcuts extends BkElement {
    static properties: {
        shortcuts: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
    };
    /** Shortcuts to list instead of the registry. */
    shortcuts: Shortcut[] | undefined;
    private unsubscribe?;
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-kbd-shortcuts": BkKbdShortcuts;
    }
}
//# sourceMappingURL=bk-kbd-shortcuts.d.ts.map