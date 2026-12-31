import { css, html, type PropertyValues } from "lit";
import { ChildrenController } from "../internal/slots.js";
import { define } from "../internal/define.js";
import { localeOf, translate } from "../i18n.js";
import { emit } from "../internal/events.js";
import { FormControl } from "../internal/form-control.js";
import { base } from "../internal/styles.js";
import type { BkButton } from "./bk-button.js";
import "./bk-button.js";
import { mutationObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-button-group.js";
import "#bk/i18n/parts/de/components/bk-button-group.js";
import "#bk/i18n/parts/load/components/bk-button-group.js";
// end of texts

export type ButtonGroupSelection = "none" | "single" | "multiple";

/**
 * Joins buttons into one connected shape: no gap, shared borders, square inner corners. The group is
 * layout, not a surface: it draws nothing of its own.
 *
 * ```html
 * <bk-button-group label="Show" selection="multiple" name="show">
 *   <bk-button value="starred" icon="star">Starred</bk-button>
 *   <bk-button value="unread" icon="mail">Unread</bk-button>
 * </bk-button-group>
 * ```
 *
 * Its children are `<bk-button>` elements and `<bk-menu>` elements whose trigger is a `<bk-button>`. A split button
 * is a `<bk-button>` followed by a `<bk-menu>` with an icon-only trigger.
 * `orientation="vertical"` stacks them.
 *
 * **Toggle group**: `selection="single"` (one button is pressed, and one stays pressed) or
 * `selection="multiple"` makes the direct `<bk-button>` children toggles. Each has `aria-pressed`.
 * The group has `role="group"` with the name from `label`. The group has one Tab stop (roving
 * tabindex). The arrow keys along `orientation` move focus (wrapping, reversed in RTL). Home and End
 * move focus to the first and last button. Space and Enter toggle. A `<bk-menu>` in a toggle group is not a toggle.
 *
 * Form-associated: `name` submits the `value` of each pressed button (the `value` of the button, or
 * its label text). `value` is the pressed value of a single group. `values` is the list of a multiple
 * group. `required` needs one pressed button. A form reset restores the buttons that were pressed at load.
 *
 * @slot - `<bk-button>` and `<bk-menu>` elements.
 * @csspart group - The element with `role="group"`.
 * @cssprop --bk-button-group-radius - Outer corner radius (default --bk-button-radius, else --bk-radius-control, else --bk-radius-md).
 * @cssprop --bk-button-group-overlap - How far neighbours overlap, so two borders become one (default --bk-border-width).
 * @fires {Event} input - When the user presses or releases a button of a toggle group.
 * @fires {Event} change - When the user presses or releases a button of a toggle group.
 *
 * @tag bk-button-group
 * @keyboard Tab - In a toggle group: enter the group at one button, and leave it.
 * @keyboard ←, → - In a toggle group: move to the previous or next button (wrapping); ↑ and ↓ in a vertical group. The arrows follow the writing direction.
 * @keyboard Home, End - In a toggle group: move to the first or last button.
 * @keyboard Space, Enter - Toggle the focused button.
 * @a11y The host part is a `group` with the name from `label`. A toggle group has one stop in the tab order; each button says its state with `aria-pressed`.
 */
export class BkButtonGroup extends FormControl {
  static properties = {
    ...FormControl.properties,
    label: {},
    orientation: { reflect: true, useDefault: true },
    selection: { reflect: true, useDefault: true },
    value: {},
    values: { attribute: false },
  };

  /** Accessible name of the group. */
  declare label: string | undefined;
  /** `horizontal` (default) or `vertical`. */
  declare orientation: "horizontal" | "vertical";
  /** `none` (default): plain buttons. `single` or `multiple`: a toggle group. */
  declare selection: ButtonGroupSelection;
  /** The pressed value of a `single` group; empty when none is pressed. */
  declare value: string;
  /** The pressed values of a `multiple` group. */
  declare values: string[];

  /** Pressed values at load, restored on form reset. */
  private defaults: string[] | undefined;
  /** The buttons that the group disabled. The group enables only these again. */
  private disabledByGroup = new Set<BkButton>();
  private children$ = new ChildrenController(this);
  private observer = mutationObserver(() => this.requestUpdate());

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

  protected get control() {
    return this.renderRoot?.querySelector<HTMLElement>(".group") ?? null;
  }

  /** The buttons that toggle: direct `<bk-button>` children without a link. */
  private get toggles(): BkButton[] {
    return [...this.children].filter((el): el is BkButton => el.localName === "bk-button" && !(el as BkButton).href);
  }

  private get toggling() {
    return this.selection === "single" || this.selection === "multiple";
  }

  private valueOf(button: BkButton) {
    return button.value || button.getAttribute("value") || button.textContent?.replace(/\s+/g, " ").trim() || button.label || "";
  }

  /** The pressed values, whatever the selection. */
  private get pressedValues() {
    return this.selection === "single" ? (this.value ? [this.value] : []) : this.selection === "multiple" ? this.values : [];
  }

  protected formValue() {
    const pressed = this.pressedValues;
    if (!this.name || !pressed.length) return null;
    const data = new FormData();
    for (const v of pressed) data.append(this.name, v);
    return data;
  }

  protected formState(value: string | File | FormData | null) {
    return value instanceof FormData ? JSON.stringify(this.pressedValues) : undefined;
  }

  protected resetValue() {
    const d = this.defaults ?? [];
    this.value = d[0] ?? "";
    this.values = [...d];
  }

  protected restoreValue(state: string) {
    try {
      const list = JSON.parse(state);
      if (Array.isArray(list)) {
        this.value = String(list[0] ?? "");
        this.values = list.map(String);
      }
    } catch { /* not ours */ }
  }

  protected computeValidity() {
    return this.required && this.toggling && !this.pressedValues.length
      ? { flags: { valueMissing: true } as ValidityStateFlags, message: translate(localeOf(this), "selectOption") }
      : { flags: {}, message: "" };
  }

  protected willUpdate(changed: PropertyValues) {
    super.willUpdate(changed);
    if (!this.toggling) return;
    // The first run takes the pressed buttons the markup set, unless a value was given.
    if (this.defaults === undefined) {
      const initial = this.toggles.filter((b) => b.pressed).map((b) => this.valueOf(b));
      if (this.selection === "single" && this.value) this.values = [this.value];
      else if (this.selection === "multiple" && this.values.length) this.value = this.values[0];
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

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    this.syncButtons();
  }

  /** Sets the pressed state, the Tab stop and the disabled state on the buttons. */
  private syncButtons() {
    const group = this.control;
    if (group) {
      if (this.label) group.setAttribute("aria-label", this.label);
      else group.removeAttribute("aria-label");
    }
    const buttons = this.toggles;
    if (!this.toggling) {
      for (const b of buttons) b.removeAttribute("tabindex");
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
    for (const b of buttons) b.tabIndex = b === stop ? 0 : -1;
  }

  private buttonFrom(e: Event) {
    return this.toggles.find((b) => e.composedPath().includes(b));
  }

  private onClick = (e: MouseEvent) => {
    if (!this.toggling || this.isDisabled) return;
    const button = this.buttonFrom(e);
    if (!button || button.inactive) return;
    const v = this.valueOf(button);
    if (this.selection === "single") {
      if (this.value === v) return;
      this.value = v;
      this.values = [v];
    } else {
      this.values = this.values.includes(v) ? this.values.filter((x) => x !== v) : [...this.values, v];
      this.value = this.values[0] ?? "";
    }
    emit(this, "input");
    emit(this, "change");
  };

  private onKeydown = (e: KeyboardEvent) => {
    if (!this.toggling || e.defaultPrevented) return;
    const button = this.buttonFrom(e);
    if (!button) return;
    const vertical = this.orientation === "vertical";
    const rtl = this.matches(":dir(rtl)");
    const prev = vertical ? "ArrowUp" : rtl ? "ArrowRight" : "ArrowLeft";
    const next = vertical ? "ArrowDown" : rtl ? "ArrowLeft" : "ArrowRight";
    const usable = this.toggles.filter((b) => !b.disabled);
    const at = usable.indexOf(button);
    let target: BkButton | undefined;
    switch (e.key) {
      case prev: target = usable[(at - 1 + usable.length) % usable.length]; break;
      case next: target = usable[(at + 1) % usable.length]; break;
      case "Home": target = usable[0]; break;
      case "End": target = usable.at(-1); break;
      default: return;
    }
    e.preventDefault();
    if (!target) return;
    for (const b of this.toggles) b.tabIndex = b === target ? 0 : -1;
    target.focus();
  };

  render() {
    return html`<div class="group" part="group" role="group"><slot @slotchange=${() => { if (this.children$.changed) this.requestUpdate(); }}></slot></div>`;
  }
}

define("bk-button-group", BkButtonGroup);

declare global {
  interface HTMLElementTagNameMap { "bk-button-group": BkButtonGroup; }
}
