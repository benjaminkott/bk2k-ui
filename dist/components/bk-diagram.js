import { css, html, isServer, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { lightDom, resizeObserver } from "../internal/server.js";
import { COLUMN_MARGIN, WIDTH, draw } from "../diagram/draw.js";
import { parse } from "../diagram/parse.js";
import { sized } from "../diagram/sized.js";
import { setRadiusScale, setSpaceScale, setWords } from "../diagram/paint.js";
import { setMeasurer, setTables } from "../diagram/text.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import "./bk-button.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-diagram.js";
import "../icons/set/open-in-full.js";
import "#bk/i18n/parts/en/components/bk-diagram.js";
import "#bk/i18n/parts/de/components/bk-diagram.js";
adoptChartTokens();
const registerDiagramFonts = (metrics) => setTables(metrics);
const named = (source) => {
  let hash = 5381;
  for (let i = 0; i < source.length; i++)
    hash = (hash << 5) + hash + source.charCodeAt(i) >>> 0;
  return `diagram-${hash.toString(36)}`;
};
const dedent = (text) => {
  const lines = text.replace(/\t/g, "  ").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n").trim();
};
const largeParts = new LateLoad(lateParts, "bk-dialog");
class BkDiagram extends BkElement {
  static properties = {
    source: {},
    src: {},
    name: {},
    canvas: {},
    margin: {},
    zoomable: { type: Boolean, reflect: true },
    large: { state: true },
    drawn: { state: true },
    failure: { state: true }
  };
  i18n = new LocalizeController(this);
  /** The text between the tags, read when the element connects. */
  written = "";
  /** The text of the file of `src`. */
  fetched = "";
  canvasCtx;
  constructor() {
    super();
    this.source = "";
    this.name = "";
    this.canvas = "";
    this.margin = "";
    this.zoomable = false;
  }
  static styles = [base, css`
    /* The drawing stands on what is behind it (a card, a band, a dialog): no ground of its own. */
    :host { display: block; min-inline-size: 0; font-family: var(--bk-font); --bk-diagram-canvas: transparent; }
    /* It shrinks with its column until its smallest type (13 units) stands at 9px; a narrower column scrolls it. */
    .drawing { display: block; overflow-x: auto; --_bk-diagram-least: calc(var(--_bk-diagram-width, 0px) * 9 / 13); }
    .drawing > svg { display: block; overflow: visible; inline-size: 100%; min-inline-size: var(--_bk-diagram-least); block-size: auto; }
    /* zoomable: the drawing is a button that opens it large. The ring goes inside: the box can scroll. */
    .zoomable { position: relative; }
    /* A zoomable drawing shrinks with its column and does not scroll: its large view is the dialog. */
    .zoom { cursor: zoom-in; overflow: hidden; --_bk-diagram-least: 0px; }
    .drawing:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    /* The button that opens the drawing large, in its top end corner. */
    .open { position: absolute; inset-block-start: var(--bk-space-1); inset-inline-end: var(--bk-space-1); }
    .large { overflow: visible; }
    /* The fonts of the app over those that the file names for a page without it. */
    svg text { font-family: var(--bk-font); }
    svg text[data-face="mono"] { font-family: var(--bk-font-mono); }
    svg text[font-weight="600"], svg tspan[font-weight="600"] { font-weight: var(--bk-weight-semibold, 600); }
    .error {
      margin: 0; padding: var(--bk-space-4); border: var(--bk-border-width) solid currentColor;
      border-radius: var(--bk-radius-container, var(--bk-radius-md)); color: var(--bk-diagram-error-color, var(--bk-danger-text));
      font-family: var(--bk-font-mono); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); overflow-wrap: anywhere;
    }
    @media (forced-colors: active) { svg text { fill: CanvasText; } }
  `];
  connectedCallback() {
    super.connectedCallback();
    const host = lightDom(this);
    const text = host ? [...host.childNodes].filter((n) => n.nodeType === 3 || n.nodeType === 1).map((n) => n.textContent ?? "").join("") : "";
    if (text.trim())
      this.written = text;
    globalThis.document?.fonts?.addEventListener("loadingdone", this.redraw);
    if (!isServer)
      this.sizes.observe(this);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    globalThis.document?.fonts?.removeEventListener("loadingdone", this.redraw);
    this.sizes.disconnect();
  }
  /** The width of the element in px, in steps of 40, where it is narrower than a drawing of the full width; otherwise 0. */
  narrow = 0;
  /* A drawing of the full width (1200 units) scales down with its element, and its type gets small. An element
     narrower than that lays the drawing out at its own width, so the type keeps its size. The steps of 40 px keep a
     resize from laying it out at each pixel. */
  sizes = resizeObserver(([entry]) => {
    const w = entry?.contentRect.width ?? 0;
    const next = w > 0 && w < WIDTH ? Math.max(480, Math.floor(w / 40) * 40) : 0;
    if (next === this.narrow)
      return;
    this.narrow = next;
    this.drawn = void 0;
    this.failure = void 0;
    this.requestUpdate();
  });
  /** A font loaded: the component measured the text in the fallback font, so it lays out the drawing again. */
  redraw = () => {
    this.drawn = void 0;
    this.requestUpdate();
  };
  /** The text to draw: `source`, otherwise the file of `src`, otherwise the text between the tags. */
  get text() {
    return dedent(this.source || this.fetched || this.written);
  }
  willUpdate(changed) {
    if (changed.has("src"))
      void this.load();
    if (changed.has("source") || changed.has("canvas") || changed.has("margin") || changed.has("name")) {
      this.drawn = void 0;
      this.failure = void 0;
    }
    if (!this.drawn && !this.failure && this.text)
      this.paint();
  }
  async load() {
    if (!this.src) {
      this.fetched = "";
      return;
    }
    try {
      const response = await fetch(this.src);
      if (!response.ok)
        throw new Error(`${response.status} ${response.statusText}`);
      this.fetched = await response.text();
      this.drawn = void 0;
      this.failure = void 0;
    } catch (e) {
      this.fail(e.message);
    }
    this.requestUpdate();
  }
  fail(message) {
    this.failure = message;
    if (!isServer)
      this.dispatchEvent(new CustomEvent("error", { detail: { message } }));
  }
  /** Reads the styles that change the geometry: the fonts and the semibold weight (a canvas measures in them, in the
      same tokens that draw the text) and the radius and spacing scales. */
  takeStyles() {
    const probe = document.createElement("span"), code = document.createElement("span");
    probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;font-family:var(--bk-font);font-weight:var(--bk-weight-semibold, 600);
      margin-inline-start:calc(var(--bk-radius-scale, 1) * 1000px);margin-block-start:calc(var(--bk-space-scale, 1) * 1000px)`;
    code.style.fontFamily = "var(--bk-font-mono)";
    probe.append(code);
    this.renderRoot.appendChild(probe);
    const style = getComputedStyle(probe);
    setRadiusScale(parseFloat(style.marginInlineStart) / 1e3);
    setSpaceScale(parseFloat(style.marginBlockStart) / 1e3);
    const sans = style.fontFamily, semibold = style.fontWeight, mono = getComputedStyle(code).fontFamily;
    probe.remove();
    this.canvasCtx ??= document.createElement("canvas").getContext("2d");
    const ctx = this.canvasCtx;
    setMeasurer(ctx ? (s, size, face, weight) => {
      ctx.font = `${weight === 600 ? semibold : weight} ${size}px ${face === "mono" ? mono : sans}`;
      return ctx.measureText(s).width;
    } : void 0);
  }
  /** Draws the text: parse, size, lay out in the styles of the page. A refusal becomes the message. */
  paint() {
    const source = this.text;
    if (!source)
      return;
    const name = this.name || named(source);
    try {
      if (!isServer)
        this.takeStyles();
      const signs = ["yes", "partly", "no", "unknown", "dot", "ring", "page", "panel", "both", "form", "bar", "nav", "docheader", "any"];
      const t = this.i18n;
      setWords({
        signs: Object.fromEntries(signs.map((k) => [k, t.t(`diagramSign${k[0].toUpperCase()}${k.slice(1)}`)])),
        new: t.t("diagramNew"),
        changed: t.t("diagramChanged")
      });
      const spec = sized(parse(source), this.canvas, this.margin);
      let drawn;
      if (this.narrow && !spec.canvas && !spec.slide) {
        for (const width2 of [this.narrow, Math.floor(this.narrow * 13 / 9 / 40) * 40].filter((w) => w < WIDTH)) {
          try {
            const tried = draw({ ...spec, canvas: { width: width2 }, margin: spec.margin ?? COLUMN_MARGIN }, { name });
            if (tried.width <= this.narrow * 13 / 9) {
              drawn = tried;
              break;
            }
          } catch {
          }
        }
      }
      const { svg, width } = drawn ?? draw(spec, { name });
      this.drawn = { svg, width };
      this.failure = void 0;
    } catch (e) {
      this.drawn = void 0;
      this.fail(e.message.replace(`${name}: `, ""));
    } finally {
      setMeasurer(void 0);
      setRadiusScale(1);
      setSpaceScale(1);
      setWords(void 0);
    }
  }
  /** Opens the drawing in the dialog. It draws the drawing again, with its own ids, so the page has no id twice. */
  async openLarge() {
    if (!this.drawn)
      return;
    const name = `${this.name || named(this.text)}-large`;
    try {
      this.takeStyles();
      this.large = draw(sized(parse(this.text), this.canvas, this.margin), { name }).svg;
    } finally {
      setMeasurer(void 0);
      setRadiusScale(1);
      setSpaceScale(1);
    }
    await largeParts.start();
    await this.updateComplete;
    this.renderRoot.querySelector("bk-dialog")?.show();
  }
  render() {
    if (this.failure)
      return html`<p class="error" part="error" role="alert">${this.i18n.t("diagramError", { message: this.failure })}</p>`;
    if (!this.drawn)
      return html`<div class="drawing" part="drawing"></div>`;
    const style = { "--_bk-diagram-width": `${this.drawn.width}px` };
    if (!this.zoomable)
      return html`<div class="drawing" part="drawing" style=${styleMap(style)} tabindex="0">${unsafeHTML(this.drawn.svg)}</div>`;
    const title = parse(this.text).title;
    return html`<div class="zoomable"><div class="drawing zoom" part="drawing" style=${styleMap(style)} @click=${() => this.openLarge()}>${unsafeHTML(this.drawn.svg)}</div>
        <bk-button class="open" part="open" variant="ghost" size="sm" icon="open-in-full" label=${this.i18n.t("diagramZoom", { title })}
          @click=${() => this.openLarge()}></bk-button></div>
      ${this.large ? html`<bk-dialog size="full" heading=${title} @close=${() => this.large = void 0}>
        <div class="drawing large">${unsafeHTML(this.large)}</div>
      </bk-dialog>` : nothing}`;
  }
}
define("bk-diagram", BkDiagram);
export {
  BkDiagram,
  registerDiagramFonts
};
//# sourceMappingURL=bk-diagram.js.map
