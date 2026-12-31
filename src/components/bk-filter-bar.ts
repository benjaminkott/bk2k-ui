import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { repeat } from "lit/directives/repeat.js";
import { dataChanged } from "../internal/same-data.js";
import { define } from "../internal/define.js";
import { announce } from "../internal/announcer.js";
import { emit, emitDetail } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-chip.js";
import "./bk-chip-group.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-filter-bar.js";
import "#bk/i18n/parts/de/components/bk-filter-bar.js";
import "#bk/i18n/parts/load/components/bk-filter-bar.js";
// end of texts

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
export type FilterBarRemoveDetail = { key: string };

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
export class BkFilterBar extends BkElement {
  static properties = {
    items: { attribute: false, hasChanged: dataChanged },
    label: {},
    clearLabel: { attribute: "clear-label" },
  };

  /** The active filters, in the order of the chips. */
  declare items: FilterBarItem[];
  /** Accessible name of the chips (default: i18n `filterBarLabel`). */
  declare label: string | undefined;
  /** Text of the Clear all button (default: i18n `filterBarClear`). */
  declare clearLabel: string | undefined;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  /** The user changed the filters: announce the new count after the app sets the items. */
  private userChange = false;
  private hadFocus = false;

  constructor() {
    super();
    this.items = [];
  }

  static styles = [base, css`
    :host { display: block; min-inline-size: 0; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-filter-bar-gap, var(--bk-space-cluster)); }
    .bar[hidden], [hidden] { display: none; }
  `];

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    if (!changed.has("items") || !this.userChange) return;
    this.userChange = false;
    announce(this.i18n.t("filtersActive", { count: this.items.length }));
    // The chips are gone with the focus: the focus goes to the start slot, so it is not lost on the page.
    if (this.hadFocus && !this.items.length && !this.matches(":focus-within")) this.querySelector<HTMLElement>("[slot='start']")?.focus();
    this.hadFocus = false;
  }

  private onRemove(e: Event, key: string) {
    // The chip's own `remove` stays inside: the bar fires one with the key.
    e.stopPropagation();
    this.userChange = true;
    this.hadFocus = this.matches(":focus-within");
    if (!emitDetail<FilterBarRemoveDetail>(this, "remove", { key }, true)) this.userChange = false;
  }

  private onClear() {
    this.userChange = true;
    this.hadFocus = this.matches(":focus-within");
    emit(this, "clear");
  }

  render() {
    const items = this.items ?? [];
    return html`<div class="bar" part="base" ?hidden=${!items.length && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
      ${items.length ? html`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${repeat(items, (i) => i.key, (i) =>
        html`<bk-chip removable value=${i.key} icon=${ifDefined(i.icon)} @remove=${(e: Event) => this.onRemove(e, i.key)}>${i.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : nothing}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
  }
}

define("bk-filter-bar", BkFilterBar);

declare global {
  interface HTMLElementTagNameMap { "bk-filter-bar": BkFilterBar; }
}
