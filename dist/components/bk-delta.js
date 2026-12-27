import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { deltaDirection, deltaTone, formatDelta, formatFigure, shortens } from "../internal/delta.js";
import "#bk/i18n/parts/en/components/bk-delta.js";
import "#bk/i18n/parts/de/components/bk-delta.js";
import "#bk/i18n/parts/load/components/bk-delta.js";
class BkDelta extends LitElement {
  static properties = {
    value: { type: Number },
    valueText: { attribute: "value-text" },
    previous: { type: Number },
    variant: { reflect: true, useDefault: true },
    notation: { reflect: true, useDefault: true },
    format: { type: Object },
    inverted: { type: Boolean, reflect: true },
    new: { type: Boolean, reflect: true },
    label: {},
    tiers: {}
  };
  i18n = new LocalizeController(this);
  tierList = [];
  constructor() {
    super();
    this.variant = "change";
    this.notation = "standard";
    this.inverted = false;
    this.new = false;
  }
  static styles = [base, srOnly, css`
    :host { display: inline; font-variant-numeric: tabular-nums; white-space: nowrap; }
    .change, .new { font-weight: var(--bk-delta-weight, var(--bk-weight-medium)); }
    .good { color: var(--bk-delta-good, var(--bk-success-text)); }
    .bad { color: var(--bk-delta-bad, var(--bk-danger-text)); }
    .flat { color: var(--bk-delta-flat, var(--bk-text-muted)); }
    .new { color: var(--bk-delta-new, var(--bk-attention-text)); }
    .count { color: var(--bk-delta-count, var(--bk-text)); }
    .mark {
      --_bk-delta-mark: var(--bk-delta-mark-size, 0.625em);
      --_bk-delta-mark-h: round(calc(var(--_bk-delta-mark) * 0.8), 1px);
      /* The mark stands in the middle of the figures: half the rest of the cap height under it. */
      display: inline-block; vertical-align: round(calc((1cap - var(--_bk-delta-mark-h)) / 2), 1px);
      inline-size: round(var(--_bk-delta-mark), 2px); block-size: var(--_bk-delta-mark-h);
      margin-inline-end: var(--bk-delta-gap, var(--bk-space-1));
      background: currentColor; clip-path: polygon(50% 0, 100% 100%, 0 100%);
    }
    .mark.down { clip-path: polygon(0 0, 100% 0, 50% 100%); }
    .label, .rank-move, .rank-new { margin-inline-start: var(--bk-delta-gap, var(--bk-space-1)); }
    .label { color: var(--bk-delta-label-color, var(--bk-text-muted)); white-space: normal; }
    .from { color: var(--bk-delta-from-color, var(--bk-text-muted)); }
    .arrow { display: inline-block; margin-inline: var(--bk-delta-gap, var(--bk-space-1)); color: var(--bk-delta-from-color, var(--bk-text-muted)); }
    :host(:dir(rtl)) .arrow { transform: scaleX(-1); }
    .to { font-weight: var(--bk-delta-weight, var(--bk-weight-medium)); }
    .tier-1 { color: var(--bk-delta-tier-1, var(--bk-accent-text)); }
    .tier-2 { color: var(--bk-delta-tier-2, var(--bk-info-text)); }
    .tier-3 { color: var(--bk-delta-tier-3, var(--bk-text)); }
    .tier-rest { color: var(--bk-delta-tier-rest, var(--bk-text-muted)); }
    @media (forced-colors: active) {
      .mark { forced-color-adjust: none; background: CanvasText; }
    }
  `];
  willUpdate(changed) {
    if (changed.has("tiers")) {
      this.tierList = (this.tiers ?? "").split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
    }
  }
  mark(dir) {
    return html`<span class="mark ${dir}" part="mark"></span>`;
  }
  /** The visible part (hidden from screen readers) and the text that screen readers announce instead. */
  pair(visible, spoken, title) {
    return html`<span aria-hidden="true" title=${title ?? nothing}>${visible}</span><span class="sr-only">${spoken}</span>`;
  }
  renderChange() {
    const locale = this.i18n.locale;
    if (this.new)
      return html`<span class="new" part="change">${this.i18n.t("deltaNew")}</span>`;
    const v = this.value;
    if (v === void 0 || v === null || !Number.isFinite(v))
      return nothing;
    const dir = deltaDirection(v);
    const given = this.valueText || void 0;
    if (dir === "flat")
      return this.pair(html`<span class="change flat" part="change">${given ?? "\u2013"}</span>`, this.i18n.t("statFlat"));
    const short = shortens(v, this.notation === "compact");
    const opts = short ? { notation: "compact", maximumFractionDigits: 1, ...this.format } : this.format;
    const exact = given ?? formatDelta(locale, v, this.format);
    if (this.variant === "count") {
      return this.pair(html`<span class="change count" part="change">${given ?? formatDelta(locale, v, opts)}</span>`, exact, short && !given ? exact : void 0);
    }
    const shown = given ?? formatDelta(locale, Math.abs(v), opts, "never");
    const spoken = this.i18n.t(dir === "up" ? "deltaUp" : "deltaDown", { value: given ?? formatDelta(locale, Math.abs(v), this.format, "never") });
    return this.pair(html`<span class="change ${deltaTone(dir, this.inverted)}" part="change">${this.mark(dir)}${shown}</span>`, spoken, short && !given ? exact : void 0);
  }
  renderRank() {
    const locale = this.i18n.locale;
    const to = this.value;
    if (to === void 0 || to === null || !Number.isFinite(to))
      return nothing;
    const rank = (n) => this.i18n.t("deltaRank", { rank: formatFigure(locale, n, false) });
    const params = { to: formatFigure(locale, to, false) };
    const tierAt = this.tierList.findIndex((t) => to <= t);
    const tierClass = !this.tierList.length ? "" : tierAt < 0 ? "tier-rest" : `tier-${Math.min(tierAt, 2) + 1}`;
    const toPart = html`<span class="to ${tierClass}" part="to">${rank(to)}</span>`;
    const from = this.previous;
    let visible;
    let spoken;
    if (this.new || from === void 0 || from === null || !Number.isFinite(from)) {
      visible = html`${toPart}<span class="rank-new new">${this.i18n.t("deltaNew")}</span>`;
      spoken = this.i18n.t("deltaRankNew", params);
    } else {
      const moved = from - to;
      const dir = deltaDirection(moved);
      const count = Math.abs(moved);
      if (dir === "flat") {
        visible = html`${toPart}<span class="rank-move change flat" part="change">–</span>`;
        spoken = this.i18n.t("deltaRankSame", params);
      } else {
        visible = html`<span class="from" part="from">${rank(from)}</span><span class="arrow">→</span>${toPart}<span class="rank-move change ${deltaTone(dir, false)}" part="change">${this.mark(dir)}${formatFigure(locale, count, false)}</span>`;
        spoken = this.i18n.t(dir === "up" ? "deltaRankUp" : "deltaRankDown", { ...params, from: formatFigure(locale, from, false), count });
      }
    }
    if (tierAt >= 0)
      spoken = this.i18n.t("deltaRankTier", { rank: spoken, tier: formatFigure(locale, this.tierList[tierAt], false) });
    return this.pair(visible, spoken);
  }
  render() {
    const body = this.variant === "rank" ? this.renderRank() : this.renderChange();
    if (body === nothing)
      return nothing;
    return html`${body}${this.label ? html`<span class="label" part="label">${this.label}</span>` : nothing}`;
  }
}
define("bk-delta", BkDelta);
export {
  BkDelta
};
//# sourceMappingURL=bk-delta.js.map
