import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { requiredMarker } from "../internal/field.js";
import { SlotController } from "../internal/slots.js";
import { base, fieldStyles } from "../internal/styles.js";
import { mutationObserver } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-fieldset.js";
import "#bk/i18n/parts/de/components/bk-fieldset.js";
import "#bk/i18n/parts/load/components/bk-fieldset.js";
// end of texts

const NATIVE_CONTROLS = new Set(["button", "input", "select", "textarea"]);

/** A form control a fieldset disables: a native one or a form-associated custom element. */
function isFormControl(el: Element) {
  if (NATIVE_CONTROLS.has(el.localName)) return true;
  const ctor = el.localName.includes("-") ? customElements.get(el.localName) : undefined;
  return !!(ctor as { formAssociated?: boolean } | undefined)?.formAssociated;
}

/**
 * A group of related form fields with a caption (`legend`), like the native `<fieldset>`:
 * an address, the options of one question, the settings of one topic.
 *
 * ```html
 * <bk-fieldset legend="Delivery address" hint="We only ship within the EU." required>
 *   <bk-input-text name="street" label="Street" required></bk-input-text>
 *   <bk-input-text name="city" label="City" required></bk-input-text>
 * </bk-fieldset>
 * ```
 *
 * The fields stack with the flow rhythm (`--bk-space-flow`). Put a `<bk-grid>` or `<bk-columns>`
 * inside for fields side by side. The fieldset is content, not a container: it draws no surface.
 * For a boxed group, put it in a `<bk-card>`.
 *
 * The legend names the group (role="group"). `hint` and `error` describe it. Use
 * `error` for a message about the whole group (for example "Enter a date in the past"). The messages of a
 * single field stay on the field. `required` only marks the legend (each field has its own
 * `required`).
 *
 * `disabled` disables every form control inside, like a native disabled `<fieldset>`: native
 * controls and form-associated elements (for example `<bk-input-text>`, `<bk-checkbox>` and `<bk-button>`) get
 * `disabled` and do not submit. Controls added while the fieldset is disabled are disabled too.
 * Enabling the fieldset again enables only the controls it disabled.
 *
 * i18n key: required (announced text of the required marker).
 *
 * @slot - The fields.
 * @slot legend - Rich legend content instead of `legend`.
 * @slot actions - Content at the end of the legend row, for example a link button or a count. It is not part of the
 *   legend, so it does not change the name of the group.
 * @slot hint - Rich hint content instead of `hint`, for example with inline `<code>`. The group uses it as its description.
 * @csspart base - The `<fieldset>`.
 * @csspart legend - The legend.
 * @csspart actions - The wrapper of the `actions` slot, at the end of the legend row.
 * @csspart hint - The hint text.
 * @csspart error - The group's error message.
 * @csspart body - The element that stacks the fields.
 * @cssprop --bk-fieldset-gap - Space between the fields (default --bk-space-flow).
 * @cssprop --bk-fieldset-head-gap - Space between legend (with hint or error) and the fields (default --bk-space-3).
 * @cssprop --bk-fieldset-legend-font-size - Legend size (default --bk-type-body).
 * @cssprop --bk-fieldset-legend-font-weight - Legend weight (default --bk-weight-semibold).
 * @cssprop --bk-fieldset-legend-fg - Legend colour (default --bk-text).
 * @cssprop --bk-field-* - Shared hint, error and required marker tokens, see `<bk-input-text>`.
 *
 * @tag bk-fieldset
 * @a11y A `group` that the legend names; `hint` and `error` describe it. A disabled fieldset disables every field inside, as a native `<fieldset>` does.
 */
export class BkFieldset extends BkElement {
  static properties = {
    legend: {},
    hint: {},
    error: {},
    required: { type: Boolean, reflect: true },
    disabled: { type: Boolean, reflect: true },
  };

  /** Caption of the group; use the `legend` slot for rich content instead. */
  declare legend: string;
  /** Help text for the whole group, below the legend. */
  declare hint: string;
  /** Error message for the whole group, below the legend; replaces the hint. */
  declare error: string;
  /** Shows the required marker on the legend (announced, i18n `required`). */
  declare required: boolean;
  /** Disables every form control inside, like a native disabled `<fieldset>`. */
  declare disabled: boolean;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  /** Controls that this fieldset disabled. It enables them again when it is enabled. */
  private claimed = new Set<Element>();
  private observer = mutationObserver(() => {
    // Controls that left the fieldset are no longer disabled by it; new ones are.
    for (const el of this.claimed) {
      if (!this.contains(el)) {
        el.removeAttribute("disabled");
        this.claimed.delete(el);
      }
    }
    if (this.disabled) this.disableControls();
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

  protected updated(changed: PropertyValues) {
    if (changed.has("disabled") && (this.disabled || changed.get("disabled"))) {
      this.disabled ? this.disableControls() : this.enableControls();
    }
  }

  /** Undefined custom elements that the fieldset already waited for. */
  private waiting = new Set<string>();

  private disableControls() {
    for (const el of this.querySelectorAll("*")) {
      if (!isFormControl(el)) {
        // A custom element that is not defined yet can be a form control: apply the state again once it is defined.
        if (el.localName.includes("-") && !customElements.get(el.localName) && !this.waiting.has(el.localName)) {
          this.waiting.add(el.localName);
          customElements.whenDefined(el.localName).then(() => {
            this.waiting.delete(el.localName);
            if (this.disabled && this.isConnected) this.disableControls();
          });
        }
        continue;
      }
      if (el.hasAttribute("disabled")) continue;
      el.setAttribute("disabled", "");
      this.claimed.add(el);
    }
  }

  private enableControls() {
    for (const el of this.claimed) {
      // A control inside another disabled fieldset stays disabled: hand it over.
      const outer = el.parentElement?.closest("bk-fieldset[disabled]");
      if (outer instanceof BkFieldset && outer !== this) outer.claimed.add(el);
      else el.removeAttribute("disabled");
    }
    this.claimed.clear();
  }

  render() {
    const hasLegend = !!this.legend || this.slots.has("legend");
    const hasHint = !this.error && (!!this.hint || this.slots.has("hint"));
    // The hint stays in the tree to track its slot; it is hidden while there is no hint or an error shows.
    const message = html`${this.error ? html`<div class="error" part="error" id="message">${this.error}</div>` : nothing}
      <div class="hint" part="hint" id=${hasHint ? "message" : "hint"} ?hidden=${!hasHint}><slot name="hint">${this.hint}</slot></div>`;
    const described = !!this.error || hasHint;
    return html`<fieldset part="base" ?disabled=${this.disabled}
        aria-label=${hasLegend ? nothing : (this.getAttribute("aria-label") ?? nothing)}
        aria-describedby=${described ? "message" : nothing}>
      <legend part="legend" ?hidden=${!hasLegend}><slot name="legend">${this.legend}</slot>${this.required ? requiredMarker(this.i18n.t("required")) : nothing}</legend>
      <div class="actions" part="actions" ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>
      ${message}
      <div class="body ${hasLegend || described ? "" : "first"}" part="body"><slot></slot></div>
    </fieldset>`;
  }
}

define("bk-fieldset", BkFieldset);

declare global {
  interface HTMLElementTagNameMap { "bk-fieldset": BkFieldset; }
}
