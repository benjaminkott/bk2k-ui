import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "../icons/set/info.js";
import "../icons/set/label.js";
import "../icons/set/warning.js";
export type IconTileTone = "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
/**
 * An icon on a small filled square: the visual at the start of a page header, a card header, a
 * stat or a list row.
 *
 * ```html
 * <bk-icon-tile icon="inventory" tone="accent"></bk-icon-tile>
 * <bk-icon-tile icon="warning" tone="warning" variant="solid" size="lg"></bk-icon-tile>
 * <bk-icon-tile icon="label" tone="accent" variant="outline"></bk-icon-tile>
 * ```
 *
 * `variant="outline"` draws a hairline (`--bk-line`) around a transparent tile. The icon keeps the colour of the tone.
 * Use it on a tinted band or beside a feature text, where a filled tile is too heavy.
 *
 * With `label` the tile is an image with that accessible name. Without it the tile is decorative.
 *
 * @slot - Custom content instead of `icon` (a letter, an svg).
 * @cssprop --bk-icon-tile-size - Width and height (default from `size`: --bk-control-sm|md|lg).
 * @cssprop --bk-icon-tile-icon-size - Icon size (default from `size`: --bk-icon-sm|md|lg).
 * @cssprop --bk-icon-tile-radius - Corner radius (default --bk-radius-md).
 * @cssprop --bk-icon-tile-bg - Background, overriding `tone` and `variant`.
 * @cssprop --bk-icon-tile-fg - Icon colour, overriding `tone` and `variant`.
 * @cssprop --bk-icon-tile-border - Border colour (default transparent; `outline`: --bk-line). The border is inside the size.
 *
 * @tag bk-icon-tile
 */
export declare class BkIconTile extends BkElement {
    static properties: {
        icon: {};
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        hue: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        label: {};
    };
    /** Icon name. */
    icon: string | undefined;
    /** `neutral` (default: a tile has no colour of its own), `accent`, `info`, `success`, `warning`, `danger`, `attention`. */
    tone: IconTileTone;
    /** Category colour `1` to `8` (identity), from `--bk-hue-N-*`. It has priority over `tone`. */
    hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
    /** `soft` (default): tinted background. `solid`: filled. `outline`: a hairline, no fill. */
    variant: "soft" | "solid" | "outline";
    /** `sm`, `md` (default), `lg`. */
    size: "sm" | "md" | "lg";
    /** Accessible name. Without it the tile is decorative. */
    label: string | undefined;
    private readonly internals;
    private readonly slots;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-icon-tile": BkIconTile;
    }
}
//# sourceMappingURL=bk-icon-tile.d.ts.map