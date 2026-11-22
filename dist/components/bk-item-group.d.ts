import { LitElement, type PropertyValues } from "lit";
/**
 * A list of `<bk-item>`s: list semantics (`list` / `listitem`), row density and, with `divided`,
 * hairlines between the rows. No surface of its own; put it in a `<bk-card>` or `<bk-surface>`.
 *
 * ```html
 * <bk-item-group label="Notifications" divided>
 *   <bk-item icon="mail" description="Weekly">Email digest</bk-item>
 *   <bk-item icon="notifications" description="Mentions only">Push</bk-item>
 * </bk-item-group>
 * ```
 *
 * `heading` shows a small heading above the rows, in the look of every group heading (the
 * global --bk-group-label-* knobs), and names the list. Use it where one panel lists several
 * groups (servers by where they are configured, settings by topic).
 *
 * ```html
 * <bk-item-group heading="This project" density="compact">…</bk-item-group>
 * ```
 *
 * @slot - The `<bk-item>`s.
 * @csspart heading - The heading above the rows.
 * @csspart list - The list that holds the rows.
 * @cssprop --bk-item-group-divider - Hairline between rows with `divided` (default --bk-line).
 * @cssprop --bk-group-label-* - Global group heading knobs (transform, tracking, weight, size, colour), see `tokens.ts`.
 *
 * @tag bk-item-group
 */
export declare class BkItemGroup extends LitElement {
    static properties: {
        density: {
            reflect: boolean;
        };
        divided: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
        heading: {};
        level: {
            type: NumberConstructor;
        };
    };
    /** Block padding of the rows: `compact`, `default`, `comfortable` (--bk-row-pad-*). */
    density: "compact" | "default" | "comfortable";
    /** Hairlines between the rows. */
    divided: boolean;
    /** Accessible name of the list (default: `heading`). */
    label: string | undefined;
    /** Visible heading above the rows; it also names the list. */
    heading: string | undefined;
    /** Heading level of `heading` (default 4: a group inside a card or a section). */
    level: 1 | 2 | 3 | 4 | 5 | 6;
    private internals;
    constructor();
    static styles: import("lit").CSSResult[];
    protected willUpdate(changed: PropertyValues): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-item-group": BkItemGroup;
    }
}
//# sourceMappingURL=bk-item-group.d.ts.map