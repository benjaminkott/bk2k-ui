import { LitElement, css, html } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { SlotController } from "../internal/slots.js";
import { base } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-page-footer.js";
import "#bk/i18n/parts/de/components/bk-page-footer.js";
import "#bk/i18n/parts/load/components/bk-page-footer.js";
class BkPageFooter extends LitElement {
  static properties = {
    width: { reflect: true, useDefault: true },
    layer: { reflect: true },
    legalLabel: { attribute: "legal-label" }
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  constructor() {
    super();
    this.width = "default";
    this.legalLabel = "";
  }
  static styles = [base, css`
    :host {
      display: block; --_bk-page-footer-w: var(--bk-page-section-width-default, var(--bk-width-page));
      background: var(--bk-page-footer-bg, var(--_bk-page-footer-bg, transparent));
      border-block-start: var(--bk-page-footer-border, var(--bk-page-section-border, none));
      color: var(--bk-page-footer-fg, var(--bk-text-muted));
      font-size: var(--bk-page-footer-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body);
      /* The ground around the footer: a footer without a background keeps it. */
      --_bk-page-footer-ground: var(--bk-ground);
    }
    :host([width="narrow"]) { --_bk-page-footer-w: var(--bk-page-section-width-narrow, var(--bk-width-narrow)); }
    :host([width="wide"]) { --_bk-page-footer-w: var(--bk-page-section-width-wide, var(--bk-width-wide)); }
    :host([width="full"]) { --_bk-page-footer-w: none; }
    :host([layer="base"]) { --_bk-page-footer-bg: var(--bk-layer-base-bg); }
    :host([layer="sunken"]) { --_bk-page-footer-bg: var(--bk-layer-sunken-band-bg); }
    :host([layer="raised"]) { --_bk-page-footer-bg: var(--bk-layer-raised-bg); }
    .band { --bk-ground: var(--bk-page-footer-bg, var(--_bk-page-footer-bg, var(--_bk-page-footer-ground))); --bk-ground-tint: transparent; }
    /* The width of a bk-page-section: the padding comes on top of the width, so the content lines up with the sections. */
    .inner {
      --_bk-page-footer-pi: var(--bk-page-section-padding-inline, var(--bk-space-6));
      max-width: calc(var(--_bk-page-footer-w) + 2 * var(--_bk-page-footer-pi)); margin-inline: auto; padding-inline: var(--_bk-page-footer-pi);
      container: bk-page-footer / inline-size;
    }
    .top {
      display: grid; align-items: start;
      grid-template-columns: minmax(0, var(--bk-page-footer-brand-width, 2fr)) minmax(0, 3fr);
      gap: var(--bk-page-footer-gap, var(--bk-space-12));
      padding-block: var(--bk-page-footer-padding-block, var(--bk-space-12));
    }
    .top.single { grid-template-columns: minmax(0, 1fr); }
    .brand { display: flex; flex-direction: column; gap: var(--bk-page-footer-brand-gap, var(--bk-space-flow)); min-inline-size: 0; }
    .brand ::slotted(bk-brand) { align-self: flex-start; }
    .columns {
      display: grid; align-items: start;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, var(--bk-page-footer-column-min, 8rem)), 1fr));
      column-gap: var(--bk-page-footer-columns-gap, var(--bk-space-components));
      row-gap: var(--bk-page-footer-columns-row-gap, var(--bk-space-8));
    }
    .legal {
      display: grid; grid-template-columns: auto minmax(0, 1fr) auto; align-items: center;
      column-gap: var(--bk-page-footer-legal-gap, var(--bk-space-components));
      padding-block: var(--bk-page-footer-legal-padding-block, var(--bk-space-6));
      border-block-start: var(--bk-border-width) solid var(--bk-page-footer-line, var(--bk-app-footer-border, var(--bk-line)));
    }
    /* Without the row above it, the legal row is the whole footer: no hairline of its own. */
    .legal.alone { border-block-start: none; }
    .notes, .legal-end nav {
      display: flex; flex-wrap: wrap; align-items: center;
      column-gap: var(--bk-page-footer-legal-links-gap, var(--bk-space-4)); row-gap: var(--bk-space-1);
    }
    .legal-end { grid-column: 3; }
    @container bk-page-footer (max-width: 40rem) {
      .top { grid-template-columns: minmax(0, 1fr); gap: var(--bk-page-footer-gap, var(--bk-space-8)); }
      .legal { grid-template-columns: minmax(0, 1fr); row-gap: var(--bk-page-footer-legal-gap, var(--bk-space-2)); }
      .legal-end { grid-column: auto; }
    }
    @media (forced-colors: active) { :host, .legal { border-color: CanvasText; } }
  `];
  render() {
    const s = this.slots;
    const brand = s.has("brand");
    const columns = s.has("");
    const top = brand || columns;
    const legal = s.has("legal") || s.has("notes") || s.has("legal-end");
    return html`<div class="band"><div class="inner" part="inner">
      <div class="top ${brand && columns ? "" : "single"}" part="top" ?hidden=${!top}>
        <div class="brand" part="brand" ?hidden=${!brand}><slot name="brand"></slot></div>
        <div class="columns" part="columns" ?hidden=${!columns}><slot></slot></div>
      </div>
      <div class="legal ${top ? "" : "alone"}" part="legal" ?hidden=${!legal}>
        <div class="copyright" ?hidden=${!s.has("legal")}><slot name="legal"></slot></div>
        <div class="notes" part="notes" ?hidden=${!s.has("notes")}><slot name="notes"></slot></div>
        <div class="legal-end" ?hidden=${!s.has("legal-end")}>
          <nav part="legal-end" aria-label=${this.legalLabel || this.i18n.t("footerLegal")}><slot name="legal-end"></slot></nav>
        </div>
      </div>
    </div></div>`;
  }
}
define("bk-page-footer", BkPageFooter);
export {
  BkPageFooter
};
//# sourceMappingURL=bk-page-footer.js.map
