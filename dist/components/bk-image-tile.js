import { css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { LocalizeController } from "../i18n.js";
import { define } from "../internal/define.js";
import { emit, emitLifecycle } from "../internal/events.js";
import { LinkController } from "../internal/link.js";
import { lightDom } from "../internal/server.js";
import { SlotController, ChildrenController } from "../internal/slots.js";
import { styleMap } from "../internal/style-map.js";
import { base } from "../internal/styles.js";
import { LateLoad } from "../internal/late.js";
import { lateParts } from "#bk/internal/late/bk-image-tile.js";
import "./bk-icon.js";
import "./bk-picture.js";
import "../icons/set/image.js";
import "#bk/i18n/parts/en/components/bk-image-tile.js";
import "#bk/i18n/parts/de/components/bk-image-tile.js";
const selectParts = new LateLoad(lateParts, "bk-checkbox");
class BkImageTile extends BkElement {
  static properties = {
    src: {},
    alt: {},
    ratio: { reflect: true },
    fit: { reflect: true, useDefault: true },
    loading: {},
    href: {},
    target: {},
    rel: {},
    download: {},
    clickable: { type: Boolean, reflect: true },
    label: {},
    selectable: { type: Boolean, reflect: true },
    selecting: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    selectLabel: { attribute: "select-label" },
    disabled: { type: Boolean, reflect: true },
    tone: { reflect: true }
  };
  children$ = new ChildrenController(this);
  slots = new SlotController(this);
  i18n = new LocalizeController(this);
  links = new LinkController(this);
  /** The focus was in the tile before `selecting` changed: the control with the focus can go away. */
  hadFocus = false;
  constructor() {
    super();
    this.src = "";
    this.alt = "";
    this.fit = "cover";
    this.loading = "lazy";
    this.clickable = false;
    this.selectable = false;
    this.selecting = false;
    this.selected = false;
    this.disabled = false;
  }
  static styles = [base, css`
    :host { display: block; position: relative; isolation: isolate; min-inline-size: 0; --_bk-image-tile-ring-width: var(--bk-image-tile-ring-width, calc(2 * var(--bk-border-width))); }
    .media {
      position: relative; overflow: hidden; aspect-ratio: var(--_bk-image-tile-ratio, var(--bk-image-tile-ratio, 1));
      border-radius: var(--bk-image-tile-radius, var(--bk-radius-container, var(--bk-radius-lg)));
      transition: box-shadow var(--bk-duration-fast) var(--bk-ease);
    }
    .picture {
      position: absolute; inset: 0; --bk-picture-radius: 0px;
      --bk-picture-bg: var(--bk-image-tile-bg, var(--bk-layer-sunken-bg)); --bk-picture-loaded-bg: var(--bk-image-tile-loaded-bg, var(--bk-layer-sunken-bg));
    }
    /* The tile has the ratio: the frame of the picture fills it. */
    .picture::part(frame) { inline-size: 100%; block-size: 100%; }
    :host([disabled]) .picture { opacity: var(--bk-disabled-opacity); }

    /* The tint of the pointer is over the picture. */
    .media::after { content: ""; position: absolute; inset: 0; pointer-events: none; transition: background-color var(--bk-duration-fast); }
    @media (hover: hover) { .tile:has(> :is(.cover, .hit):hover) .media::after { background: var(--bk-image-tile-hover-bg, var(--bk-hover)); } }
    .tile:has(> :is(.cover, .hit):active) .media::after { background: var(--bk-image-tile-pressed-bg, var(--bk-pressed)); }

    :host([tone]) .media { box-shadow: 0 0 0 var(--_bk-image-tile-ring-width) var(--bk-image-tile-tone-ring, var(--_bk-image-tile-tone)); }
    :host([tone="neutral"]) { --_bk-image-tile-tone: var(--bk-neutral-solid); }
    :host([tone="accent"]) { --_bk-image-tile-tone: var(--bk-accent-solid); }
    :host([tone="info"]) { --_bk-image-tile-tone: var(--bk-info-solid); }
    :host([tone="success"]) { --_bk-image-tile-tone: var(--bk-success-solid); }
    :host([tone="warning"]) { --_bk-image-tile-tone: var(--bk-warning-solid); }
    :host([tone="danger"]) { --_bk-image-tile-tone: var(--bk-danger-solid); }
    :host([tone="attention"]) { --_bk-image-tile-tone: var(--bk-attention-solid); }
    :host([selected]) .media { box-shadow: 0 0 0 var(--_bk-image-tile-ring-width) var(--bk-image-tile-selected-ring, var(--bk-accent-solid)); }

    /* The link or the button covers the picture and the caption. It is a sibling of the content. */
    .cover, .hit { position: absolute; inset: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
    .cover { z-index: 1; }
    :host([disabled]) :is(.cover, .hit) { cursor: not-allowed; pointer-events: none; }
    /* While the user selects, a click anywhere is a click on the checkbox. Only the checkbox lies above it. */
    .hit { z-index: 3; }
    /* The ring goes around the picture: around the whole tile it would touch the caption. */
    .cover:focus { outline: none; }
    .tile:has(> .cover:focus-visible) .media { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* The focus ring keeps its distance from the ring of the tile. */
    :host(:is([selected], [tone])) .tile:has(> .cover:focus-visible) .media { outline-offset: calc(var(--bk-focus-offset) + var(--_bk-image-tile-ring-width)); }

    /* What lies on the picture lets the pointer through to the tile, except its controls. */
    .overlay, .strip, .state { position: absolute; z-index: 2; pointer-events: none; }
    .overlay {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-image-tile-overlay-gap, var(--bk-space-1));
      max-inline-size: calc(100% - 2 * var(--bk-image-tile-inset, var(--bk-space-2)));
      --bk-button-ghost-bg: var(--bk-image-tile-plate-bg, var(--bk-media-control-bg)); --bk-button-neutral-text: var(--bk-image-tile-plate-fg, var(--bk-on-media));
    }
    .top { inset-block-start: var(--bk-image-tile-inset, var(--bk-space-2)); }
    .low { inset-block-end: var(--bk-image-tile-inset, var(--bk-space-2)); }
    .start { inset-inline-start: var(--bk-image-tile-inset, var(--bk-space-2)); }
    .end { inset-inline-end: var(--bk-image-tile-inset, var(--bk-space-2)); justify-content: flex-end; }
    /* Buttons that are hidden at rest: the marks are at the edge, and the room of the buttons is before them. */
    .end.marks-last { flex-direction: row-reverse; justify-content: flex-start; }
    /* The marks and the buttons of the top end corner: two groups side by side, the buttons at the very end. */
    .group { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: var(--bk-image-tile-overlay-gap, var(--bk-space-1)); min-inline-size: 0; max-inline-size: 100%; }
    .strip { inset-inline: 0; inset-block-end: 0; --bk-progress-radius: 0px; }
    .actions ::slotted(*),
    :is(.overlay, .strip, .state) ::slotted(:is(a, button, bk-button, bk-link, bk-menu, [data-tile-control])) { pointer-events: auto; }
    .overlay ::slotted(:is(span, bk-icon)) {
      box-sizing: content-box; min-inline-size: 0; padding: var(--bk-space-1) var(--bk-space-1-5); border-radius: var(--bk-radius-sm);
      background: var(--bk-image-tile-plate-bg, var(--bk-media-control-bg)); color: var(--bk-image-tile-plate-fg, var(--bk-on-media)); backdrop-filter: var(--bk-glass);
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight); overflow-wrap: anywhere;
    }
    .overlay ::slotted(bk-icon) { padding: var(--bk-space-1); }

    /* The checkbox is on a small plate, so it reads on any picture. */
    .select { display: inline-flex; pointer-events: auto; padding: var(--bk-space-1); border-radius: var(--bk-radius-sm); background: var(--bk-image-tile-select-bg, var(--bk-layer-overlay-bg)); box-shadow: var(--bk-layer-raised-shadow); }
    /* No line of text is beside the box, so it needs no offset to the middle of one. */
    .select::part(box) { margin-top: 0; }
    /* Written as "hidden, then shown" with positive selectors: a negated state breaks the simulated states of the stories. */
    .select, .actions ::slotted(*) { transition: opacity var(--bk-duration-fast) var(--bk-ease); }
    @media (hover: hover) {
      .select.reveal { opacity: 0; }
      :host(:hover) .select, :host(:focus-within) .select { opacity: 1; }
      .actions ::slotted([data-reveal]:not([data-reveal="false"])) { opacity: 0; }
      :host(:hover) .actions ::slotted([data-reveal]:not([data-reveal="false"])),
      :host(:focus-within) .actions ::slotted([data-reveal]:not([data-reveal="false"])) { opacity: 1; }
    }

    /* The veil is dark in both themes, so its content uses the dark theme. */
    .state {
      inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--bk-space-2); padding: var(--bk-space-3);
      color-scheme: dark; background: var(--bk-image-tile-state-bg, color-mix(in oklab, var(--bk-media-backdrop) 84%, transparent)); color: var(--bk-image-tile-state-fg, var(--bk-on-media));
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); text-align: center; overflow-wrap: anywhere;
    }
    .state ::slotted(*) { max-inline-size: 100%; }
    .state ::slotted(bk-progress:not([variant="ring"])) { inline-size: 100%; }

    /* While the user selects, the tile has one control. */
    :host([selecting]) .top.start { z-index: 4; }
    :host([selecting]) .actions,
    :host([selecting]) :is(.overlay, .strip, .state) ::slotted(:is(a, button, bk-button, bk-link, bk-menu, [data-tile-control])) { visibility: hidden; }

    .caption {
      margin-block-start: var(--bk-image-tile-caption-gap, var(--bk-space-lines)); min-inline-size: 0; overflow-wrap: anywhere;
      color: var(--bk-image-tile-caption-fg, var(--bk-text)); font-size: var(--bk-image-tile-caption-font-size, var(--bk-type-small)); line-height: var(--bk-line-height-body);
    }
    @media (prefers-reduced-motion: reduce) { .media, .media::after, .select, .actions ::slotted(*) { transition: none; } }
    @media (forced-colors: active) {
      /* The border follows the corners of the tile. The one of the picture would be square under them. */
      .media { border: var(--bk-border-width) solid CanvasText; }
      .picture::part(frame) { border: 0; }
      .state { background: Canvas; color: CanvasText; }
      .overlay ::slotted(:is(span, bk-icon)), .select { border: var(--bk-border-width) solid CanvasText; background: Canvas; color: CanvasText; }
      /* A shadow does not show here. */
      :host([selected]) .media { outline: var(--_bk-image-tile-ring-width) solid Highlight; }
    }
  `];
  /** A selectable tile renders with its checkbox. */
  renderParts() {
    return this.checkable ? selectParts.start() : void 0;
  }
  get checkable() {
    return this.selectable || this.selecting;
  }
  /** The control that opens the tile, or its checkbox. */
  get control() {
    return this.renderRoot?.querySelector(".cover") ?? this.renderRoot?.querySelector(".select") ?? null;
  }
  /** Moves the focus to the link or the button of the tile, else to its checkbox. */
  focus(options) {
    const control = this.control;
    if (control)
      control.focus(options);
    else
      super.focus(options);
  }
  willUpdate(changed) {
    if (this.hasUpdated && changed.has("selecting"))
      this.hadFocus = this.matches(":focus-within");
  }
  updated(changed) {
    if (!changed.has("selecting") || !this.hadFocus)
      return;
    this.hadFocus = false;
    this.keepFocus();
  }
  /** While the user selects, the focus is on the checkbox. After that it stays there, or moves to the link or the button. */
  async keepFocus() {
    const box = this.renderRoot.querySelector(".select");
    await box?.updateComplete;
    if (this.selecting && box)
      box.focus({ preventScroll: true });
    else if (!box)
      this.focus({ preventScroll: true });
  }
  onSelect(e) {
    e.stopPropagation();
    this.selected = e.target.checked;
    emit(this, "change");
  }
  /** A click on the tile while the user selects is a click on the checkbox. */
  onHit() {
    const box = this.renderRoot.querySelector(".select");
    box?.focus({ preventScroll: true });
    box?.toggle();
  }
  cover(name) {
    if (this.selecting)
      return nothing;
    const describedBy = this.slots.has("state") ? "state" : void 0;
    const current = this.selected ? "true" : nothing;
    if (this.href) {
      return html`<a class="cover" part="open" href=${this.disabled ? nothing : this.links.href(this.href)} role=${this.disabled ? "link" : nothing} aria-disabled=${this.disabled ? "true" : nothing}
        target=${ifDefined(this.target)} rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${ifDefined(this.download)}
        aria-label=${name || this.i18n.t("openPicture")} aria-describedby=${ifDefined(describedBy)} aria-current=${current} @click=${this.links.click}></a>`;
    }
    if (!this.clickable)
      return nothing;
    return html`<button class="cover" part="open" type="button" ?disabled=${this.disabled} aria-label=${name || this.i18n.t("openPicture")}
      aria-describedby=${ifDefined(describedBy)} aria-current=${current} @click=${() => emitLifecycle(this, "open")}></button>`;
  }
  corner(slot, place, before = nothing) {
    return html`<div class="overlay ${place}" part=${slot} ?hidden=${!this.slots.has(slot) && before === nothing}>${before}<slot name=${slot}></slot></div>`;
  }
  topEnd() {
    const marks = this.slots.has("end");
    const actions = this.slots.has("actions");
    const items = [...lightDom(this)?.querySelectorAll(':scope > [slot="actions"]:not([hidden])') ?? []];
    const reveal = items.length > 0 && items.every((n) => n.matches('[data-reveal]:not([data-reveal="false"])'));
    return html`<div class="overlay top end ${reveal ? "marks-last" : ""}" ?hidden=${!marks && !actions}>
      <div class="group" part="end" ?hidden=${!marks}><slot name="end"></slot></div>
      <div class="group actions" part="actions" ?hidden=${!actions}><slot name="actions" @slotchange=${() => {
      if (this.children$.changed)
        this.requestUpdate();
    }}></slot></div>
    </div>`;
  }
  render() {
    const s = this.slots;
    const caption = [...lightDom(this)?.querySelectorAll(':scope > [slot="caption"]') ?? []].map((n) => n.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
    const name = this.label || caption || this.alt;
    const cover = this.cover(name);
    const alt = (cover !== nothing || this.checkable) && name === this.alt ? "" : this.alt;
    const select = this.checkable ? html`<bk-checkbox class="select ${this.selected || this.selecting || s.has("start") ? "" : "reveal"}" part="select" .checked=${this.selected} ?disabled=${this.disabled}
          aria-label=${this.selectLabel || (name ? this.i18n.t("selectItem", { item: name }) : this.i18n.t("selectPicture"))}
          @input=${(e) => e.stopPropagation()} @change=${this.onSelect}></bk-checkbox>` : nothing;
    return html`<div class="tile" part="base">
      ${cover}
      <div class="media" part="media" style=${styleMap({ "--_bk-image-tile-ratio": this.ratio?.replace(":", "/") || void 0 })}>
        <bk-picture class="picture" part="picture" ratio="1" ?inert=${this.selecting} src=${this.src} alt=${alt} fit=${this.fit} loading=${this.loading}><slot></slot><slot name="empty" slot="empty">${s.has("state") ? nothing : html`<bk-icon name="image"></bk-icon>`}</slot></bk-picture>
        <div class="state" part="state" id="state" ?hidden=${!s.has("state")}><slot name="state"></slot></div>
        <div class="strip" part="bottom" ?hidden=${!s.has("bottom")}><slot name="bottom"></slot></div>
        ${this.corner("start", "top start", select)}
        ${this.topEnd()}
        ${this.corner("bottom-start", "low start")}
        ${this.corner("bottom-end", "low end")}
      </div>
      <div class="caption" part="caption" ?hidden=${!s.has("caption")}><slot name="caption"></slot></div>
      ${this.selecting ? html`<div class="hit" @click=${this.onHit}></div>` : nothing}
    </div>`;
  }
}
define("bk-image-tile", BkImageTile);
export {
  BkImageTile
};
//# sourceMappingURL=bk-image-tile.js.map
