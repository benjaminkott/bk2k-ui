import { nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
/**
 * Keycaps for a keyboard shortcut, The names of the keys follow the platform of the user:
 *
 * ```html
 * <bk-kbd keys="Mod+Shift+P"></bk-kbd>   ⌘ ⇧ P on a Mac, Ctrl Shift P elsewhere (Strg Umschalt P in German)
 * <bk-kbd shortcut="search"></bk-kbd>    the keys of a shortcut registered with registerShortcuts()
 * <bk-kbd>Esc</bk-kbd>                   one keycap with literal text
 * ```
 *
 * A `shortcut` that is not registered (or not registered any more) shows nothing, and the element uses no space.
 * So a hint disappears when the app or an element turns its shortcut off.
 *
 * See `src/shortcuts.ts` for the key syntax. The component hides the symbols from screen readers. The screen
 * readers read the keys as words instead ("Command Shift P").
 *
 * @slot - Literal key text, used when neither `keys` nor `shortcut` is set.
 * @csspart key - Each keycap (`<kbd>`).
 * @cssprop --bk-kbd-bg - Keycap background (default --bk-surface-2).
 * @cssprop --bk-kbd-fg - Keycap text colour (default --bk-text-muted).
 * @cssprop --bk-kbd-border - Keycap border colour (default --bk-line-mid).
 * @cssprop --bk-kbd-radius - Keycap corner radius (default --bk-radius-xs).
 * @cssprop --bk-kbd-font - Keycap font (default --bk-font).
 * @cssprop --bk-kbd-font-size - Text size (default --bk-text-xs; --bk-text-2xs at size sm, --bk-text-sm at size lg).
 * @cssprop --bk-kbd-font-weight - Text weight (default --bk-weight-medium).
 * @cssprop --bk-kbd-height - Keycap height (default 1.75em: it follows the text size of the `size` and fits inside a control of the same size).
 * @cssprop --bk-kbd-padding - Inline padding (default --bk-space-1).
 * @cssprop --bk-kbd-gap - Space between keycaps (default --bk-space-0).
 *
 * @tag bk-kbd
 */
export declare class BkKbd extends BkElement {
    static properties: {
        keys: {};
        shortcut: {};
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
    };
    /** Key combination, for example `Mod+K`, `Shift+Enter`. */
    keys: string | undefined;
    /** Id of a registered shortcut. The element shows its keys. It has priority over `keys`. An id that is not registered shows nothing. */
    shortcut: string | undefined;
    /** `sm` for menus and tight rows, `md` (default), `lg` next to large controls. */
    size: "sm" | "md" | "lg";
    private i18n;
    /** The state `empty`: a shortcut that is not registered. */
    private internals;
    private unsubscribe?;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    static styles: import("lit").CSSResult[];
    /** The keys to show: those of the registered shortcut, else `keys`. */
    private get source();
    protected willUpdate(changed: PropertyValues): void;
    render(): typeof nothing | import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-kbd": BkKbd;
    }
}
//# sourceMappingURL=bk-kbd.d.ts.map