import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { requiredMarker } from "../internal/field.js";
import { SlotController } from "../internal/slots.js";
import { base, fieldStyles } from "../internal/styles.js";
import { mutationObserver } from "../internal/server.js";
import "#bk/i18n/parts/en/components/bk-fieldset.js";
import "#bk/i18n/parts/de/components/bk-fieldset.js";
import "#bk/i18n/parts/load/components/bk-fieldset.js";
const NATIVE_CONTROLS = /* @__PURE__ */ new Set(["button", "input", "select", "textarea"]);
function isFormControl(el) {
  if (NATIVE_CONTROLS.has(el.localName))
    return true;
  const ctor = el.localName.includes("-") ? customElements.get(el.localName) : void 0;
  return !!ctor?.formAssociated;
}
class BkFieldset extends LitElement {
  static properties = {
    legend: {},
    hint: {},
    error: {},
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  /** Controls that this fieldset disabled. It enables them again when it is enabled. */
  claimed = /* @__PURE__ */ new Set();
  observer = mutationObserver(() => {
    for (const el of this.claimed) {
      if (!this.contains(el)) {
        el.removeAttribute("disabled");
        this.claimed.delete(el);
      }
    }
    if (this.disabled)
      this.disableControls();
  });
  constructor() {
    super();
    this.legend = "";
    this.hint = "";
    this.error = "";
    this.required = false;
    this.disabled = false;
  }
  static styles = [base, fieldStyles, css`
    :host { display: block; }
    /* A grid: the legend and the actions share the first row. A floated legend is a grid item, and it stays the first
       legend of the fieldset, so it still names the group. */
    fieldset {
      margin: 0; padding: 0; border: 0; min-inline-size: 0;
      display: grid; grid-template-columns: minmax(0, 1fr) auto; column-gap: var(--bk-space-cluster);
    }
    fieldset > * { grid-column: 1 / -1; }
    fieldset > legend { float: inline-start; grid-column: 1; grid-row: 1; align-self: center; }
    fieldset > .actions { grid-column: 2; grid-row: 1; display: flex; align-items: center; gap: var(--bk-space-cluster); }
    .actions ::slotted(*) { margin-block: min(0px, calc((1lh - var(--bk-control-sm)) / 2)); }
    legend {
      padding: 0;
      font-size: var(--bk-fieldset-legend-font-size, var(--bk-type-body));
      font-weight: var(--bk-fieldset-legend-font-weight, var(--bk-weight-semibold));
      color: var(--bk-fieldset-legend-fg, var(--bk-text)); line-height: var(--bk-line-height-tight);
    }
    .hint, .error { margin-block-start: var(--bk-space-1); }
    .body {
      display: flex; flex-direction: column; gap: var(--bk-fieldset-gap, var(--bk-space-flow));
      margin-block-start: var(--bk-fieldset-head-gap, var(--bk-space-3));
    }
    .body.first { margin-block-start: 0; }
  `];
  connectedCallback() {
    super.connectedCallback();
    this.observer.observe(this, { childList: true, subtree: true });
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this.observer.disconnect();
  }
  updated(changed) {
    if (changed.has("disabled") && (this.disabled || changed.get("disabled"))) {
      this.disabled ? this.disableControls() : this.enableControls();
    }
  }
  /** Undefined custom elements that the fieldset already waited for. */
  waiting = /* @__PURE__ */ new Set();
  disableControls() {
    for (const el of this.querySelectorAll("*")) {
      if (!isFormControl(el)) {
        if (el.localName.includes("-") && !customElements.get(el.localName) && !this.waiting.has(el.localName)) {
          this.waiting.add(el.localName);
          customElements.whenDefined(el.localName).then(() => {
            this.waiting.delete(el.localName);
            if (this.disabled && this.isConnected)
              this.disableControls();
          });
        }
        continue;
      }
      if (el.hasAttribute("disabled"))
        continue;
      el.setAttribute("disabled", "");
      this.claimed.add(el);
    }
  }
  enableControls() {
    for (const el of this.claimed) {
      const outer = el.parentElement?.closest("bk-fieldset[disabled]");
      if (outer instanceof BkFieldset && outer !== this)
        outer.claimed.add(el);
      else
        el.removeAttribute("disabled");
    }
    this.claimed.clear();
  }
  render() {
    const hasLegend = !!this.legend || this.slots.has("legend");
    const hasHint = !this.error && (!!this.hint || this.slots.has("hint"));
    const message = html`${this.error ? html`<div class="error" part="error" id="message">${this.error}</div>` : nothing}
      <div class="hint" part="hint" id=${hasHint ? "message" : "hint"} ?hidden=${!hasHint}><slot name="hint">${this.hint}</slot></div>`;
    const described = !!this.error || hasHint;
    return html`<fieldset part="base" ?disabled=${this.disabled}
        aria-label=${hasLegend ? nothing : this.getAttribute("aria-label") ?? nothing}
        aria-describedby=${described ? "message" : nothing}>
      <legend part="legend" ?hidden=${!hasLegend}><slot name="legend">${this.legend}</slot>${this.required ? requiredMarker(this.i18n.t("required")) : nothing}</legend>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
      ${message}
      <div class="body ${hasLegend || described ? "" : "first"}" part="body"><slot></slot></div>
    </fieldset>`;
  }
}
define("bk-fieldset", BkFieldset);
export {
  BkFieldset
};
//# sourceMappingURL=bk-fieldset.js.map
