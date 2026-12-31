import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-steps.js";
import { lightDom } from "../internal/server.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-form-steps.js";
import "#bk/i18n/parts/de/components/bk-form-steps.js";
import "#bk/i18n/parts/load/components/bk-form-steps.js";
// end of texts

/** Detail of the cancelable `step` event, fired before the step changes. */
export interface FormStepDetail {
  /** Index of the step that shows now, counted over all `data-step` elements. */
  from: number;
  /** Index of the step that shows next. */
  to: number;
  direction: "next" | "back" | "goto";
}

type Step = HTMLElement & { disabled?: boolean };
type Control = HTMLElement & { disabled?: boolean; reportValidity?: () => boolean };

/** Does the form data match `field=value` or `field!=value`? */
function matches(when: string, data: FormData) {
  const m = /^\s*([^=!\s]+)\s*(!?=)\s*(.*?)\s*$/.exec(when);
  if (!m) return true;
  const has = data.getAll(m[1]!).some((v) => String(v) === m[3]);
  return m[2] === "=" ? has : !has;
}

/**
 * It shows one question after the other in one form: onboarding, intake, surveys, configuration wizards. It is
 * behaviour, not a surface. It wraps a `<form>` whose steps have `data-step`. It adds the Back and Next buttons, the
 * progress and the rules for moving on.
 *
 * ```html
 * <bk-form-steps persist-key="intake">
 *   <form>
 *     <bk-fieldset data-step legend="Team size">
 *       <bk-radio-group name="size" required variant="card">…</bk-radio-group>
 *     </bk-fieldset>
 *     <bk-fieldset data-step data-when="size=large" legend="Your platform">…</bk-fieldset>
 *     <bk-fieldset data-step legend="Contact">…</bk-fieldset>
 *   </form>
 * </bk-form-steps>
 * ```
 *
 * - **One step shows.** The component hides the other steps and does not remove them: the browser submits every value once, natively, as
 *   one form. Use `<bk-fieldset>` or `<fieldset>` for a step.
 * - **Next validates the step.** The fields of the current step report their problems, and the user stays on the step.
 *   On the last step the Next button shows "Submit" and submits the form. Enter in a field does the same as Next.
 * - **`data-when="field=value"`** shows a step only while a field of the form has that value (`field!=value`: while it
 *   has not). The component disables a skipped step, so it neither blocks nor submits.
 * - **Progress.** The element announces "Step 2 of 3" (a live region). A `<bk-steps slot="progress">` with one
 *   `<bk-steps-item>` for each step shows it as a list: the element sets the `state` of the items, and hides the item of a skipped step.
 * - **`step` event**: cancelable, fired before the step changes, with `{ from, to, direction }`. Cancel it to stay on the current step
 *   (for a check on the server). `current` is the index of the step that shows; `next()`, `back()` and `goTo(i)` change it.
 * - **`persist-key`** saves the step in the app state (entry `form-steps:<key>`) and restores it on load. The form
 *   values come back with the browser's form restore.
 * - **`shortcuts`** makes the number keys 1 to 9 select the choice of a card group in the step (`bk-radio` or `bk-checkbox`), when the focus is not in a text field.
 *
 * It works inline, in a `bk-card` and in a `bk-dialog`. The focus moves to the first field of a step when the user moves
 * to it. `back-label`, `next-label` and `submit-label` replace the button names.
 *
 * @slot - The `<form>` with its `data-step` elements.
 * @slot progress - A `<bk-steps>` that shows the progress.
 * @csspart progress - The "Step 2 of 3" text.
 * @csspart nav - The row with the Back and Next buttons.
 * @csspart back - The Back button.
 * @csspart next - The Next (Submit) button.
 * @fires {CustomEvent<FormStepDetail>} step - `CustomEvent<FormStepDetail>`. Before the step changes; cancelable. Bubbles.
 * @tag bk-form-steps
 * @keyboard Enter - In a field: the same as the Next button (validate the step and move on, or submit on the last step).
 * @keyboard 1–9 - With `shortcuts`: pick that choice of the step, when the focus is not in a text field.
 * @a11y Only the current step shows; the other steps are hidden from all users. A live region announces the progress ("Step 2 of 3"). After a move the focus goes to the first field of the new step.
 */
export class BkFormSteps extends BkElement {
  static properties = {
    current: { type: Number, reflect: true, useDefault: true },
    persistKey: { attribute: "persist-key" },
    shortcuts: { type: Boolean, reflect: true },
    backLabel: { attribute: "back-label" },
    nextLabel: { attribute: "next-label" },
    submitLabel: { attribute: "submit-label" },
    skipped: { state: true },
  };

  /** Index of the step that shows (over all `data-step` elements, skipped ones included). */
  declare current: number;
  /** Keeps the step in the app state and restores it on load. */
  declare persistKey: string | undefined;
  /** The number keys pick a card choice of the step. */
  declare shortcuts: boolean;
  /** Name of the Back button (default: i18n `stepBack`). */
  declare backLabel: string;
  /** Name of the Next button (default: i18n `stepNext`). */
  declare nextLabel: string;
  /** Name of the button on the last step (default: i18n `stepSubmit`). */
  declare submitLabel: string;
  private declare skipped: number[];

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private disabledByUs = new WeakSet<Step>();
  private stored = new StateController<number>(this, () => this.persistKey && `form-steps:${this.persistKey}`, {
    onChange: (v) => { if (v !== undefined && v !== this.current) this.current = v; },
  });
  private restored = "";

  constructor() {
    super();
    this.current = 0;
    this.shortcuts = false;
    this.backLabel = "";
    this.nextLabel = "";
    this.submitLabel = "";
    this.skipped = [];
    // The form value of a field updates after its event: read the form in the next task.
    const later = () => setTimeout(() => this.refresh(), 0);
    this.addEventListener("input", later);
    this.addEventListener("change", later);
    this.addEventListener("invalid", this.onInvalid, true);
    this.addEventListener("submit", this.onSubmit, true);
    this.addEventListener("keydown", this.onKeydown);
  }

  static styles = [base, srOnly, css`
    :host { display: flex; flex-direction: column; gap: var(--bk-space-flow); min-width: 0; }
    .progress { font-size: var(--bk-type-small); color: var(--bk-text-muted); }
    slot[name="progress"] { display: block; }
  `];

  /** The steps: the `data-step` elements of the form. */
  get steps(): Step[] {
    return [...(lightDom(this)?.querySelectorAll<Step>("form [data-step]") ?? [])];
  }

  private get form() {
    return lightDom(this)?.querySelector("form") ?? null;
  }

  /** Indexes of the steps that show in the flow, in order. */
  private get flow() {
    const n = this.steps.length;
    return Array.from({ length: n }, (_, i) => i).filter((i) => !this.skipped.includes(i));
  }

  private get lastIndex() {
    return this.flow.at(-1) ?? 0;
  }

  /** Reads `data-when` of every step and disables the skipped ones, one after the other: a later step sees the result of the earlier ones. */
  private refresh() {
    const form = this.form;
    if (!form) return;
    const skipped: number[] = [];
    this.steps.forEach((step, i) => {
      const when = step.getAttribute("data-when");
      const skip = !!when && !matches(when, new FormData(form));
      if (skip) skipped.push(i);
      if (skip && !step.hasAttribute("disabled")) {
        step.setAttribute("disabled", "");
        this.disabledByUs.add(step);
      } else if (!skip && this.disabledByUs.has(step)) {
        step.removeAttribute("disabled");
        this.disabledByUs.delete(step);
      }
    });
    if (skipped.join() !== this.skipped.join()) this.skipped = skipped;
  }

  /** The controls of a step. */
  private controlsOf(step: Step) {
    return [...(this.form?.elements ?? [])].filter((el) => step.contains(el)) as Control[];
  }

  /** Reports the problems of the fields of a step. True when the step is valid. */
  private validate(i: number) {
    const step = this.steps[i];
    if (!step) return true;
    for (const c of this.controlsOf(step)) {
      if (c.disabled) continue;
      if (c.reportValidity && !c.reportValidity()) return false;
    }
    return true;
  }

  private go(to: number, direction: FormStepDetail["direction"]) {
    if (to === this.current || to < 0 || to >= this.steps.length) return false;
    if (!emitDetail<FormStepDetail>(this, "step", { from: this.current, to, direction }, true)) return false;
    this.current = to;
    void this.updateComplete.then(() => this.focusStep());
    return true;
  }

  /** Moves to the next step of the flow after the current one is valid. On the last step: submits. */
  next() {
    this.refresh();
    if (!this.validate(this.current)) return false;
    const to = this.flow.find((i) => i > this.current);
    if (to === undefined) {
      this.form?.requestSubmit();
      return true;
    }
    return this.go(to, "next");
  }

  /** Moves to the step before the current one in the flow. */
  back() {
    const to = [...this.flow].reverse().find((i) => i < this.current);
    return to === undefined ? false : this.go(to, "back");
  }

  /** Moves to step `i` (no validation). */
  goTo(i: number) {
    return this.go(i, "goto");
  }

  private focusStep() {
    const step = this.steps[this.current];
    const first = step && this.controlsOf(step).find((c) => !c.disabled && c.localName !== "button");
    first?.focus();
  }

  /** Enter in a field of an earlier step is Next, not a submit with hidden steps. */
  private onSubmit = (e: Event) => {
    if (this.current >= this.lastIndex) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    this.next();
  };

  /** A field of a hidden step fails on submit: show its step. */
  private onInvalid = (e: Event) => {
    const i = this.steps.findIndex((s) => s.contains(e.target as Node));
    if (i >= 0 && i !== this.current) {
      this.current = i;
      void this.updateComplete.then(() => (e.target as HTMLElement).focus());
    }
  };

  private onKeydown = (e: KeyboardEvent) => {
    if (!this.shortcuts || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || !/^[1-9]$/.test(e.key)) return;
    const target = e.composedPath()[0] as HTMLElement | undefined;
    if (target?.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target?.tagName ?? "")) return;
    const step = this.steps[this.current];
    const choices = step ? [...step.querySelectorAll<HTMLElement & { disabled?: boolean }>("bk-radio, bk-checkbox")].filter((c) => !c.disabled) : [];
    const choice = choices[Number(e.key) - 1];
    if (!choice) return;
    e.preventDefault();
    choice.click();
  };

  connectedCallback() {
    super.connectedCallback();
    queueMicrotask(() => this.refresh());
  }

  protected willUpdate(changed: PropertyValues) {
    if (this.persistKey && this.persistKey !== this.restored) {
      this.restored = this.persistKey;
      const saved = this.stored.value;
      if (typeof saved === "number" && saved !== this.current) this.current = saved;
    }
    if (changed.has("current") && this.hasUpdated && this.persistKey) this.stored.set(this.current);
  }

  protected updated(changed: PropertyValues) {
    super.updated(changed);
    const steps = this.steps;
    if (steps.length && this.current >= steps.length) this.current = steps.length - 1;
    steps.forEach((step, i) => {
      const hide = i !== this.current;
      if (step.hidden !== hide) step.hidden = hide;
      step.toggleAttribute("inert", hide);
    });
    // The list in the progress slot: before the current step done, the current one, then pending.
    const list = lightDom(this)?.querySelector(":scope > [slot='progress']");
    list?.querySelectorAll<HTMLElement & { state?: string }>("bk-steps-item").forEach((item, i) => {
      item.hidden = this.skipped.includes(i);
      item.state = i < this.current ? "done" : i === this.current ? "current" : "pending";
    });
  }

  render() {
    const flow = this.flow;
    const position = Math.max(0, flow.indexOf(this.current)) + 1;
    const last = this.current >= this.lastIndex;
    const first = this.current <= (flow[0] ?? 0);
    const progress = this.i18n.t("stepProgress", { current: position, total: flow.length || 1 });
    const quiet = this.slots.has("progress");
    return html`<slot name="progress"></slot>
      <div class="progress ${quiet ? "sr-only" : ""}" part="progress" role="status">${progress}</div>
      <slot></slot>
      <bk-bar part="nav">
        ${first ? nothing : html`<bk-button part="back" @click=${() => this.back()}>${this.backLabel || this.i18n.t("stepBack")}</bk-button>`}
        <bk-button part="next" slot="end" variant="solid" tone="accent" @click=${() => this.next()}>${last ? this.submitLabel || this.i18n.t("stepSubmit") : this.nextLabel || this.i18n.t("stepNext")}</bk-button>
      </bk-bar>`;
  }
}

define("bk-form-steps", BkFormSteps);

declare global {
  interface HTMLElementTagNameMap { "bk-form-steps": BkFormSteps; }
}
