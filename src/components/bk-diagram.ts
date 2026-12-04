import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { unsafeHTML } from "lit/directives/unsafe-html.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { base } from "../internal/styles.js";
import { lightDom } from "../internal/server.js";
import { draw, type DiagramSpec } from "../diagram/draw.js";
import { parse } from "../diagram/parse.js";
import { sized } from "../diagram/sized.js";
import { setRadiusScale, setWords, type Sign } from "../diagram/paint.js";
import { setMeasurer } from "../diagram/text.js";

/** A spec of a diagram: what `parse()` makes of the text. */
export type { DiagramSpec };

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
 * - **The text** stands between the tags, as a `.diagram` file holds it, or in `source` from a script, or in a file
 *   (`src`). An app can write it from its own numbers.
 * - **The styles of the package.** Every colour is a token (`--bk-diagram-*` over the global tokens: text, lines, the
 *   layers, the accent, the meaning tones), so the drawing follows the theme, dark mode, the contrast knob and a band.
 *   The corners follow the radius scale of the app (`--bk-radius-scale`): a rounder or a more angular look gives rounder
 *   or more angular boxes. The text takes the fonts of the app (`--bk-font`, `--bk-font-mono`), and the layout measures
 *   it in those fonts. A new font or a new scale draws the diagram again.
 * - **The drawing scales** with its column, down to the width where its smallest type stands at 9px; a narrower column
 *   scrolls it.
 * - **A text that the grammar refuses** shows the refusal in the place of the drawing, with the part that it names, and
 *   fires `error`.
 *
 * i18n keys: `diagramError`, the meanings of the signs in a legend (`diagramSignYes`, `diagramSignPartly`, … `diagramSignAny`), the marks `diagramNew` and `diagramChanged`.
 *
 * @tag bk-diagram
 * @slot - The text of the diagram (read once, when the element connects).
 * @csspart drawing - The box of the drawing (it scrolls when the column is too narrow).
 * @csspart error - The message of a text that the grammar refuses.
 * @cssprop --bk-diagram-ink - Colour of the text and of the strong lines (default --bk-text).
 * @cssprop --bk-diagram-muted - Colour of quiet text and of the arrows (default --bk-text-muted).
 * @cssprop --bk-diagram-secondary - Colour of the secondary text (default --bk-text-muted).
 * @cssprop --bk-diagram-bg - The ground under a text halo (default --bk-bg).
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
 * @fires error - The text cannot be drawn (`detail.message`). Does not bubble.
 * @a11y The drawing is an `img` named by its `title` and described by its `description`. A refused text is an `alert`.
 */
export class BkDiagram extends LitElement {
  static properties = {
    source: {},
    src: {},
    name: {},
    canvas: {},
    margin: {},
    drawn: { state: true },
    failure: { state: true },
  };

  /** The text of the diagram, for a script. The markup writes it between the tags. */
  declare source: string;
  /** Address of a `.diagram` file. */
  declare src: string | undefined;
  /** The prefix of the ids inside the drawing (default: from the text). Two drawings of one text on a page need two names. */
  declare name: string;
  /** The size of the drawing, `width` or `width,height` in units, over that of the text. */
  declare canvas: string;
  /** The free space on every side, in units, over that of the text. */
  declare margin: string;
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
  }

  static styles = [base, css`
    :host { display: block; min-inline-size: 0; font-family: var(--bk-font); }
    /* It shrinks with its column until its smallest type (13 units) stands at 9px; a narrower column scrolls it. */
    .drawing { display: block; overflow-x: auto; --_bk-diagram-least: calc(var(--_bk-diagram-width, 0px) * 9 / 13); }
    .drawing > svg { display: block; overflow: visible; inline-size: 100%; min-inline-size: var(--_bk-diagram-least); block-size: auto; }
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
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    globalThis.document?.fonts?.removeEventListener("loadingdone", this.redraw);
  }

  /** A font arrived: the text was measured in the fallback; lay the drawing out again. */
  private redraw = () => {
    this.drawn = undefined;
    this.requestUpdate();
  };

  /** The text to draw: `source`, else the file of `src`, else what stands between the tags. */
  get text(): string {
    return dedent(this.source || this.fetched || this.written);
  }

  protected willUpdate(changed: PropertyValues<this>) {
    if (changed.has("src")) void this.load();
    if (changed.has("source") || changed.has("canvas") || changed.has("margin") || changed.has("name")) this.drawn = undefined;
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
    this.dispatchEvent(new CustomEvent("error", { detail: { message } }));
  }

  /** Reads the styles that change the geometry: the fonts (a canvas measures in them) and the radius scale. */
  private takeStyles(): void {
    const probe = document.createElement("span");
    probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none;inline-size:calc(var(--bk-radius-scale, 1) * 1000px);font-family:var(--bk-font-mono)";
    this.renderRoot.appendChild(probe);
    const cs = getComputedStyle(probe);
    setRadiusScale(parseFloat(cs.inlineSize) / 1000);
    const mono = cs.fontFamily;
    probe.remove();
    const sans = getComputedStyle(this).fontFamily;
    this.canvasCtx ??= document.createElement("canvas").getContext("2d");
    const ctx = this.canvasCtx;
    setMeasurer(ctx ? (s, size, face, weight) => {
      ctx.font = `${weight} ${size}px ${face === "mono" ? mono : sans}`;
      return ctx.measureText(s).width;
    } : undefined);
  }

  /** Draws the text: parse, size, lay out in the styles of the page. A refusal becomes the message. */
  private paint() {
    const source = this.text;
    if (!source) return;
    const name = this.name || named(source);
    try {
      this.takeStyles();
      // The words that the drawing writes itself, in the language of the element.
      const signs = ["yes", "partly", "no", "unknown", "dot", "ring", "page", "panel", "both", "form", "bar", "nav", "docheader", "any"] as const;
      const t = this.i18n;
      setWords({
        signs: Object.fromEntries(signs.map((k) => [k, t.t(`diagramSign${k[0].toUpperCase()}${k.slice(1)}` as Parameters<typeof t.t>[0])])) as Partial<Record<Sign, string>>,
        new: t.t("diagramNew"), changed: t.t("diagramChanged"),
      });
      const spec = sized(parse(source), this.canvas, this.margin);
      const { svg, width } = draw(spec, { name });
      this.drawn = { svg, width };
      this.failure = undefined;
    } catch (e) {
      this.drawn = undefined;
      this.fail((e as Error).message.replace(`${name}: `, ""));
    } finally {
      setMeasurer(undefined);
      setRadiusScale(1);
      setWords(undefined);
    }
  }

  protected updated() {
    // The drawing needs the fonts and the knobs of the page: it lays out after the first render, in the browser.
    // After this update, not in it: an update that the element asks for while it updates would render twice.
    if (!this.drawn && !this.failure && this.text) void Promise.resolve().then(() => {
      if (this.drawn || this.failure || !this.isConnected) return;
      this.paint();
      this.requestUpdate();
    });
  }

  render() {
    if (this.failure) return html`<p class="error" part="error" role="alert">${this.i18n.t("diagramError", { message: this.failure })}</p>`;
    if (!this.drawn) return html`<div class="drawing" part="drawing"></div>`;
    return html`<div class="drawing" part="drawing" style="--_bk-diagram-width: ${this.drawn.width}px">${unsafeHTML(this.drawn.svg)}</div>${nothing}`;
  }
}

define("bk-diagram", BkDiagram);

declare global {
  interface HTMLElementTagNameMap { "bk-diagram": BkDiagram; }
}
