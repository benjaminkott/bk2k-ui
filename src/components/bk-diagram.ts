import { css, html, isServer, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { styleMap } from "../internal/style-map.js";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { lightDom, resizeObserver } from "../internal/server.js";
import { COLUMN_MARGIN, WIDTH, draw, type DiagramSpec } from "../diagram/draw.js";
import { parse } from "../diagram/parse.js";
import { sized } from "../diagram/sized.js";
import { setRadiusScale, setSpaceScale, setWords, type Sign } from "../diagram/paint.js";
import { setMeasurer, setTables } from "../diagram/text.js";
import { adoptChartTokens } from "../charts/chart-tokens.js";
import "./bk-button.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-diagram.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/open-in-full.js";
// end of icons
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-diagram.js";
import "#bk/i18n/parts/de/components/bk-diagram.js";
import "#bk/i18n/parts/load/components/bk-diagram.js";
// end of texts

// The colours of the chart palette (`slot=` on a node): the same tokens as the charts.
adoptChartTokens();

/**
 * The font measures of an app, for the drawings on the server (the browser measures the fonts of the page
 * itself). Write them with `npx bk-diagram --font <sans.woff2> --mono-font <mono.woff2> --metrics fonts.json` and pass
 * the JSON here once, before the server renders. Without them (or with `undefined`) the server measures Inter and
 * JetBrains Mono.
 */
export const registerDiagramFonts = (metrics: Record<string, readonly number[]> | undefined): void => setTables(metrics);

/** A spec of a diagram: what `parse()` makes of the text. */
export type { DiagramSpec };

/** The detail of the `error` event: the reason why the text cannot be drawn. */
export interface DiagramErrorDetail { message: string }

/* A name from the text itself, so two drawings of the same text share their ids and two of different texts do not. */
const named = (source: string): string => {
  let hash = 5381;
  for (let i = 0; i < source.length; i++) hash = ((hash << 5) + hash + source.charCodeAt(i)) >>> 0;
  return `diagram-${hash.toString(36)}`;
};

/* The indent that the whole text shares, gone, so the text can stand indented in the markup. */
const dedent = (text: string): string => {
  const lines = text.replace(/\t/g, "  ").split("\n");
  const indents = lines.filter((l) => l.trim()).map((l) => l.length - l.trimStart().length);
  const cut = indents.length ? Math.min(...indents) : 0;
  return lines.map((l) => l.slice(cut)).join("\n").trim();
};

const largeParts = new LateLoad(lateParts, "bk-dialog");

/**
 * A diagram from the text that describes it: a flow, a sequence, a matrix, tiles, columns, bars and more. The engine is
 * the one of the Soul design system (@typo3/soul-frontend 0.13, MIT); in bk2k-ui it draws in the styles of the package.
 *
 * ```html
 * <bk-diagram>
 *   flow
 *   title "A salary round"
 *   description "The team asks, the budget answers."
 *   team "Team" -> retention "Value retention" -> bonus "Bonus"
 * </bk-diagram>
 * ```
 *
 * - **The text** is between the tags, as a `.diagram` file contains it, or in `source` from a script, or in a file
 *   (`src`). An app can write the text from its own numbers.
 * - **The styles of the package.** Every colour is a token (`--bk-diagram-*` over the global tokens: text, lines, the
 *   layers, the accent, the meaning tones), so the drawing follows the theme, dark mode, the contrast knob and a band.
 *   The corners follow the radius scale of the app (`--bk-radius-scale`): a rounder or a more angular look gives rounder
 *   or more angular boxes. The padding of the boxes and the gaps of a flow follow the spacing scale (`--bk-space-scale`).
 *   A node uses a colour of the package with `slot=1`…`8` (the chart palette, so a node and a series of a chart of the
 *   same thing look the same) or `tone=success|warning|danger|info|attention|accent|neutral`. The text uses the fonts of the app (`--bk-font`, `--bk-font-mono`), and the layout measures
 *   the text in those fonts. A new font or a new scale draws the diagram again.
 * - **The drawing fits its column.** A drawing without a `canvas` lays out at the width of its element, so
 *   its type keeps its size (up to 1200 units; a wider element scales it up). A layout that needs more space lays out
 *   at 13/9 of that width and scales down to it (the smallest type is then 9px). A layout that needs even more space
 *   uses 1200 units, and the column scrolls it.
 * - **A text that the grammar refuses** shows the refusal instead of the drawing, with the part that it names, and
 *   fires `error`.
 *
 * i18n keys: `diagramError`, `diagramZoom` (the name of a `zoomable` drawing), the meanings of the signs in a legend (`diagramSignYes`, `diagramSignPartly`, … `diagramSignAny`), the marks `diagramNew` and `diagramChanged`.
 *
 * @tag bk-diagram
 * @slot - The text of the diagram (read once, when the element connects).
 * @csspart drawing - The box of the drawing (it scrolls when the column is too narrow).
 * @csspart error - The message of a text that the grammar refuses.
 * @csspart open - The button of a `zoomable` drawing that opens it large.
 * @cssprop --bk-diagram-ink - Colour of the text and of the strong lines (default --bk-text).
 * @cssprop --bk-diagram-muted - Colour of quiet text and of the arrows (default --bk-text-muted).
 * @cssprop --bk-diagram-secondary - Colour of the secondary text (default --bk-text-muted).
 * @cssprop --bk-diagram-bg - The ground under a text halo (default --bk-ground: the background of the card, panel, dialog or band that contains the drawing).
 * @cssprop --bk-diagram-tint - The tint over the ground, the halos and the nodes (default --bk-ground-tint: the tint of a card with `tone`, else transparent).
 * @cssprop --bk-diagram-canvas - The ground of the whole drawing (default transparent; a file of the CLI: --bk-diagram-bg).
 * @cssprop --bk-diagram-raised - Background of a box (default --bk-layer-raised-bg).
 * @cssprop --bk-diagram-sunken - Background of a group (default --bk-layer-sunken-bg).
 * @cssprop --bk-diagram-inset - Background of an inset part (default --bk-surface-2).
 * @cssprop --bk-diagram-line - A subtle line (default --bk-line).
 * @cssprop --bk-diagram-line-strong - A strong line (default --bk-line-strong).
 * @cssprop --bk-diagram-accent - The colour of the one emphasis (default --bk-accent-solid).
 * @cssprop --bk-diagram-success - Colour of an ok state (default --bk-success-solid).
 * @cssprop --bk-diagram-warning - Colour of a warning state (default --bk-warning-solid).
 * @cssprop --bk-diagram-danger - Colour of an error state (default --bk-danger-solid).
 * @cssprop --bk-diagram-success-soft - Wash under an ok band (default --bk-success-soft); also `-warning-soft`, `-danger-soft`.
 * @cssprop --bk-diagram-error-color - Colour of the message of a refused text (default --bk-danger-text).
 * @keyboard Escape - Close the dialog of a `zoomable` drawing.
 * @fires {CustomEvent<DiagramErrorDetail>} error - The element fires this event when it cannot draw the text (`detail.message`). The event does not bubble.
 * @a11y The drawing is an `img` with the name from its `title` and the description from its `description`. A refused text is an `alert`.
 */
export class BkDiagram extends BkElement {
  static properties = {
    source: {},
    src: {},
    name: {},
    canvas: {},
    margin: {},
    zoomable: { type: Boolean, reflect: true },
    large: { state: true },
    drawn: { state: true },
    failure: { state: true },
  };

  /** The text of the diagram, for a script. In markup, write the text between the tags. */
  declare source: string;
  /** Address of a `.diagram` file. */
  declare src: string | undefined;
  /** The prefix of the ids inside the drawing (default: from the text). Two drawings of one text on a page need two different prefixes. */
  declare name: string;
  /** The size of the drawing, `width` or `width,height` in units. It has priority over the size in the text. */
  declare canvas: string;
  /** The free space on every side, in units. It has priority over the space in the text. */
  declare margin: string;
  /** A press on the drawing, or on its button "Enlarge the diagram", opens the drawing in a dialog at the width of the window. Use it for a dense drawing in a narrow column. */
  declare zoomable: boolean;
  /** The drawing for the dialog of `zoomable`, with its own ids. */
  private declare large: string | undefined;
  private declare drawn: { svg: string; width: number } | undefined;
  private declare failure: string | undefined;

  private i18n = new LocalizeController(this);
  /** The text between the tags, read when the element connects. */
  private written = "";
  /** The text of the file of `src`. */
  private fetched = "";
  private canvasCtx?: CanvasRenderingContext2D | null;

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
    // The text between the tags, without comments.
    const host = lightDom(this);
    const text = host ? [...host.childNodes].filter((n) => n.nodeType === 3 || n.nodeType === 1).map((n) => n.textContent ?? "").join("") : "";
    if (text.trim()) this.written = text;
    globalThis.document?.fonts?.addEventListener("loadingdone", this.redraw);
    if (!isServer) this.sizes.observe(this);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    globalThis.document?.fonts?.removeEventListener("loadingdone", this.redraw);
    this.sizes.disconnect();
  }

  /** The width of the element in px, in steps of 40, where it is narrower than a drawing of the full width; otherwise 0. */
  private narrow = 0;

  /* A drawing of the full width (1200 units) scales down with its element, and its type gets small. An element
     narrower than that lays the drawing out at its own width, so the type keeps its size. The steps of 40 px keep a
     resize from laying it out at each pixel. */
  private sizes = resizeObserver(([entry]) => {
    const w = entry?.contentRect.width ?? 0;
    const next = w > 0 && w < WIDTH ? Math.max(480, Math.floor(w / 40) * 40) : 0;
    if (next === this.narrow) return;
    this.narrow = next;
    this.drawn = undefined;
    this.failure = undefined;
    this.requestUpdate();
  });

  /** A font loaded: the component measured the text in the fallback font, so it lays out the drawing again. */
  private redraw = () => {
    this.drawn = undefined;
    this.requestUpdate();
  };

  /** The text to draw: `source`, otherwise the file of `src`, otherwise the text between the tags. */
  get text(): string {
    return dedent(this.source || this.fetched || this.written);
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("src")) void this.load();
    if (changed.has("source") || changed.has("canvas") || changed.has("margin") || changed.has("name")) {
      this.drawn = undefined;
      this.failure = undefined;
    }
    // Draws before the render: in the browser with the fonts and the knobs of the page, on the server with the measures
    // of the grammar. So the first paint holds the drawing, and a page from the server shows it before the scripts run.
    if (!this.drawn && !this.failure && this.text) this.paint();
  }

  private async load() {
    if (!this.src) {
      this.fetched = "";
      return;
    }
    try {
      const response = await fetch(this.src);
      if (!response.ok) throw new Error(`${response.status} ${response.statusText}`);
      this.fetched = await response.text();
      this.drawn = undefined;
      this.failure = undefined;
    } catch (e) {
      this.fail((e as Error).message);
    }
    this.requestUpdate();
  }

  private fail(message: string) {
    this.failure = message;
    if (!isServer) this.dispatchEvent(new CustomEvent<DiagramErrorDetail>("error", { detail: { message } }));
  }

  /** Reads the styles that change the geometry: the fonts and the semibold weight (a canvas measures in them, in the
      same tokens that draw the text) and the radius and spacing scales. */
  private takeStyles(): void {
    // One probe with one part for each font: the browser calculates the styles once. A margin needs no layout.
    const probe = document.createElement("span"), code = document.createElement("span");
    probe.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;font-family:var(--bk-font);font-weight:var(--bk-weight-semibold, 600);
      margin-inline-start:calc(var(--bk-radius-scale, 1) * 1000px);margin-block-start:calc(var(--bk-space-scale, 1) * 1000px)`;
    code.style.fontFamily = "var(--bk-font-mono)";
    probe.append(code);
    this.renderRoot.appendChild(probe);
    const style = getComputedStyle(probe);
    setRadiusScale(parseFloat(style.marginInlineStart) / 1000);
    setSpaceScale(parseFloat(style.marginBlockStart) / 1000);
    const sans = style.fontFamily, semibold = style.fontWeight, mono = getComputedStyle(code).fontFamily;
    probe.remove();
    this.canvasCtx ??= document.createElement("canvas").getContext("2d");
    const ctx = this.canvasCtx;
    setMeasurer(ctx ? (s, size, face, weight) => {
      ctx.font = `${weight === 600 ? semibold : weight} ${size}px ${face === "mono" ? mono : sans}`;
      return ctx.measureText(s).width;
    } : undefined);
  }

  /** Draws the text: parse, size, lay out in the styles of the page. A refusal becomes the message. */
  private paint() {
    const source = this.text;
    if (!source) return;
    const name = this.name || named(source);
    try {
      // structure-ok: a canvas measures the text while the diagram takes its form, once for each new text.
      if (!isServer) this.takeStyles();
      // The words that the drawing writes itself, in the language of the element.
      const signs = ["yes", "partly", "no", "unknown", "dot", "ring", "page", "panel", "both", "form", "bar", "nav", "docheader", "any"] as const;
      const t = this.i18n;
      setWords({
        signs: Object.fromEntries(signs.map((k) => [k, t.t(`diagramSign${k[0].toUpperCase()}${k.slice(1)}` as Parameters<typeof t.t>[0])])) as Partial<Record<Sign, string>>,
        new: t.t("diagramNew"), changed: t.t("diagramChanged"),
      });
      const spec = sized(parse(source), this.canvas, this.margin);
      // In a narrow element a drawing without a width of its own lays out narrower. A layout that refuses that width
      // takes the full width, and the drawing scrolls.
      // In an element narrower than the full width, a drawing without a width of its own lays out at the width of the
      // element (its type at its size), else at 13/9 of it (the smallest scale, 9px type). A layout that needs more
      // room at both takes the full width, and the element scrolls it.
      let drawn: { svg: string; width: number } | undefined;
      if (this.narrow && !spec.canvas && !spec.slide) {
        for (const width of [this.narrow, Math.floor((this.narrow * 13) / 9 / 40) * 40].filter((w) => w < WIDTH)) {
          try {
            const tried = draw({ ...spec, canvas: { width }, margin: spec.margin ?? COLUMN_MARGIN }, { name });
            if (tried.width <= (this.narrow * 13) / 9) {
              drawn = tried;
              break;
            }
          } catch {
            // The layout refuses this width: the next one.
          }
        }
      }
      const { svg, width } = drawn ?? draw(spec, { name });
      this.drawn = { svg, width };
      this.failure = undefined;
    } catch (e) {
      this.drawn = undefined;
      this.fail((e as Error).message.replace(`${name}: `, ""));
    } finally {
      setMeasurer(undefined);
      setRadiusScale(1);
      setSpaceScale(1);
      setWords(undefined);
    }
  }

  /** Opens the drawing in the dialog. It draws the drawing again, with its own ids, so the page has no id twice. */
  private async openLarge() {
    if (!this.drawn) return;
    const name = `${this.name || named(this.text)}-large`;
    try {
      this.takeStyles();
      this.large = draw(sized(parse(this.text), this.canvas, this.margin), { name }).svg;
    } finally {
      setMeasurer(undefined);
      setRadiusScale(1);
      setSpaceScale(1);
    }
    await largeParts.start();
    await this.updateComplete;
    this.renderRoot.querySelector<HTMLElement & { show: () => void }>("bk-dialog")?.show();
  }

  render() {
    if (this.failure) return html`<p class="error" part="error" role="alert">${this.i18n.t("diagramError", { message: this.failure })}</p>`;
    if (!this.drawn) return html`<div class="drawing" part="drawing"></div>`;
    const style = { "--_bk-diagram-width": `${this.drawn.width}px` };
    // A drawing that its column cuts scrolls: the keyboard reaches it (Tab, then the arrow keys).
    if (!this.zoomable) return html`<div class="drawing" part="drawing" style=${styleMap(style)} tabindex="0">${unsafeHTML(this.drawn.svg)}</div>`;
    const title = parse(this.text).title;
    // The drawing opens on a press (a pointer); the button in its corner is the way for the keyboard and names the action.
    return html`<div class="zoomable"><div class="drawing zoom" part="drawing" style=${styleMap(style)} @click=${() => this.openLarge()}>${unsafeHTML(this.drawn.svg)}</div>
        <bk-button class="open" part="open" variant="ghost" size="sm" icon="open-in-full" label=${this.i18n.t("diagramZoom", { title })}
          @click=${() => this.openLarge()}></bk-button></div>
      ${this.large ? html`<bk-dialog size="full" heading=${title} @close=${() => (this.large = undefined)}>
        <div class="drawing large">${unsafeHTML(this.large)}</div>
      </bk-dialog>` : nothing}`;
  }
}

define("bk-diagram", BkDiagram);

declare global {
  interface HTMLElementTagNameMap { "bk-diagram": BkDiagram; }
}
