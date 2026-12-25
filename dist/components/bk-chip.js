import { LitElement, css, html, nothing } from "lit";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { LocalizeController } from "../i18n.js";
import { emit, emitDetail } from "../internal/events.js";
import { CopyController } from "../internal/clipboard.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { base, focusRing, srOnly, hueStyles, hueSelector } from "../internal/styles.js";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-chip.js";
import "#bk/i18n/parts/de/components/bk-chip.js";
import "#bk/i18n/parts/load/components/bk-chip.js";
import { unwatchSize, watchSize } from "../internal/layout.js";
import { lightDom } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import "../icons/set/check.js";
import "../icons/set/close.js";
import "../icons/set/error.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
import "../icons/set/undo.js";
class BkChip extends LitElement {
  static properties = {
    tone: { reflect: true, useDefault: true },
    hue: { reflect: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    icon: {},
    dot: { type: Boolean, reflect: true },
    removable: { type: Boolean, reflect: true },
    overflow: { reflect: true },
    inline: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    copy: { type: Boolean, reflect: true },
    copyText: { attribute: "copy-text" },
    copyLabel: { attribute: "copy-label" },
    count: {},
    grouped: { state: true },
    lines: { state: true },
    removeLabel: { attribute: "remove-label" },
    removed: { type: Boolean, reflect: true },
    restoreLabel: { attribute: "restore-label" },
    href: {},
    target: {},
    rel: {},
    download: {}
  };
  slots = new SlotController(this);
  links = new LinkController(this);
  clip = new CopyController(this, void 0, (error, text) => emitDetail(this, "copyfailed", { error, text }, true));
  constructor() {
    super();
    this.tone = "neutral";
    this.variant = "soft";
    this.size = "md";
    this.dot = false;
    this.removable = false;
    this.inline = false;
    this.selected = false;
    this.copy = false;
    this.grouped = false;
    this.lines = false;
    this.removeLabel = "";
    this.removed = false;
    this.restoreLabel = "";
  }
  connectedCallback() {
    super.connectedCallback();
    this.grouped = !!this.closest("bk-chip-group");
    if (this.overflow === "wrap")
      watchSize(this, this.readLines);
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    unwatchSize(this, this.readLines);
  }
  /** The padding of `lines` does not change the width, so the number of lines stays the same. */
  readLines = () => {
    const label = this.renderRoot?.querySelector(".label");
    const lines = !!label && label.offsetHeight > 1.5 * parseFloat(getComputedStyle(label).lineHeight);
    return () => {
      this.lines = lines;
    };
  };
  updated(changed) {
    if (!changed.has("overflow"))
      return;
    if (this.overflow === "wrap")
      watchSize(this, this.readLines);
    else {
      unwatchSize(this, this.readLines);
      this.lines = false;
    }
  }
  static styles = [base, focusRing, srOnly, hueStyles, css`
    :host {
      --_bk-chip-fill: initial;
      display: inline-flex; vertical-align: middle; max-width: 100%;
      --_bk-chip-bg: var(--bk-chip-neutral-bg, var(--bk-surface-3)); --_bk-chip-fg: var(--bk-chip-neutral-fg, var(--bk-text-muted));
      --_bk-chip-solid: var(--bk-chip-neutral-solid, var(--bk-text-muted));
      --_bk-chip-on: var(--bk-chip-on, var(--bk-on-solid));
      --_bk-chip-h: var(--bk-chip-height-md, calc(var(--bk-control-md) - var(--bk-space-3)));
      --_bk-chip-px: var(--bk-chip-padding-md, var(--bk-space-2));
      --_bk-chip-fs: var(--bk-text-xs);
      --_bk-chip-tt: var(--bk-chip-transform-md, var(--bk-chip-transform, none));
      --_bk-chip-ls: var(--bk-chip-tracking-md, var(--bk-chip-tracking, 0em));
    }
    :host([size="sm"]) {
      --_bk-chip-h: var(--bk-chip-height-sm, calc(var(--bk-control-sm) - var(--bk-space-2)));
      --_bk-chip-px: var(--bk-chip-padding-sm, var(--bk-space-1-5));
      --_bk-chip-fs: var(--bk-text-2xs);
      --_bk-chip-tt: var(--bk-chip-transform-sm, var(--bk-chip-transform, none));
      --_bk-chip-ls: var(--bk-chip-tracking-sm, var(--bk-chip-tracking, 0em));
    }
    :host([size="lg"]) {
      --_bk-chip-h: var(--bk-chip-height-lg, var(--bk-control-sm));
      --_bk-chip-px: var(--bk-chip-padding-lg, var(--bk-space-2-5));
      --_bk-chip-fs: var(--bk-text-sm);
      --_bk-chip-tt: var(--bk-chip-transform-lg, var(--bk-chip-transform, none));
      --_bk-chip-ls: var(--bk-chip-tracking-lg, var(--bk-chip-tracking, 0em));
    }
    :host([tone="accent"]) { --_bk-chip-bg: var(--bk-chip-accent-bg, var(--bk-accent-soft)); --_bk-chip-fg: var(--bk-chip-accent-fg, var(--bk-accent-text)); --_bk-chip-solid: var(--bk-chip-accent-solid, var(--bk-accent-solid)); --_bk-chip-on: var(--bk-chip-accent-on, var(--bk-on-accent));
      --_bk-chip-fill: var(--bk-chip-accent-fill, linear-gradient(var(--bk-gradient-angle), var(--_bk-chip-solid), color-mix(in oklch, var(--_bk-chip-solid), var(--bk-accent-2-solid) calc(var(--bk-chip-gradient, var(--bk-gradient)) * 100%)))); }
    :host([tone="success"]) { --_bk-chip-bg: var(--bk-chip-success-bg, var(--bk-success-soft)); --_bk-chip-fg: var(--bk-chip-success-fg, var(--bk-success-text)); --_bk-chip-solid: var(--bk-chip-success-solid, var(--bk-success-solid)); }
    :host([tone="warning"]) { --_bk-chip-bg: var(--bk-chip-warning-bg, var(--bk-warning-soft)); --_bk-chip-fg: var(--bk-chip-warning-fg, var(--bk-warning-text)); --_bk-chip-solid: var(--bk-chip-warning-solid, var(--bk-warning-solid)); --_bk-chip-on: var(--bk-chip-warning-on, var(--bk-on-warning)); }
    :host([tone="danger"]) { --_bk-chip-bg: var(--bk-chip-danger-bg, var(--bk-danger-soft)); --_bk-chip-fg: var(--bk-chip-danger-fg, var(--bk-danger-text)); --_bk-chip-solid: var(--bk-chip-danger-solid, var(--bk-danger-solid)); }
    :host([tone="info"]) { --_bk-chip-bg: var(--bk-chip-info-bg, var(--bk-info-soft)); --_bk-chip-fg: var(--bk-chip-info-fg, var(--bk-info-text)); --_bk-chip-solid: var(--bk-chip-info-solid, var(--bk-info-solid)); }
    :host([tone="attention"]) { --_bk-chip-bg: var(--bk-chip-attention-bg, var(--bk-attention-soft)); --_bk-chip-fg: var(--bk-chip-attention-fg, var(--bk-attention-text)); --_bk-chip-solid: var(--bk-chip-attention-solid, var(--bk-attention-solid)); }

    ${hueSelector} { --_bk-chip-bg: var(--_bk-hue-soft); --_bk-chip-fg: var(--_bk-hue-text); --_bk-chip-solid: var(--_bk-hue-solid); --_bk-chip-on: var(--_bk-hue-on); --_bk-chip-fill: initial; }

    /* In a line of text: the host is as high as the line, the box is centred on it and does not make the line higher. */
    :host([inline]) { align-items: center; block-size: 1lh; vertical-align: top; }
    .chip {
      display: inline-flex; align-items: center; gap: var(--bk-chip-gap, var(--bk-space-1)); min-width: 0;
      height: var(--bk-chip-height, var(--_bk-chip-h)); padding: 0 var(--_bk-chip-px);
      border-radius: var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))); border: var(--bk-border-width) solid var(--bk-chip-border, transparent);
      background: var(--_bk-chip-bg); color: var(--_bk-chip-fg);
      font-family: var(--bk-chip-font-family, var(--bk-font));
      font-size: var(--bk-chip-font-size, var(--_bk-chip-fs)); font-weight: var(--bk-chip-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      text-transform: var(--_bk-chip-tt); letter-spacing: var(--_bk-chip-ls);
      line-height: 1; white-space: nowrap;
    }
    :host([variant="solid"]) .chip { background: var(--_bk-chip-fill, var(--_bk-chip-solid)); background-origin: border-box; color: var(--_bk-chip-on); }
    :host([variant="outline"]) .chip { background: transparent; border-color: var(--bk-chip-border, color-mix(in oklab, var(--_bk-chip-fg) 40%, transparent)); }
    :host([variant="dashed"]) .chip { background: transparent; border-style: dashed; border-color: var(--bk-chip-border, color-mix(in oklab, var(--_bk-chip-fg) 60%, transparent)); }
    :host([variant="text"]) .chip { background: transparent; border-color: transparent; padding-inline: var(--bk-chip-text-padding-inline, 0); }
    :host([variant="text"][selected]) .chip { background: transparent; border-color: transparent; }
    :host([variant="text"]) .remove { margin-inline-end: 0; }
    /* Without padding the visible chip can be narrower than --bk-target-min: the hit area of a link or copy chip grows. */
    :host([variant="text"]) .link::after {
      inset-block: min(calc(-1 * var(--bk-border-width)), calc((100% - var(--bk-target-min)) / 2));
      inset-inline: min(calc(-1 * var(--bk-border-width)), calc((100% - var(--bk-target-min)) / 2));
    }
    .end { display: inline-flex; align-items: center; gap: inherit; min-width: 0; }
    .end[hidden] { display: none; }
    .count { color: var(--bk-chip-count-fg, inherit); font-variant-numeric: tabular-nums; }
    button.link { padding: 0; border: 0; background: none; font: inherit; cursor: pointer; }
    :host([selected]) .chip {
      background: var(--bk-chip-selected-bg, var(--bk-accent-soft)); color: var(--bk-chip-selected-fg, var(--bk-accent-text));
      border-color: var(--bk-chip-selected-border, var(--bk-accent-solid));
    }
    /* removed: a muted chip without fill, text struck through. It comes after the variants, so it wins for all of them. */
    :host([removed]) .chip { background: var(--bk-chip-removed-bg, transparent); color: var(--bk-chip-removed-fg, var(--bk-text-muted)); }
    :host([removed][variant="dashed"]) .chip, :host([removed][variant="outline"]) .chip { border-color: var(--bk-chip-border, color-mix(in oklab, var(--bk-chip-removed-fg, var(--bk-text-muted)) 40%, transparent)); }
    :host([removed][selected]) .chip { border-color: var(--bk-chip-border, transparent); }
    :host([removed]) .label, :host([removed]) .count { text-decoration: var(--bk-chip-removed-decoration, line-through); }
    :host([overflow="ellipsis"]), :host([overflow="wrap"]) { min-width: 0; }
    /* href: the link covers the chip; the remove button sits above it. */
    .chip { position: relative; }
    .link { display: inline-flex; align-items: center; gap: inherit; min-width: 0; color: inherit; text-decoration: none; outline: none; }
    .link::after { content: ""; position: absolute; inset: calc(-1 * var(--bk-border-width)); border-radius: inherit; transition: background-color var(--bk-duration-fast); }
    @media (hover: hover) { .link:hover::after { background: var(--bk-chip-hover-bg, var(--bk-hover)); } }
    .link:active::after { background: var(--bk-chip-pressed-bg, var(--bk-pressed)); }
    .chip:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .remove { z-index: 1; }
    @media (forced-colors: active) { .chip:has(.link:focus-visible) { outline-color: Highlight; } }
    /* The clip of the ellipsis reaches past the line box (line-height 1), so ascenders and descenders (g, y, É) stay whole. */
    /* Letter spacing also follows the last letter: the label gives it back, so the text stays centred. */
    .label { overflow: hidden; text-overflow: ellipsis; padding-block: 0.25em; margin-block: -0.25em; margin-inline-end: calc(-1 * var(--_bk-chip-ls)); }
    .dot { width: var(--bk-chip-dot-size, var(--bk-space-1-5)); height: var(--bk-chip-dot-size, var(--bk-space-1-5)); border-radius: 50%; background: currentColor; flex: none; }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: 1.15em; }
    .remove {
      position: relative; display: grid; place-items: center; width: var(--bk-chip-remove-size, var(--bk-icon-sm)); height: var(--bk-chip-remove-size, var(--bk-icon-sm)); margin: 0; margin-inline-end: calc(-1 * var(--bk-space-1)); padding: 0; border: 0;
      border-radius: 50%; background: none; color: inherit; cursor: pointer; color: var(--bk-chip-remove-fg, inherit);
    }
    /* The visible button stays small. The hit area is at least --bk-target-min (WCAG 2.5.8). */
    .remove::before { content: ""; position: absolute; inset: min(calc(-1 * var(--bk-space-1)), calc((100% - var(--bk-target-min)) / 2)); }
    /* wrap: one line is as high as a chip without it. The line is an even number of pixels, so the text stays on whole pixels
       in the even height. The radius stops at half that height: a pill keeps its ends and does not become an oval. The host has
       the same radius for the focus ring of a bk-chip-group. */
    :host([overflow="wrap"]) { border-radius: min(var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))), var(--bk-chip-height, var(--_bk-chip-h)) / 2) !important; }
    :host([overflow="wrap"]) .chip {
      height: auto; min-height: var(--bk-chip-height, var(--_bk-chip-h)); padding-block: calc(var(--bk-space-1) / 2);
      border-radius: min(var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))), var(--bk-chip-height, var(--_bk-chip-h)) / 2);
      white-space: normal; line-height: round(up, var(--bk-line-height-tight), 2px); text-align: start;
    }
    /* More than one line is a small surface: its text keeps the distance of a surface from the edges. */
    :host([overflow="wrap"]) .lines { padding-block: var(--bk-space-1-5); }
    :host([overflow="wrap"]) .label { overflow: visible; overflow-wrap: anywhere; min-width: 0; padding-block: 0; margin-block: 0; }
    :host([overflow="wrap"]) button.link { text-align: inherit; }
    :host([overflow="wrap"][inline]) { block-size: auto; }

    /* media: on a picture. The fill and the text of the media viewer, the same in both themes. It comes after selected and
       removed, so it keeps its fill for them. The tone shows in the dot, mixed towards the light text. */
    :host([variant="media"]) .chip, :host([variant="media"][removed]) .chip {
      background: var(--bk-chip-media-bg, var(--bk-media-backdrop)); color: var(--bk-chip-media-fg, var(--bk-on-media));
      border-color: var(--bk-chip-border, var(--bk-media-line));
    }
    :host([variant="media"][selected]) .chip { border-color: var(--bk-chip-selected-border, var(--bk-accent-solid)); }
    :host([variant="media"][removed]) .chip { color: var(--bk-chip-removed-fg, var(--bk-on-media-muted)); }
    :host([variant="media"]:is([hue], [tone]:not([tone="neutral"]))) .dot { background: color-mix(in oklab, var(--_bk-chip-solid) 70%, var(--bk-on-media)); }
    @media (hover: hover) { :host([variant="media"]) .link:hover::after { background: var(--bk-chip-hover-bg, color-mix(in oklab, var(--bk-on-media) 12%, transparent)); } }
    :host([variant="media"]) .link:active::after { background: var(--bk-chip-pressed-bg, color-mix(in oklab, var(--bk-on-media) 18%, transparent)); }
    /* The focus ring can lie on any picture: a light ring with a dark halo around it. */
    :host([variant="media"]) .chip:has(.link:focus-visible), :host([variant="media"]) .remove:focus-visible { outline-color: var(--bk-on-media); }
    :host([variant="media"]) .chip:has(.link:focus-visible) { box-shadow: 0 0 0 calc(var(--bk-focus-offset) + 2 * var(--bk-focus-width)) var(--bk-media-backdrop); }
    :host([variant="media"]) .remove:focus-visible { outline-offset: 0; }
    :host([variant="media"]:focus-visible) { outline-color: var(--bk-on-media) !important; box-shadow: 0 0 0 calc(var(--bk-focus-offset) + 2 * var(--bk-focus-width)) var(--bk-media-backdrop); }
    @media (forced-colors: active) {
      .chip { border-color: CanvasText; } :host([selected]) .chip { border-color: Highlight; }
      /* The forced colours paint a background as Canvas: without this the dot is gone. */
      .dot, :host([variant="media"]:is([hue], [tone])) .dot { forced-color-adjust: none; background: CanvasText; }
      :host([variant="media"]) .chip:has(.link:focus-visible), :host([variant="media"]) .remove:focus-visible { outline-color: Highlight; }
      :host([variant="media"]:focus-visible) { outline-color: Highlight !important; }
    }
    @media (hover: hover) { .remove:hover { background: color-mix(in oklab, currentColor 15%, transparent); } }
    .remove:active { background: color-mix(in oklab, currentColor 25%, transparent); }
    .remove:focus { outline: none; }
    .remove:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];
  i18n = new LocalizeController(this);
  get restoreName() {
    const item = this.itemText;
    return this.restoreLabel || (item ? this.i18n.t("restoreItem", { item }) : this.i18n.t("restore"));
  }
  get removeName() {
    const item = this.itemText;
    return this.removeLabel || (item ? this.i18n.t("removeItem", { item }) : this.i18n.t("remove"));
  }
  /** The text of the chip: the default slot, without the `start` and `end` slots. */
  slotText(inEnd) {
    const nodes = [...lightDom(this)?.childNodes ?? []].filter((n) => n instanceof Element || n instanceof Text).filter((n) => (n instanceof Element && n.getAttribute("slot") === "end") === inEnd && !(!inEnd && n instanceof Element && n.hasAttribute("slot")));
    return nodes.map((n) => n.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
  }
  get itemText() {
    return this.slotText(false);
  }
  /** Copies `copy-text`, or the text of the chip. Resolves `true` when the copy succeeds. */
  async copyToClipboard(text = this.copyText ?? this.itemText) {
    return this.clip.copy(text);
  }
  renderCopy() {
    const item = [this.itemText, this.count, this.slotText(true)].filter(Boolean).join(" ");
    const plain = (text) => text.replace(/\s+/g, " ").trim().toLowerCase();
    const label = this.copyLabel;
    const name = !label ? this.i18n.t("copyItem", { item }) : plain(label).includes(plain(this.itemText)) ? label : this.i18n.t("copyItemLabel", { label, item: this.itemText });
    const state = this.clip.failed ? this.i18n.t("copyFailed") : this.clip.copied ? this.i18n.t("copied") : "";
    return html`<button class="link" part="copy" type="button" aria-label=${name}
      @click=${() => this.copyToClipboard()}><span class="label"><slot></slot></span></button>${this.count ? html`<span class="count" part="count" aria-hidden="true" @click=${() => this.copyToClipboard()}>${this.count}</span>` : nothing}${this.renderEnd(true)}<span class="sr-only" aria-live="polite">${state}</span>`;
  }
  renderCount() {
    return this.count ? html`<span class="count" part="count">${this.count}</span>` : nothing;
  }
  renderEnd(copy = false) {
    return html`<span class="end" part="end" ?hidden=${!this.slots.has("end")} aria-hidden=${ifDefined(copy ? "true" : void 0)} @click=${copy ? () => this.copyToClipboard() : nothing}><slot name="end"></slot></span>`;
  }
  renderLink() {
    return html`<a class="link" part="link" href=${this.links.href(this.href)} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${ifDefined(this.download)}><span class="label"><slot></slot></span>${this.target === "_blank" ? html`<span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : nothing}</a>`;
  }
  render() {
    return html`<span class="chip ${this.lines ? "lines" : ""}" part="base">
      ${this.dot ? html`<span class="dot"></span>` : nothing}
      ${this.selected ? html`<bk-icon class="check" name="check"></bk-icon>` : nothing}
      <slot name="start">${this.copy && this.clip.failed ? html`<bk-icon name="error"></bk-icon>` : this.copy && this.clip.copied ? html`<bk-icon name="check"></bk-icon>` : this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot>
      ${this.copy ? this.renderCopy() : this.href ? html`${this.renderLink()}${this.renderCount()}${this.renderEnd()}` : html`<span class="label"><slot></slot></span>${this.renderCount()}${this.renderEnd()}`}
      ${this.removed ? html`<span class="sr-only">${this.i18n.t("removed")}</span>` : nothing}
      ${this.removable ? this.removed ? html`<button class="remove focusable" part="remove" type="button" tabindex=${this.grouped ? "-1" : nothing} aria-label=${this.restoreName} title=${this.restoreName}
          @click=${() => emit(this, "restore")}><bk-icon name="undo"></bk-icon></button>` : html`<button class="remove focusable" part="remove" type="button" tabindex=${this.grouped ? "-1" : nothing} aria-label=${this.removeName} title=${this.removeName}
          @click=${() => emit(this, "remove")}><bk-icon name="close"></bk-icon></button>` : nothing}
    </span>`;
  }
}
define("bk-chip", BkChip);
export {
  BkChip
};
//# sourceMappingURL=bk-chip.js.map
