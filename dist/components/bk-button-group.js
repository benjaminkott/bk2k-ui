import { css, html } from "lit";
import { ChildrenController } from "../internal/slots.js";
import { define } from "../internal/define.js";
import { localeOf, translate } from "../i18n.js";
import { emit } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { base } from "../internal/styles.js";
import "./bk-button.js";
import { childrenObserver } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-button-group.js";
import "#bk/i18n/parts/de/components/bk-button-group.js";
class BkButtonGroup extends FormControl {
  static properties = {
    ...FormControl.properties,
    label: {},
    orientation: { reflect: true, useDefault: true },
    selection: { reflect: true, useDefault: true },
    value: {},
    values: { attribute: false }
  };
  /** Pressed values at load, restored on form reset. */
  defaults;
  /** The buttons that the group disabled. The group enables only these again. */
  disabledByGroup = /* @__PURE__ */ new Set();
  children$ = new ChildrenController(this);
  observer = childrenObserver(this, () => this.requestUpdate());
  constructor() {
    super();
    this.orientation = "horizontal";
    this.selection = "none";
    this.value = "";
    this.values = [];
    this.addEventListener("click", this.onClick);
    this.addEventListener("keydown", this.onKeydown);
  }
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true, attributes: true, attributeFilter: ["value", "disabled", "pressed", "hidden"] });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  static styles = [base, css`
    :host {
      display: inline-flex; vertical-align: middle; max-width: 100%;
      --_bk-button-group-r: var(--bk-button-group-radius, var(--bk-button-radius, var(--bk-radius-control, var(--bk-radius-md))));
      --_bk-button-group-overlap: var(--bk-button-group-overlap, var(--bk-border-width));
    }
    :host([hidden]) { display: none; }
    .group { display: inline-flex; max-width: 100%; }
    :host([orientation="vertical"]) .group { flex-direction: column; }
    /* Corners: a button takes its radius from the variable, which carries all four corners. */
    ::slotted(*) { --_bk-button-group-radius: 0; position: relative; display: inline-flex; }
    ::slotted(:first-child) { --_bk-button-group-radius: var(--_bk-button-group-r) 0 0 var(--_bk-button-group-r); }
    ::slotted(:last-child) { --_bk-button-group-radius: 0 var(--_bk-button-group-r) var(--_bk-button-group-r) 0; }
    ::slotted(:only-child) { --_bk-button-group-radius: var(--_bk-button-group-r); }
    :host(:dir(rtl)) ::slotted(:first-child) { --_bk-button-group-radius: 0 var(--_bk-button-group-r) var(--_bk-button-group-r) 0; }
    :host(:dir(rtl)) ::slotted(:last-child) { --_bk-button-group-radius: var(--_bk-button-group-r) 0 0 var(--_bk-button-group-r); }
    :host([orientation="vertical"]) ::slotted(:first-child) { --_bk-button-group-radius: var(--_bk-button-group-r) var(--_bk-button-group-r) 0 0; }
    :host([orientation="vertical"]) ::slotted(:last-child) { --_bk-button-group-radius: 0 0 var(--_bk-button-group-r) var(--_bk-button-group-r); }
    :host([orientation="vertical"]) ::slotted(:only-child) { --_bk-button-group-radius: var(--_bk-button-group-r); }
    /* Neighbours share one border. */
    ::slotted(:not(:first-child)) { margin-inline-start: calc(-1 * var(--_bk-button-group-overlap)); }
    :host([orientation="vertical"]) ::slotted(:not(:first-child)) { margin-inline-start: 0; margin-block-start: calc(-1 * var(--_bk-button-group-overlap)); }
    /* The border of the hovered, focused or pressed button lies over its neighbours. */
    ::slotted(:hover), ::slotted(:focus-within), ::slotted([pressed]:not([pressed="false"])) { z-index: 1; }
    :host([disabled]) .group { opacity: var(--bk-disabled-opacity); }
  `];
  get control() {
    return this.renderRoot?.querySelector(".group") ?? null;
  }
  /** The buttons that toggle: direct `<bk-button>` children without a link. */
  get toggles() {
    return [...this.children].filter((el) => el.localName === "bk-button" && !el.href);
  }
  get toggling() {
    return this.selection === "single" || this.selection === "multiple";
  }
  valueOf(button) {
    return button.value || button.getAttribute("value") || button.textContent?.replace(/\s+/g, " ").trim() || button.label || "";
  }
  /** The pressed values, whatever the selection. */
  get pressedValues() {
    return this.selection === "single" ? this.value ? [this.value] : [] : this.selection === "multiple" ? this.values : [];
  }
  formValue() {
    const pressed = this.pressedValues;
    if (!this.name || !pressed.length)
      return null;
    const data = new FormData();
    for (const v of pressed)
      data.append(this.name, v);
    return data;
  }
  formState(value) {
    return value instanceof FormData ? JSON.stringify(this.pressedValues) : void 0;
  }
  resetValue() {
    const d = this.defaults ?? [];
    this.value = d[0] ?? "";
    this.values = [...d];
  }
  restoreValue(state) {
    try {
      const list = JSON.parse(state);
      if (Array.isArray(list)) {
        this.value = String(list[0] ?? "");
        this.values = list.map(String);
      }
    } catch {
    }
  }
  computeValidity() {
    return this.required && this.toggling && !this.pressedValues.length ? { flags: { valueMissing: true }, message: translate(localeOf(this), "selectOption") } : { flags: {}, message: "" };
  }
  willUpdate(changed) {
    super.willUpdate(changed);
    if (!this.toggling)
      return;
    if (this.defaults === void 0) {
      const initial = this.toggles.filter((b) => b.pressed).map((b) => this.valueOf(b));
      if (this.selection === "single" && this.value)
        this.values = [this.value];
      else if (this.selection === "multiple" && this.values.length)
        this.value = this.values[0];
      else if (initial.length) {
        this.values = this.selection === "single" ? initial.slice(0, 1) : initial;
        this.value = initial[0];
      }
      this.defaults = [...this.pressedValues];
    } else if (changed.has("value") && this.selection === "single") {
      this.values = this.value ? [this.value] : [];
    } else if (changed.has("values") && this.selection === "multiple") {
      this.value = this.values[0] ?? "";
    }
  }
  updated(changed) {
    super.updated(changed);
    this.syncButtons();
  }
  /** Sets the pressed state, the Tab stop and the disabled state on the buttons. */
  syncButtons() {
    const group = this.control;
    if (group) {
      if (this.label)
        group.setAttribute("aria-label", this.label);
      else
        group.removeAttribute("aria-label");
    }
    const buttons = this.toggles;
    if (!this.toggling) {
      for (const b of buttons)
        b.removeAttribute("tabindex");
      return;
    }
    const pressed = this.pressedValues;
    const isDisabled = this.isDisabled;
    for (const b of buttons) {
      b.pressed = pressed.includes(this.valueOf(b));
      if (isDisabled && !b.disabled) {
        b.disabled = true;
        this.disabledByGroup.add(b);
      } else if (!isDisabled && this.disabledByGroup.has(b)) {
        b.disabled = false;
        this.disabledByGroup.delete(b);
      }
    }
    const usable = buttons.filter((b) => !b.disabled);
    const stop = usable.find((b) => b.pressed) ?? usable[0];
    for (const b of buttons)
      b.tabIndex = b === stop ? 0 : -1;
  }
  buttonFrom(e) {
    return this.toggles.find((b) => e.composedPath().includes(b));
  }
  onClick = (e) => {
    if (!this.toggling || this.isDisabled)
      return;
    const button = this.buttonFrom(e);
    if (!button || button.inactive)
      return;
    const v = this.valueOf(button);
    if (this.selection === "single") {
      if (this.value === v)
        return;
      this.value = v;
      this.values = [v];
    } else {
      this.values = this.values.includes(v) ? this.values.filter((x) => x !== v) : [...this.values, v];
      this.value = this.values[0] ?? "";
    }
    emit(this, "input");
    emit(this, "change");
  };
  onKeydown = (e) => {
    if (!this.toggling || e.defaultPrevented)
      return;
    const button = this.buttonFrom(e);
    if (!button)
      return;
    const vertical = this.orientation === "vertical";
    const rtl = this.matches(":dir(rtl)");
    const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const usable = this.toggles.filter((b) => !b.disabled);
    const at = usable.indexOf(button);
    let target;
    switch (e.key) {
      case prev:
        target = usable[(at - 1 + usable.length) % usable.length];
        break;
      case next:
        target = usable[(at + 1) % usable.length];
        break;
      case "Home":
        target = usable[0];
        break;
      case "End":
        target = usable.at(-1);
        break;
      default:
        return;
    }
    e.preventDefault();
    if (!target)
      return;
    for (const b of this.toggles)
      b.tabIndex = b === target ? 0 : -1;
    target.focus();
  };
  render() {
    return html`<div class="group" part="group" role="group"><slot @slotchange=${() => {
      if (this.children$.changed)
        this.requestUpdate();
    }}></slot></div>`;
  }
}
define("bk-button-group", BkButtonGroup);
export {
  BkButtonGroup
};
//# sourceMappingURL=bk-button-group.js.map
