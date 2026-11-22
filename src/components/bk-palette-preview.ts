import { LitElement, css, html, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { scopeRoot } from "../internal/scope.js";
import { base } from "../internal/styles.js";
import { applyPalette, palettes, type BaseColors, type PaletteName } from "../palettes.js";

/**
 * A small picture of a palette: a page with a sidebar, a card with text lines, an accent button and
 * a status dot, in the palette's colours and the scheme around it. Decoration: it has no role; name
 * the choice next to it.
 *
 * ```html
 * <bk-palette-preview palette="ocean"></bk-palette-preview>
 * ```
 *
 * The host is a scope root: the palette's base colours re-derive every colour inside it.
 *
 * @tag bk-palette-preview
 * @cssprop --bk-palette-preview-width - Width (default --bk-space-16).
 * @cssprop --bk-palette-preview-radius - Corner radius (default --bk-radius-sm).
 */
export class BkPalettePreview extends LitElement {
  static properties = {
    palette: { reflect: true },
    colors: { attribute: false },
  };

  /** A preset of palettes.ts. */
  declare palette: PaletteName | undefined;
  /** Base colours of your own (win over `palette`). */
  declare colors: Partial<BaseColors> | undefined;

  connectedCallback() {
    super.connectedCallback();
    this.setAttribute("aria-hidden", "true");
  }

  static styles = [scopeRoot, base, css`
    :host { display: inline-block; inline-size: var(--bk-palette-preview-width, var(--bk-space-16)); flex: none; }
    .page {
      display: grid; grid-template-columns: 1fr 2.5fr; gap: var(--bk-space-1); aspect-ratio: 4 / 3; padding: var(--bk-space-1);
      background: var(--bk-bg); border: var(--bk-border-width) solid var(--bk-line); border-radius: var(--bk-palette-preview-radius, var(--bk-radius-sm));
    }
    .side { display: grid; align-content: start; gap: var(--bk-space-1); padding-block-start: var(--bk-space-1); }
    .side i { display: block; block-size: var(--bk-space-1); border-radius: var(--bk-radius-full); background: var(--bk-text-faint); }
    .side i:first-child { background: var(--bk-accent-solid); }
    .card {
      display: grid; align-content: start; gap: var(--bk-space-1); padding: var(--bk-space-1);
      background: var(--bk-surface); border: var(--bk-border-width) solid var(--bk-line); border-radius: var(--bk-radius-xs);
    }
    .card i { display: block; block-size: var(--bk-space-1); border-radius: var(--bk-radius-full); background: var(--bk-text-faint); }
    .card i.short { inline-size: 60%; }
    .row { display: flex; align-items: center; justify-content: space-between; margin-block-start: var(--bk-space-1); }
    .dot { inline-size: var(--bk-space-1-5); block-size: var(--bk-space-1-5); border-radius: var(--bk-radius-full); background: var(--bk-success-solid); }
    .btn { inline-size: 45%; block-size: var(--bk-space-2-5); border-radius: var(--bk-radius-xs); background: var(--bk-accent-fill); }
    @media (forced-colors: active) { .page, .card { border-color: CanvasText; } }
  `];

  protected willUpdate(changed: PropertyValues) {
    if (changed.has("palette") || changed.has("colors")) applyPalette(this.colors ?? (this.palette && palettes[this.palette] ? palettes[this.palette].colors : {}), this);
  }

  render() {
    return html`<div class="page"><div class="side"><i></i><i></i><i></i></div>
      <div class="card"><i></i><i class="short"></i><div class="row"><span class="dot"></span><span class="btn"></span></div></div></div>`;
  }
}

define("bk-palette-preview", BkPalettePreview);

declare global {
  interface HTMLElementTagNameMap { "bk-palette-preview": BkPalettePreview; }
}
