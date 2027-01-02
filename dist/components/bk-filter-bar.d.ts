import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import "./bk-button.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
import "#bk/i18n/parts/en/components/bk-filter-bar.js";
import "#bk/i18n/parts/de/components/bk-filter-bar.js";
/**
 * One active filter: `key` identifies it in the events, `label` is the text of its chip ("Status: Open"). `icon` is
 * the name of an icon before the text (a flag: `flag-de`).
 */
export interface FilterBarItem {
    key: string;
    label: string;
    icon?: string;
}
/** Detail of the `remove` event: the key of the filter that the user removed. */
export type FilterBarRemoveDetail = {
    key: string;
};
/**
 * The active filters of a list, a table or a dashboard: one removable chip for each filter and a
 * Clear all button. The user sees what limits the data and removes a filter in one step.
 *
 * ```html
 * <bk-filter-bar .items=${[{ key: "status", label: "Status: Open" }, { key: "owner", label: "Owner: Alex Rivera" }]}
 *   @remove=${(e) => removeFilter(e.detail.key)} @clear=${() => clearFilters()}>
 *   <bk-button slot="start" icon="filter" size="sm">Filters</bk-button>
 * </bk-filter-bar>
 * ```
 *
 * - The app manages the filters. It sets `items`, and it removes a filter in `remove` (or all of them
 *   in `clear`). The element does not change `items` itself.
 * - The chips are a `bk-chip-group`: one Tab stop, arrow keys between the chips. Backspace or
 *   Delete removes the focused chip.
 * - Without items, the chips and Clear all are hidden. The `start` and `end` slots stay visible.
 * - The component announces a change of the number of items after the first render ("2 filters active").
 * - It is content without a surface: a row that wraps, like a `bk-cluster`.
 *
 * `bk-table` shows its filters (`th[data-filter]`) in a filter bar above the rows.
 *
 * i18n keys: `filterBarLabel` (name of the chips; `label` overrides it), `filterBarClear` (`clear-label`
 * overrides it), `filtersActive`.
 *
 * @slot start - Content before the chips, for example the button that adds a filter.
 * @slot end - Content after Clear all, for example a button that saves the view.
 * @csspart base - The row.
 * @csspart chips - The `bk-chip-group` with the chips.
 * @csspart clear - The Clear all button.
 * @cssprop --bk-filter-bar-gap - Space between the slots, the chips and the button (default --bk-space-cluster).
 * @fires {CustomEvent<FilterBarRemoveDetail>} remove - The user removed a chip. `detail` is `{ key }`. The event bubbles, is composed and is cancelable.
 * @fires {Event} clear - The user chose Clear all. The event bubbles and is composed.
 *
 * @tag bk-filter-bar
 * @a11y The filters are a `<bk-chip-group>` with the keyboard of that element. A live region announces the number of active filters after a change.
 */
export declare class BkFilterBar extends BkElement {
    static properties: {
        items: {
            attribute: boolean;
            hasChanged: (value: unknown, oldValue: unknown) => boolean;
        };
        label: {};
        clearLabel: {
            attribute: string;
        };
    };
    /** The active filters, in the order of the chips. */
    items: FilterBarItem[];
    /** Accessible name of the chips (default: i18n `filterBarLabel`). */
    label: string | undefined;
    /** Text of the Clear all button (default: i18n `filterBarClear`). */
    clearLabel: string | undefined;
    private i18n;
    private slots;
    /** The user changed the filters: announce the new count after the app sets the items. */
    private userChange;
    private hadFocus;
    constructor();
    static styles: import("lit").CSSResult[];
    protected updated(changed: PropertyValues): void;
    private onRemove;
    private onClear;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-filter-bar": BkFilterBar;
    }
}
//# sourceMappingURL=bk-filter-bar.d.ts.map