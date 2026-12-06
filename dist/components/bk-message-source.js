import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { LinkController, sourceHost } from "../internal/link.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";
import "#bk/i18n/parts/en/components/bk-message-source.js";
import "#bk/i18n/parts/de/components/bk-message-source.js";
import "#bk/i18n/parts/load/components/bk-message-source.js";
import { sourceHost as sourceHost2 } from "../internal/link.js";
class BkMessageSource extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    href: {},
    heading: {},
    host: {},
    index: { type: Number },
    variant: { reflect: true, useDefault: true },
    target: {},
    rel: {},
    download: {}
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals = this.attachInternals();
  links = new LinkController(this);
  constructor() {
    super();
    this.href = "";
    this.heading = "";
    this.variant = "chip";
  }
  connectedCallback() {
    super.connectedCallback();
    this.internals.role = this.parentElement?.getAttribute("role") === "list" ? "listitem" : null;
  }
  static styles = [base, interactive, srOnly, css`
    :host {
      display: inline-flex; min-width: 0; max-inline-size: 100%; vertical-align: middle;
      --_bk-source-gap: var(--bk-message-source-gap, var(--bk-space-1-5));
      --_bk-interactive-hover: var(--bk-message-source-hover-bg, var(--bk-hover));
    }
    :host([variant="row"]) { display: block; }
    a {
      display: inline-flex; align-items: center; gap: var(--_bk-source-gap); min-width: 0; max-inline-size: 100%;
      block-size: var(--bk-message-source-height, var(--bk-target-min));
      padding-inline: var(--bk-message-source-padding-inline, var(--bk-space-2));
      border-radius: var(--bk-message-source-radius, var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))));
      background: var(--bk-message-source-bg, var(--bk-chip-neutral-bg, var(--bk-surface-3)));
      color: var(--bk-message-source-fg, var(--bk-text-muted));
      font-size: var(--bk-message-source-font-size, var(--bk-text-xs)); font-weight: var(--bk-weight-medium); line-height: var(--bk-line-height-tight);
      text-decoration: none;
    }
    @media (hover: hover) { :host(:not([variant="row"])) a:hover { background: color-mix(in oklch, var(--_bk-interactive-hover), var(--bk-message-source-bg, var(--bk-chip-neutral-bg, var(--bk-surface-3)))); color: var(--bk-text); } }
    .index { flex: none; font-variant-numeric: tabular-nums; color: var(--bk-text); }
    .index::after { content: "·" / ""; margin-inline-start: var(--_bk-source-gap); color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    .host, .heading { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
    ::slotted([slot="start"]) { flex: none; --bk-icon-size: var(--bk-icon-sm); }
    .start[hidden] { display: none; }
    .start { display: inline-flex; }

    :host([variant="row"]) a {
      display: grid; grid-template-columns: auto minmax(0, 1fr); align-items: baseline; column-gap: var(--_bk-source-gap); row-gap: var(--bk-space-0);
      block-size: auto; padding: var(--bk-message-source-padding-block, var(--bk-space-1-5)) var(--bk-message-source-padding-inline, var(--bk-space-2));
      border-radius: var(--bk-message-source-radius, var(--bk-radius-row, var(--bk-radius-sm)));
      background: none; color: var(--bk-text); font-size: var(--bk-type-small); font-weight: inherit; line-height: var(--bk-line-height-body);
    }
    :host([variant="row"]) .index { grid-row: 1; color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    :host([variant="row"]) .index::after { content: none; }
    :host([variant="row"]) .main { display: grid; min-width: 0; gap: var(--bk-space-0); }
    :host([variant="row"]) .title { display: flex; align-items: center; gap: var(--_bk-source-gap); min-width: 0; }
    :host([variant="row"]) .heading { color: var(--bk-message-source-heading-fg, var(--bk-accent-text)); font-weight: var(--bk-weight-medium); }
    @media (hover: hover) { :host([variant="row"]) a:hover .heading { text-decoration: underline; } }
    :host([variant="row"]) .host { font-size: var(--bk-text-xs); color: var(--bk-message-source-fg, var(--bk-text-muted)); }
    .excerpt { color: var(--bk-message-source-excerpt-fg, var(--bk-text-muted)); overflow-wrap: anywhere; }
    .excerpt[hidden] { display: none; }
    @media (forced-colors: active) { a { border: var(--bk-border-width) solid LinkText; color: LinkText; } :host([variant="row"]) a { border-color: transparent; } }
  `];
  render() {
    const host = this.host ?? sourceHost(this.href);
    const name = this.heading || host || this.href;
    const label = this.index ? this.i18n.t("sourceN", { index: this.index, name }) : name;
    const row = this.variant === "row";
    const index = this.index ? html`<span class="index" part="index" aria-hidden="true">${this.index}</span>` : nothing;
    const start = html`<span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>`;
    return html`<a class="interactive" part="link" href=${ifDefined(this.links.href(this.href || void 0))} @click=${this.links.click} target=${ifDefined(this.target)} rel=${ifDefined(this.rel)}
      download=${ifDefined(this.download)} title=${row ? nothing : name}>
      ${row ? html`${index}<span class="main"><span class="title">${start}<span class="heading" part="heading"><span class="sr-only">${label}</span><span aria-hidden="true">${name}</span></span></span>
            <span class="host" part="host">${host}</span>
            <span class="excerpt" part="excerpt" ?hidden=${!this.slots.has("")}><slot></slot></span></span>` : html`${index}${start}<span class="host" part="host" aria-hidden="true">${host || name}</span><span class="sr-only">${label}</span>`}
    </a>`;
  }
}
define("bk-message-source", BkMessageSource);
export {
  BkMessageSource,
  sourceHost2 as sourceHost
};
//# sourceMappingURL=bk-message-source.js.map
