import { css, html, nothing } from "lit";
import { LocalizeController } from "../i18n.js";
import { announce } from "../internal/announcer.js";
import { define } from "../internal/define.js";
import { emit } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { matchRanges, readOptions } from "../internal/options.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-input-text.js";
import "./bk-listbox.js";
/**
 * A long list to pick several values from, with a search field, a count and Reset and Apply: the content of
 * a filter panel. Content without a surface; it goes inline or in a `<bk-popover>`.
 *
 * ```html
 * <bk-popover>
 *   <bk-button slot="trigger" icon-end="chevron-down">Labels</bk-button>
 *   <bk-listbox-search label="Labels">
 *     <option value="bug">Bug</option>
 *     <option value="docs">Docs</option>
 *   </bk-listbox-search>
 * </bk-popover>
 * ```
 *
 * It composes a `<bk-input-text type="search">`, a multiple
 * `<bk-listbox>` and two buttons. Options are `<option>`/`<optgroup>` children or the `options` property
 * (see `<bk-listbox>`).
 *
 * - **Search**: typing filters the options with the match of `<bk-combobox>` (accent and case blind by the
 *   rules of the locale, every typed word). The number of matches is announced.
 * - **Keyboard**: focus starts in the search field (`focus()`). ↓ moves into the list; ↑ on the first option
 *   goes back to the field. The list has the keyboard of `<bk-listbox>`. Escape in the field clears it, a second
 *   Escape closes a popover around it.
 * - **Values**: `values` holds all chosen values, also those that the search hides. `input` fires on each
 *   change. `change` fires on Apply and on Reset, so a filter changes the page once. Reset clears `values`.
 * - **Selected options**: `pin-selected` lists the chosen options first.
 * - **Form**: it is a form field like `<bk-listbox>`: with `name` each chosen value is submitted under that name (also the
 *   values that the search hides); `required` needs one chosen value; a form reset returns to the first `values`; `disabled`
 *   (also of a fieldset) turns the search and the list off.
 *
 * i18n keys: `selectRequired` (the required message), `listSearchPlaceholder`, `listSearchLabel`, `listSearchResults`, `listSearchNone`,
 * `listSearchReset`, `listSearchApply`, `selectedCount`. `placeholder`, `reset-label` and `apply-label` override them.
 *
 * @keyboard ↓ - From the field into the list.
 * @keyboard ↑ - From the first option back to the field.
 * @slot - `<option>` and `<optgroup>` elements (read as data, not rendered).
 * @csspart search - The search field.
 * @csspart listbox - The list.
 * @csspart footer - The row with the count, Reset and Apply.
 * @csspart count - The "n selected" text.
 * @cssprop --bk-listbox-search-gap - Space between search, list and footer (default --bk-space-2).
 * @cssprop --bk-listbox-search-max-height - Height after which the list scrolls (default --bk-popup-height-md).
 * @cssprop --bk-listbox-search-count-fg - Colour of the count (default --bk-text-muted).
 * @cssprop --bk-listbox-* - List tokens, see `<bk-listbox>`.
 * @cssprop --bk-field-* - Shared field tokens (label, hint, error), see `<bk-input-text>`.
 * @fires input - On each change of the selection. `values` has the new values.
 * @fires change - On Apply and on Reset.
 *
 * @tag bk-listbox-search
 */
export class BkListboxSearch extends FormControl {
    static properties = {
        ...FormControl.properties,
        label: {},
        options: { attribute: false },
        values: { attribute: false },
        size: { reflect: true },
        density: { reflect: true },
        pinSelected: { type: Boolean, reflect: true, attribute: "pin-selected" },
        placeholder: {},
        resetLabel: { attribute: "reset-label" },
        applyLabel: { attribute: "apply-label" },
        query: { state: true },
        childOptions: { state: true },
    };
    i18n = new LocalizeController(this);
    /** The first `values`, restored on form reset. */
    defaultValues = null;
    matched = [];
    shown = [];
    lastAnnounced = "";
    constructor() {
        super();
        this.label = "";
        this.options = [];
        this.values = [];
        this.size = "md";
        this.density = "default";
        this.pinSelected = false;
        this.placeholder = "";
        this.resetLabel = "";
        this.applyLabel = "";
        this.query = "";
        this.childOptions = [];
    }
    /** All options, from the children if present, else from `options`. */
    get allOptions() {
        return this.childOptions.length ? this.childOptions : this.options;
    }
    /** Focuses the search field. */
    focus(options) {
        this.renderRoot.querySelector("bk-input-text")?.focus(options);
    }
    get control() {
        return this.renderRoot?.querySelector("bk-listbox") ?? null;
    }
    formValue() {
        if (!this.name || !this.values.length)
            return null;
        const data = new FormData();
        for (const v of this.values)
            data.append(this.name, v);
        return data;
    }
    formState() {
        return this.values.length ? JSON.stringify(this.values) : undefined;
    }
    resetValue() {
        this.values = [...(this.defaultValues ?? [])];
    }
    restoreValue(state) {
        try {
            const v = JSON.parse(state);
            if (Array.isArray(v))
                this.values = v.map(String);
        }
        catch { /* not ours */ }
    }
    computeValidity() {
        return this.required && !this.values.length
            ? { flags: { valueMissing: true }, message: this.i18n.t("selectRequired") }
            : { flags: {}, message: "" };
    }
    connectedCallback() {
        super.connectedCallback();
        this.defaultValues ??= [...this.values];
    }
    static styles = [base, css `
    :host { display: flex; flex-direction: column; gap: var(--bk-listbox-search-gap, var(--bk-space-2)); min-width: 0; }
    bk-listbox { --bk-listbox-max-height: var(--bk-listbox-search-max-height, var(--bk-popup-height-md)); overflow-y: auto; max-height: var(--bk-listbox-max-height); }
    .footer { display: flex; align-items: center; flex-wrap: wrap; gap: var(--bk-space-cluster); }
    .count { flex: 1; min-width: 0; color: var(--bk-listbox-search-count-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); }
    .empty { padding: var(--bk-row-pad-default) var(--bk-row-pad-inline); color: var(--bk-text-muted); font-size: var(--bk-type-small); }
    .empty[hidden], bk-listbox[hidden] { display: none; }
  `];
    willUpdate(changed) {
        if (changed.has("options") || changed.has("childOptions") || changed.has("query") || changed.has("values") || changed.has("pinSelected")) {
            const q = this.query.trim();
            const locale = this.i18n.locale;
            const all = this.allOptions;
            let list = q ? all.filter((o) => matchRanges(o.label, q, locale) !== null) : all;
            this.matched = list;
            if (this.pinSelected) {
                const chosen = new Set(this.values);
                list = [...list.filter((o) => chosen.has(o.value)), ...list.filter((o) => !chosen.has(o.value))];
            }
            this.shown = list;
        }
    }
    updated(changed) {
        super.updated(changed);
        if (changed.has("query") && changed.get("query") !== undefined) {
            const text = this.matched.length ? this.i18n.t("listSearchResults", { count: this.matched.length }) : this.i18n.t("listSearchNone");
            if (text !== this.lastAnnounced || this.query)
                announce(text);
            this.lastAnnounced = text;
        }
    }
    readChildren = () => {
        this.childOptions = readOptions(this);
    };
    onSearch = (e) => {
        e.stopPropagation();
        this.query = e.target.value ?? "";
    };
    /** The list reports the chosen options of the shown ones. The hidden chosen ones stay. */
    onList = (e) => {
        e.stopPropagation();
        const list = e.target;
        const visible = new Set(this.shown.map((o) => o.value));
        const keep = this.values.filter((v) => !visible.has(v));
        const next = new Set([...keep, ...list.values.filter((v) => visible.has(v))]);
        this.setValues(this.allOptions.map((o) => o.value).filter((v) => next.has(v)));
        emit(this, "input");
    };
    setValues(values) {
        this.values = [...new Set(values)];
    }
    reset = () => {
        if (this.isDisabled)
            return;
        this.setValues([]);
        emit(this, "input");
        emit(this, "change");
    };
    apply = () => { if (!this.isDisabled)
        emit(this, "change"); };
    /** ↓ in the field moves into the list; ↑ on the first option moves back. */
    onSearchKey = (e) => {
        if (e.key !== "ArrowDown" || e.altKey || e.ctrlKey || e.metaKey || e.isComposing)
            return;
        const list = this.renderRoot.querySelector("bk-listbox");
        if (!list || !this.shown.length)
            return;
        e.preventDefault();
        list.focus();
    };
    onListKey = (e) => {
        if (e.key !== "ArrowUp" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey)
            return;
        const list = e.currentTarget;
        const box = list.shadowRoot?.querySelector("[role=listbox]");
        const active = box?.getAttribute("aria-activedescendant");
        const first = box?.querySelector("[role=option]:not([aria-disabled=true])");
        if (!active || first?.id === active) {
            e.preventDefault();
            e.stopPropagation();
            this.focus();
        }
    };
    render() {
        const name = this.label || this.i18n.t("listSearchLabel");
        const chosen = new Set(this.values);
        const visibleValues = this.shown.filter((o) => chosen.has(o.value)).map((o) => o.value);
        const count = this.values.length;
        return html `<slot @slotchange=${this.readChildren} hidden></slot>
      <bk-input-text part="search" type="search" size=${this.size} aria-label=${name} .value=${this.query} ?disabled=${this.isDisabled}
        placeholder=${this.placeholder || this.i18n.t("listSearchPlaceholder")} autocomplete="off"
        @input=${this.onSearch} @keydown=${this.onSearchKey}></bk-input-text>
      <bk-listbox part="listbox" multiple label=${name} size=${this.size} density=${this.density} ?hidden=${!this.shown.length}
        ?disabled=${this.isDisabled} ?required=${this.required} error=${this.invalid ? this.validationText : ""}
        .options=${this.shown} .values=${visibleValues} @input=${this.onList} @change=${(e) => e.stopPropagation()}
        @keydown=${this.onListKey}></bk-listbox>
      ${this.shown.length ? nothing : html `<div class="empty" role="status">${this.i18n.t("listSearchNone")}</div>`}
      <div class="footer" part="footer">
        <span class="count" part="count">${count ? this.i18n.t("selectedCount", { count }) : nothing}</span>
        <bk-button variant="ghost" size="sm" ?disabled=${!count || this.isDisabled} @click=${this.reset}>${this.resetLabel || this.i18n.t("listSearchReset")}</bk-button>
        <bk-button variant="solid" tone="accent" size="sm" ?disabled=${this.isDisabled} @click=${this.apply}>${this.applyLabel || this.i18n.t("listSearchApply")}</bk-button>
      </div>`;
    }
}
define("bk-listbox-search", BkListboxSearch);
//# sourceMappingURL=bk-listbox-search.js.map