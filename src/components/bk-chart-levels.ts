import { css, html, nothing, svg } from "lit";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import { chartT } from "../charts/i18n.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { BkElement } from "../internal/element.js";
import { imageLevels, type ImageLevels } from "../internal/image-levels.js";
import { dataChanged } from "../internal/same-data.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chart-levels.js";
import "#bk/i18n/parts/de/components/bk-chart-levels.js";
// end of texts

adoptChartTokens();

export { imageLevels, type ImageLevels };

const CHANNELS = ["red", "green", "blue"] as const;
/** Below this part of the picture, a lost detail does not count: one reflection is normal. */
const LOST = 0.001;

/**
 * The histogram of a picture: how many pixels are dark, medium and bright, for red, green and blue. The colours add up as
 * light does, so the part that all three share is grey. A bar at each end shows the colours that lost their detail.
 *
 * ```js
 * const canvas = new OffscreenCanvas(480, 320), ctx = canvas.getContext("2d");
 * ctx.drawImage(photo, 0, 0, 480, 320);
 * chart.levels = imageLevels(ctx.getImageData(0, 0, 480, 320));
 * ```
 *
 * The chart has a dark field in both themes, because light adds up only on a dark ground. For the distribution of
 * any other data use `<bk-chart-histogram>`. `compact` hides the texts below the chart, for a small copy next to a control.
 *
 * i18n keys: `chartLevels`, `chartShadows`, `chartHighlights`, `chartTooDark`, `chartTooBright`; `label` overrides the name.
 *
 * @csspart field - The dark field with the chart.
 * @csspart end - The bars at an end of the field.
 * @csspart texts - The texts below.
 * @cssprop --bk-chart-levels-height - Height of the field (default 2 × --bk-space-12; compact --bk-space-12).
 * @cssprop --bk-chart-levels-bg - Colour of the field (default --bk-media-backdrop).
 * @cssprop --bk-chart-levels-radius - Corners of the field (default --bk-radius-sm).
 * @cssprop --bk-chart-levels-grid - Colour of the lines at each quarter (default --bk-on-media at 14 %).
 * @cssprop --bk-chart-channel-red - Colour of red (also `-green`, `-blue`).
 * @cssprop --bk-chart-levels-text - Colour of the texts (default --bk-text-muted).
 * @cssprop --bk-chart-levels-lost - Colour of a text that says how much is lost (default --bk-text).
 * @a11y The chart is one image. Its name says what it shows and how much of the picture is too dark or too bright. The texts below are hidden from screen readers.
 * @tag bk-chart-levels
 */
export class BkChartLevels extends BkElement {
  static properties = {
    levels: { type: Object, hasChanged: dataChanged },
    label: {},
    compact: { type: Boolean, reflect: true },
  };

  /** The levels of the picture, from `imageLevels()`. */
  declare levels: ImageLevels | undefined;
  /** Accessible name (default: i18n `chartLevels`). */
  declare label: string | undefined;
  /** A small chart without texts. */
  declare compact: boolean;

  private i18n = new LocalizeController(this);

  constructor() {
    super();
    this.compact = false;
  }

  static styles = [base, css`
    :host { display: block; min-inline-size: 0; --_bk-chart-levels-h: var(--bk-chart-levels-height, calc(2 * var(--bk-space-12))); --_bk-chart-levels-pad: var(--bk-space-1-5); --_bk-chart-levels-end: var(--bk-space-1); }
    :host([compact]) { --_bk-chart-levels-h: var(--bk-chart-levels-height, var(--bk-space-12)); --_bk-chart-levels-pad: var(--bk-space-1); --_bk-chart-levels-end: var(--bk-space-0); }
    /* Dark is left and bright is right, as on every camera: also in a page that reads from right to left. */
    .field { direction: ltr; display: flex; gap: var(--bk-space-0); block-size: var(--_bk-chart-levels-h); padding: var(--_bk-chart-levels-pad); background: var(--bk-chart-levels-bg, var(--bk-media-backdrop)); border-radius: var(--bk-chart-levels-radius, var(--bk-radius-sm)); }
    svg { flex: 1; min-inline-size: 0; block-size: 100%; display: block; isolation: isolate; }
    .line { stroke: var(--bk-chart-levels-grid, color-mix(in oklab, var(--bk-on-media) 14%, transparent)); vector-effect: non-scaling-stroke; }
    .channel { mix-blend-mode: plus-lighter; }
    .edge { fill: none; stroke-opacity: 0.75; vector-effect: non-scaling-stroke; }
    .red { --_bk-chart-levels-c: var(--bk-chart-channel-red); } .green { --_bk-chart-levels-c: var(--bk-chart-channel-green); } .blue { --_bk-chart-levels-c: var(--bk-chart-channel-blue); }
    .channel { fill: var(--_bk-chart-levels-c); }
    .edge { stroke: color-mix(in oklab, var(--_bk-chart-levels-c) 55%, var(--bk-on-media)); }
    .end { display: flex; align-items: end; gap: var(--bk-border-width); flex: none; }
    .bar { inline-size: var(--_bk-chart-levels-end); block-size: 100%; display: flex; align-items: end; background: color-mix(in oklab, var(--bk-on-media) 8%, transparent); }
    .bar i { inline-size: 100%; block-size: max(var(--bk-space-2), calc(var(--_bk-chart-levels-share) * 100%)); background: color-mix(in oklab, var(--_bk-chart-levels-c) 55%, var(--bk-on-media)); }
    .texts { direction: ltr; display: flex; flex-wrap: wrap; justify-content: space-between; column-gap: var(--bk-space-inline); margin-block-start: var(--bk-space-1); font-size: var(--bk-text-xs); line-height: var(--bk-line-height-body); color: var(--bk-chart-levels-text, var(--bk-text-muted)); }
    .lost { color: var(--bk-chart-levels-lost, var(--bk-text)); font-weight: var(--bk-weight-medium); }
    @media (forced-colors: active) { .field { forced-color-adjust: none; } }
  `];

  private plot(l: ImageLevels) {
    // Neighbours count a little, so single full steps make no comb. The tallest step inside the range sets the height.
    const soft = CHANNELS.map((c) => l[c].map((v, i, a) => ((a[i - 1] ?? v) + 2 * v + (a[i + 1] ?? v)) / 4));
    const top = Math.max(1e-9, ...soft.flatMap((a) => (a.length > 8 ? a.slice(2, -2) : a)));
    const path = (a: number[]) => a.map((v, i) => `${i ? "L" : "M"}${((i / Math.max(1, a.length - 1)) * 100).toFixed(2)} ${(100 - Math.min(1, v / top) * 92).toFixed(2)}`).join("");
    const lines = soft.map(path);
    return html`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      ${[25, 50, 75].map((x) => svg`<path class="line" d="M${x} 0V100"></path>`)}
      ${lines.map((d, i) => d ? svg`<path class="channel ${CHANNELS[i]}" d="${d}L100 100H0Z"></path>` : nothing)}
      ${lines.map((d, i) => d ? svg`<path class="edge ${CHANNELS[i]}" d=${d}></path>` : nothing)}</svg>`;
  }

  private end(shares: readonly number[] = [0, 0, 0]) {
    return html`<span class="end" part="end">${CHANNELS.map((c, i) => html`<span class="bar ${c}">${shares[i] > LOST
      ? html`<i style=${styleMap({ "--_bk-chart-levels-share": String(Math.min(1, shares[i])) })}></i>` : nothing}</span>`)}</span>`;
  }

  render() {
    const l = this.levels ?? { red: [], green: [], blue: [] }, locale = this.i18n.locale;
    const percent = new Intl.NumberFormat(locale, { style: "percent", maximumSignificantDigits: 2 });
    const lost = (shares: readonly number[] | undefined, key: "chartTooDark" | "chartTooBright") => {
      const most = Math.max(0, ...(shares ?? []));
      return most > LOST ? chartT(locale, key, { share: percent.format(most) }) : "";
    };
    const low = lost(l.low, "chartTooDark"), high = lost(l.high, "chartTooBright");
    const shadows = chartT(locale, "chartShadows"), highlights = chartT(locale, "chartHighlights");
    const name = [this.label || chartT(locale, "chartLevels"), low && `${shadows}: ${low}`, high && `${highlights}: ${high}`].filter(Boolean).join(". ");
    return html`<div class="field" part="field" role="img" aria-label=${name}>${this.end(l.low)}${this.plot(l)}${this.end(l.high)}</div>
      ${this.compact ? nothing : html`<div class="texts" part="texts" aria-hidden="true"><span class=${low ? "lost" : ""}>${shadows}${low ? ` ${low}` : ""}</span><span class=${high ? "lost" : ""}>${highlights}${high ? ` ${high}` : ""}</span></div>`}`;
  }
}

define("bk-chart-levels", BkChartLevels);

declare global {
  interface HTMLElementTagNameMap { "bk-chart-levels": BkChartLevels; }
}
