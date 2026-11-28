import { LitElement, css, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { barStyles, barTemplate } from "../internal/bar.js";
import { base } from "../internal/styles.js";
import { SlotController } from "../internal/slots.js";
import { formatPercent } from "../charts/format.js";

/**
 * Progress of a task: a bar with a known `value`, or an indeterminate animation without one.
 *
 * Announced as a progressbar named by `label`. With `hide-label` the label names the bar but does
 * not show: for a bar whose context already says what it is (a row in a job list, a card).
 *
 * @tag bk-progress
 * @slot - Extra text under the bar (e.g. "12 of 40 files", an ETA).
 * @csspart track - The bar's track.
 * @csspart indicator - The filled part.
 * @csspart label - The label row.
 * @cssprop --bk-progress-height - Bar height (default --bk-space-1-5; sm --bk-space-1, lg --bk-space-2-5).
 * @cssprop --bk-progress-track - Track colour (default --bk-track).
 * @cssprop --bk-progress-radius - Corner radius (default --bk-radius-full).
 * @cssprop --bk-progress-fill - Fill colour, overriding the tone.
 * @cssprop --bk-progress-{tone} - Fill per tone (default --bk-{tone}-solid; accent --bk-accent-fill, a gradient with --bk-gradient; neutral --bk-text-muted).
 * @cssprop --bk-progress-label-color - Label colour (default --bk-text).
 * @cssprop --bk-progress-value-color - Value colour (default --bk-text-muted).
 */
export class BkProgress extends LitElement {
  static properties = {
    value: { type: Number },
    max: { type: Number },
    label: {},
    showValue: { type: Boolean, attribute: "show-value" },
    hideLabel: { type: Boolean, attribute: "hide-label", reflect: true },
    tone: { reflect: true },
    size: { reflect: true },
  };

  /** Current value; omit for an indeterminate bar. */
  declare value: number | undefined;
  /** Maximum (default 100). */
  declare max: number;
  /** Visible label and accessible name. */
  declare label: string;
  /** Shows the percentage next to the label. */
  declare showValue: boolean;
  /** Keeps `label` as the accessible name but does not show it. */
  declare hideLabel: boolean;
  /** `accent` (default), `neutral`, `info`, `success`, `warning`, `danger`, `attention`. */
  declare tone: "neutral" | "accent" | "info" | "success" | "warning" | "danger" | "attention";
  /** Bar height: `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";

  constructor() {
    super();
    this.max = 100;
    this.label = "";
    this.showValue = false;
    this.hideLabel = false;
    this.tone = "accent";
    this.size = "md";
  }

  static styles = [base, barStyles("progress"), css`
    .indeterminate .bar { width: 40%; transform: none; animation: slide 1.4s var(--bk-ease) infinite; }
    @keyframes slide { from { translate: -100% 0; } to { translate: 250% 0; } }
    @media (prefers-reduced-motion: reduce) { .indeterminate .bar { animation-duration: 3s; } }
  `];

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);

  private get pct() {
    if (this.value === undefined || this.value === null || Number.isNaN(this.value)) return undefined;
    return Math.min(1, Math.max(0, this.value / (this.max || 100)));
  }

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("value") || changed.has("max")) this.style.setProperty("--_p", String(this.pct ?? 0));
  }

  render() {
    const p = this.pct;
    const text = p === undefined ? undefined : formatPercent(this.i18n.locale, p);
    return barTemplate({
      role: "progressbar", label: this.hideLabel ? "" : this.label, fallbackName: (this.hideLabel && this.label) || this.i18n.t("progress"),
      shown: this.showValue ? text : undefined, tone: this.tone, trackClass: p === undefined ? "indeterminate" : "",
      min: 0, max: p === undefined ? undefined : this.max, now: p === undefined ? undefined : this.value, valueText: text,
      hasExtra: this.slots.has(),
    });
  }
}

define("bk-progress", BkProgress);

declare global {
  interface HTMLElementTagNameMap { "bk-progress": BkProgress; }
}
