import { css, html, nothing, type PropertyValues, type TemplateResult } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base, srOnly } from "../internal/styles.js";
import { deltaDirection, deltaTone, formatDelta, formatFigure, shortens, type DeltaDirection } from "../internal/delta.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-delta.js";
import "#bk/i18n/parts/de/components/bk-delta.js";
import "#bk/i18n/parts/load/components/bk-delta.js";
// end of texts

/**
 * A change, shown inline in running text and in table cells: "▲ 12", "▼ 3", "#12 → #5".
 *
 * The element has no box. It uses the font size of the text around it, and its figures are
 * tabular, so the changes in a column align.
 *
 * ```html
 * <p>Downloads <bk-delta value="12"></bk-delta> since yesterday.</p>
 * <bk-delta value="12345" notation="compact"></bk-delta>
 * <bk-delta variant="rank" value="5" previous="12" tiers="3 10 50"></bk-delta>
 * ```
 *
 * `variant="change"` (default) shows `value` as the change, with a mark for the direction. Its
 * colour shows whether the change is good: up is good, and `inverted` makes down good (costs, a
 * position in a queue). A change of 0 shows a quiet "–". `new` shows "New" when there is no
 * previous value to compare with.
 *
 * `variant="count"` is for a figure that only grows (downloads since midnight): "+12" in the
 * colour of the text, without a mark. Set the period in `label` ("since midnight").
 *
 * `variant="rank"` shows the move from the rank `previous` to the rank `value` ("#12 → #5" and
 * "▲ 7"). Rank 1 is the best, so a lower rank is a move up. Without `previous` the rank is new.
 * `tiers` sets the colour of the new rank to the colour of its tier. `tiers="3 10 50"` makes the top 3, the top 10
 * and the top 50 three tiers.
 *
 * `value-text` shows ready text instead of the formatted change, for a change that the app has already formatted
 * ("1.234"). The text is shown as it is, and screen readers read it ("Up 1.234"). `value` still gives the direction, the
 * tone and the mark. It applies to `change` and `count`. It does not apply to `variant="rank"`, where the element
 * builds the text from the two ranks, nor to `new`.
 *
 * `notation="compact"` shortens a change from 10,000 (12.3K). The exact value is the name for
 * screen readers and the text of the tooltip.
 *
 * @tag bk-delta
 * @csspart mark - The mark of the direction.
 * @csspart change - The figure of the change, with its mark.
 * @csspart from - The previous rank (`variant="rank"`).
 * @csspart to - The new rank (`variant="rank"`).
 * @csspart label - The label after the change.
 * @cssprop --bk-delta-gap - Space between the parts (default --bk-space-1).
 * @cssprop --bk-delta-weight - Weight of the change (default --bk-weight-medium).
 * @cssprop --bk-delta-mark-size - Width of the mark (default 0.625em). Its height is 0.8 of the width.
 * @cssprop --bk-delta-good - Colour of a good change (default --bk-success-text).
 * @cssprop --bk-delta-bad - Colour of a bad change (default --bk-danger-text).
 * @cssprop --bk-delta-flat - Colour of no change (default --bk-text-muted).
 * @cssprop --bk-delta-new - Colour of "New" (default --bk-attention-text).
 * @cssprop --bk-delta-count - Colour of a count in `variant="count"` (default --bk-text).
 * @cssprop --bk-delta-label-color - Colour of the label (default --bk-text-muted).
 * @cssprop --bk-delta-from-color - Colour of the previous rank (default --bk-text-muted).
 * @cssprop --bk-delta-tier-1 - Colour of a rank in the first tier (default --bk-accent-text).
 * @cssprop --bk-delta-tier-2 - Colour of a rank in the second tier (default --bk-info-text).
 * @cssprop --bk-delta-tier-3 - Colour of a rank in the third tier (default --bk-text).
 * @cssprop --bk-delta-tier-rest - Colour of a rank below the last tier (default --bk-text-muted).
 * @a11y The element is inline text. Screen readers announce the direction and the exact value ("Up 12",
 *   "Rank 5, up 7 places from rank 12"), and never the mark. The colour is never the only signal: the
 *   mark and the text show the direction.
 */
export class BkDelta extends BkElement {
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
    tiers: {},
  };

  /** The change (`change`, `count`) or the new rank (`rank`). */
  declare value: number | undefined;
  /** Ready text for the change, shown as it is instead of the formatted `value` (like `aria-valuetext`). `value` still sets the direction and the tone. Not used in `variant="rank"`. */
  declare valueText: string | undefined;
  /** The previous rank (`variant="rank"`). Without it, the rank is new. */
  declare previous: number | undefined;
  /** `change` (default): a change with a mark. `count`: a figure that only grows ("+12"). `rank`: a move between ranks. */
  declare variant: "change" | "count" | "rank";
  /** `standard` (default) shows the full number; `compact` shortens from 10,000 (12.3K). */
  declare notation: "standard" | "compact";
  /** Intl.NumberFormat options for the change (`{"style":"percent"}` shows 0.084 as 8.4 %). */
  declare format: Intl.NumberFormatOptions | undefined;
  /** Down is good (costs, a position in a queue). */
  declare inverted: boolean;
  /** There is no previous value: the element shows "New". */
  declare new: boolean;
  /** Text after the change ("since midnight"). */
  declare label: string | undefined;
  /** Upper ranks of the tiers in `variant="rank"`, separated by spaces ("3 10 50"). */
  declare tiers: string | undefined;

  private i18n = new LocalizeController(this);
  private tierList: number[] = [];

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

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("tiers")) {
      this.tierList = (this.tiers ?? "").split(/[\s,]+/).map(Number).filter((n) => Number.isFinite(n) && n > 0).sort((a, b) => a - b);
    }
  }

  private mark(dir: DeltaDirection) {
    return html`<span class="mark ${dir}" part="mark"></span>`;
  }

  /** The visible part (hidden from screen readers) and the text that screen readers announce instead. */
  private pair(visible: TemplateResult, spoken: string, title?: string) {
    return html`<span aria-hidden="true" title=${title ?? nothing}>${visible}</span><span class="sr-only">${spoken}</span>`;
  }

  private renderChange(): TemplateResult | typeof nothing {
    const locale = this.i18n.locale;
    if (this.new) return html`<span class="new" part="change">${this.i18n.t("deltaNew")}</span>`;
    const v = this.value;
    if (v === undefined || v === null || !Number.isFinite(v)) return nothing;
    const dir = deltaDirection(v);
    const given = this.valueText || undefined;
    if (dir === "flat") return this.pair(html`<span class="change flat" part="change">${given ?? "–"}</span>`, this.i18n.t("statFlat"));
    const short = shortens(v, this.notation === "compact");
    const opts = short ? { notation: "compact" as const, maximumFractionDigits: 1, ...this.format } : this.format;
    const exact = given ?? formatDelta(locale, v, this.format);
    if (this.variant === "count") {
      return this.pair(html`<span class="change count" part="change">${given ?? formatDelta(locale, v, opts)}</span>`, exact, short && !given ? exact : undefined);
    }
    const shown = given ?? formatDelta(locale, Math.abs(v), opts, "never");
    const spoken = this.i18n.t(dir === "up" ? "deltaUp" : "deltaDown", { value: given ?? formatDelta(locale, Math.abs(v), this.format, "never") });
    return this.pair(
      html`<span class="change ${deltaTone(dir, this.inverted)}" part="change">${this.mark(dir)}${shown}</span>`,
      spoken, short && !given ? exact : undefined,
    );
  }

  private renderRank(): TemplateResult | typeof nothing {
    const locale = this.i18n.locale;
    const to = this.value;
    if (to === undefined || to === null || !Number.isFinite(to)) return nothing;
    const rank = (n: number) => this.i18n.t("deltaRank", { rank: formatFigure(locale, n, false) });
    const params = { to: formatFigure(locale, to, false) };
    const tierAt = this.tierList.findIndex((t) => to <= t);
    const tierClass = !this.tierList.length ? "" : tierAt < 0 ? "tier-rest" : `tier-${Math.min(tierAt, 2) + 1}`;
    const toPart = html`<span class="to ${tierClass}" part="to">${rank(to)}</span>`;
    const from = this.previous;
    let visible: TemplateResult;
    let spoken: string;
    if (this.new || from === undefined || from === null || !Number.isFinite(from)) {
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
    if (tierAt >= 0) spoken = this.i18n.t("deltaRankTier", { rank: spoken, tier: formatFigure(locale, this.tierList[tierAt], false) });
    return this.pair(visible, spoken);
  }

  render() {
    const body = this.variant === "rank" ? this.renderRank() : this.renderChange();
    if (body === nothing) return nothing;
    return html`${body}${this.label ? html`<span class="label" part="label">${this.label}</span>` : nothing}`;
  }
}

define("bk-delta", BkDelta);

declare global {
  interface HTMLElementTagNameMap { "bk-delta": BkDelta; }
}
