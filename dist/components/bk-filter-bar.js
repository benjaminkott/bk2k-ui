import { css, html, nothing } from "lit";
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
import "#bk/i18n/parts/en/components/bk-filter-bar.js";
import "#bk/i18n/parts/de/components/bk-filter-bar.js";
class BkFilterBar extends BkElement {
  static properties = {
    items: { attribute: false, hasChanged: dataChanged },
    label: {},
    clearLabel: { attribute: "clear-label" }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  /** The user changed the filters: announce the new count after the app sets the items. */
  userChange = false;
  hadFocus = false;
  constructor() {
    super();
    this.items = [];
  }
  static styles = [base, css`
    :host { display: block; min-inline-size: 0; }
    .bar { display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-filter-bar-gap, var(--bk-space-cluster)); }
    .bar[hidden], [hidden] { display: none; }
  `];
  updated(changed) {
    super.updated(changed);
    if (!changed.has("items") || !this.userChange)
      return;
    this.userChange = false;
    announce(this.i18n.t("filtersActive", { count: this.items.length }));
    if (this.hadFocus && !this.items.length && !this.matches(":focus-within"))
      this.querySelector("[slot='start']")?.focus();
    this.hadFocus = false;
  }
  onRemove(e, key) {
    e.stopPropagation();
    this.userChange = true;
    this.hadFocus = this.matches(":focus-within");
    if (!emitDetail(this, "remove", { key }, true))
      this.userChange = false;
  }
  onClear() {
    this.userChange = true;
    this.hadFocus = this.matches(":focus-within");
    emit(this, "clear");
  }
  render() {
    const items = this.items ?? [];
    return html`<div class="bar" part="base" ?hidden=${!items.length && !this.slots.has("start") && !this.slots.has("end")}>
      <slot name="start" ?hidden=${!this.slots.has("start")}></slot>
      ${items.length ? html`<bk-chip-group part="chips" label=${this.label || this.i18n.t("filterBarLabel")}>${repeat(items, (i) => i.key, (i) => html`<bk-chip removable value=${i.key} icon=${ifDefined(i.icon)} @remove=${(e) => this.onRemove(e, i.key)}>${i.label}</bk-chip>`)}</bk-chip-group>
      <bk-button part="clear" variant="ghost" size="sm" @click=${this.onClear}>${this.clearLabel || this.i18n.t("filterBarClear")}</bk-button>` : nothing}
      <slot name="end" ?hidden=${!this.slots.has("end")}></slot>
    </div>`;
  }
}
define("bk-filter-bar", BkFilterBar);
export {
  BkFilterBar
};
//# sourceMappingURL=bk-filter-bar.js.map
