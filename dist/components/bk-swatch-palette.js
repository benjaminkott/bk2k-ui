import { css, html } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { scopeRoot } from "../internal/scope.js";
import { base } from "../internal/styles.js";
import { setHostVars } from "../internal/host-vars.js";
import { paletteVars, palettes } from "../palettes.js";
class BkSwatchPalette extends BkElement {
  static properties = {
    palette: { reflect: true },
    colors: { attribute: false }
  };
  /** Decoration: the element hides itself through the internals, so the host has only the attributes of the app. */
  internals = this.attachInternals();
  constructor() {
    super();
    this.internals.ariaHidden = "true";
  }
  static styles = [scopeRoot, base, css`
    :host { display: inline-block; inline-size: var(--bk-swatch-palette-width, var(--bk-space-16)); flex: none; }
    .page {
      display: grid; grid-template-columns: 1fr 2.5fr; gap: var(--bk-space-1); aspect-ratio: 4 / 3; padding: var(--bk-space-1);
      background: var(--bk-bg); border: var(--bk-border-width) solid var(--bk-line); border-radius: var(--bk-swatch-palette-radius, var(--bk-radius-sm));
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
  willUpdate(changed) {
    if (changed.has("palette") || changed.has("colors"))
      setHostVars(this, paletteVars(this.colors ?? (this.palette && palettes[this.palette] ? palettes[this.palette].colors : {}), true));
  }
  render() {
    return html`<div class="page"><div class="side"><i></i><i></i><i></i></div>
      <div class="card"><i></i><i class="short"></i><div class="row"><span class="dot"></span><span class="btn"></span></div></div></div>`;
  }
}
define("bk-swatch-palette", BkSwatchPalette);
export {
  BkSwatchPalette
};
//# sourceMappingURL=bk-swatch-palette.js.map
