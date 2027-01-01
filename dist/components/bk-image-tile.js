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
const anchors = /* @__PURE__ */ new WeakMap();
const LONG_PRESS = 500, MOVE_TOLERANCE = 10;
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
    current: { type: Boolean, reflect: true },
    selectLabel: { attribute: "select-label" },
    disabled: { type: Boolean, reflect: true },
    tone: { reflect: true },
    running: { type: Boolean, reflect: true },
    statePlacement: { attribute: "state-placement", reflect: true, useDefault: true }
  };
  children$ = new ChildrenController(this);
  slots = new SlotController(this);
  i18n = new LocalizeController(this);
  links = new LinkController(this);
  /** The focus was in the tile before `selecting` changed: the control with the focus can go away. */
  hadFocus = false;
  constructor() {
    super();
    this.statePlacement = "center";
    this.src = "";
    this.alt = "";
    this.fit = "cover";
    this.loading = "lazy";
    this.clickable = false;
    this.selectable = false;
    this.selecting = false;
    this.selected = false;
    this.current = false;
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

    /* On the picture, in the colour of the text with a line of the page inside: it reads on any picture, and it is not the ring of a selected tile. */
    :host([current]) .media::before {
      content: ""; position: absolute; z-index: 1; inset: 0; pointer-events: none; border-radius: inherit;
      border: calc(3 * var(--bk-border-width)) solid var(--bk-image-tile-current-ring, var(--bk-text)); box-shadow: inset 0 0 0 calc(2 * var(--bk-border-width)) var(--bk-bg);
    }

    /* The link or the button covers the picture and the caption. It is a sibling of the content. */
    .cover, .hit { position: absolute; inset: 0; margin: 0; padding: 0; border: 0; background: none; color: inherit; cursor: pointer; }
    .cover { z-index: 1; }
    :host([disabled]) :is(.cover, .hit) { cursor: not-allowed; pointer-events: none; }
    /* Shift with a click selects a range of tiles, not their texts. */
    .checkable { user-select: none; -webkit-touch-callout: none; }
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
    .select { --bk-checkbox-border: var(--bk-image-tile-select-border, var(--bk-text)); display: inline-flex; pointer-events: auto; padding: var(--bk-space-1); border-radius: var(--bk-radius-sm); background: var(--bk-image-tile-select-bg, var(--bk-layer-overlay-bg)); box-shadow: var(--bk-layer-raised-shadow); }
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
    /* A finger has no hover. The checkbox takes no room and no tap until the user selects; a screen reader and a keyboard still reach it. */
    @media (hover: none) { .select.rest:not(:focus-visible) { position: absolute; opacity: 0; pointer-events: none; } }

    /* The picture steps back behind its state: blurred, below a veil that is darker at the text and at the edges. */
    .picture::part(image) { transition: opacity var(--bk-duration) var(--bk-ease), filter calc(2 * var(--bk-duration-slow)) var(--bk-ease), scale calc(2 * var(--bk-duration-slow)) var(--bk-ease); }
    .veiled.stated .picture::part(image) { filter: blur(var(--bk-image-tile-state-blur, var(--bk-space-1))); scale: 1.08; }
    :host([tone="danger"]) .veiled.stated .picture::part(image) { filter: blur(var(--bk-image-tile-state-blur, var(--bk-space-1))) grayscale(1); }
    /* At the lower edge: no blur, and a shade only where the text is. What waits has weak colours, what failed has none. */
    :host([state-placement="bottom"]) .veiled.stated .picture::part(image) { filter: grayscale(0.7) opacity(0.62); scale: none; }
    :host([state-placement="bottom"][running]) .veiled.stated .picture::part(image) { filter: none; }
    :host([state-placement="bottom"][tone="danger"]) .veiled.stated .picture::part(image) { filter: grayscale(1) opacity(0.62); }
    :host([state-placement="bottom"]) .state { flex-flow: row wrap; align-content: flex-end; align-items: center; justify-content: flex-start; gap: var(--bk-space-1) var(--bk-space-2); padding: var(--bk-space-2-5); text-align: start; }
    :host([state-placement="bottom"]) .veiled .state {
      background: var(--bk-image-tile-state-bg, linear-gradient(to top, color-mix(in oklab, var(--bk-media-backdrop) 92%, transparent), color-mix(in oklab, var(--bk-media-backdrop) 80%, transparent) calc(3.5 * var(--bk-type-small) + var(--bk-space-2-5)), transparent calc(7 * var(--bk-type-small) + var(--bk-space-2-5))));
    }
    :host([state-placement="bottom"]) .state ::slotted(:is(span, small)) { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    :host([state-placement="bottom"]) .state ::slotted(span) { flex: 1 1 0; min-inline-size: 40%; }
    :host([state-placement="bottom"]) .state ::slotted(small) { flex: 0 1 auto; }
    /* An error shows its whole text, with the button below it. */
    :host([state-placement="bottom"][tone="danger"]) .state ::slotted(span) { flex: 1 0 100%; white-space: normal; }
    /* The veil fades while the picture comes into focus. */
    .state { transition: opacity calc(2 * var(--bk-duration-slow)) var(--bk-ease), display calc(2 * var(--bk-duration-slow)) allow-discrete; }
    .state[hidden] { opacity: 0; }
    @media (prefers-reduced-motion: reduce) { .picture::part(image), .state { transition: none; } }
    /* The veil is dark in both themes, so its content uses the dark theme. */
    .state {
      inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; gap: var(--bk-space-1); padding: var(--bk-space-2);
      container: bk-image-tile-state / size; overflow: clip;
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); text-align: center; overflow-wrap: anywhere;
    }
    .veiled .state {
      color-scheme: dark; color: var(--bk-image-tile-state-fg, var(--bk-on-media));
      background: var(--bk-image-tile-state-bg, radial-gradient(color-mix(in oklab, var(--bk-media-backdrop) 78%, transparent), color-mix(in oklab, var(--bk-media-backdrop) 73%, transparent), color-mix(in oklab, var(--bk-media-backdrop) 82%, transparent)));
      --bk-progress-accent: var(--bk-accent-text); --bk-progress-track: color-mix(in oklab, var(--bk-on-media) 24%, transparent); --bk-progress-waiting: color-mix(in oklab, var(--bk-on-media) 55%, transparent);
      --bk-progress-value-color: var(--bk-image-tile-state-fg, var(--bk-on-media)); --bk-progress-label-color: var(--bk-image-tile-state-fg, var(--bk-on-media));
    }
    /* Without a picture there is nothing to cover: the state is on the background of the tile, in the theme of the page. */
    .media:not(.veiled) .state { background: var(--bk-image-tile-state-bg, none); color: var(--bk-image-tile-state-fg, var(--bk-text-muted)); --bk-progress-accent: var(--bk-accent-text); }
    /* A slow light over the tile: the work goes on, also while the numbers stay the same. */
    .sweep { position: absolute; inset: 0; overflow: clip; }
    .sweep::before {
      content: ""; position: absolute; inset-block: 0; inset-inline-start: 0; inline-size: 50%;
      background: linear-gradient(90deg, transparent, var(--bk-image-tile-sweep, color-mix(in oklab, var(--bk-on-media) 9%, transparent)), transparent);
      animation: sweep calc(3s * var(--bk-motion, 1)) ease-in-out infinite;
    }
    .media:not(.veiled) .sweep::before { background: linear-gradient(90deg, transparent, var(--bk-image-tile-sweep, var(--bk-hover)), transparent); }
    @keyframes sweep { from { transform: translateX(-120%) skewX(-12deg); } to { transform: translateX(220%) skewX(-12deg); } }
    @media (prefers-reduced-motion: reduce) { .sweep { display: none; } }
    /* The ring and the text use the room of the tile. A small tile shows no second line. */
    .state ::slotted(*) { position: relative; }
    .state ::slotted(bk-progress[variant="ring"]) { --bk-progress-ring-size: round(clamp(var(--bk-space-6), min(44cqmin, 100cqb - var(--_bk-image-tile-lines)), calc(var(--bk-space-16) * 1.25)), 1px); --bk-progress-ring-width: 2.5; --bk-progress-ring-value-size: clamp(0.5rem, calc(var(--bk-progress-ring-size) * 0.27), var(--bk-type-body)); }
    .state ::slotted(small) { font-size: var(--bk-text-xs); font-variant-numeric: tabular-nums; }
    .veiled .state ::slotted(small) { color: color-mix(in oklab, currentColor 88%, transparent); }
    .state ::slotted(bk-icon) { --bk-icon-size: var(--bk-icon-lg); }
    /* The ring leaves the room for the two lines of text under it, also with a large text. A low tile keeps each text on one line. */
    .media { --_bk-image-tile-lines: calc(3.5 * var(--bk-type-small) + 2 * var(--bk-space-1)); }
    @container bk-image-tile-state (block-size < 9rem) { .state ::slotted(:is(span, small)) { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } }
    @container bk-image-tile-state (block-size < 5.5rem) {
      .state ::slotted(small) { display: none; }
      .state ::slotted(bk-icon) { --bk-icon-size: var(--bk-icon-md); }
      .state ::slotted(bk-progress[variant="ring"]) { --_bk-image-tile-lines: calc(1.75 * var(--bk-type-small) + var(--bk-space-1)); }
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
      .state, .veiled .state { background: Canvas; color: CanvasText; }
      .sweep { display: none; }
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
  press;
  /** A long press selected the tile: the click of the same finger does nothing more. */
  held = false;
  disconnectedCallback() {
    super.disconnectedCallback();
    this.endPress();
  }
  onPointerdown(e) {
    this.endPress();
    this.held = false;
    const cover = e.target.closest(".cover");
    if (!cover || !this.selectable || this.disabled || e.pointerType !== "touch" || !e.isPrimary || this.closest("bk-menu-context"))
      return;
    this.press = { id: e.pointerId, x: e.clientX, y: e.clientY, timer: setTimeout(() => {
      this.press = void 0;
      this.held = true;
      this.choose(!this.selected);
    }, LONG_PRESS) };
  }
  onPointermove(e) {
    if (this.press?.id === e.pointerId && Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) > MOVE_TOLERANCE)
      this.endPress();
  }
  endPress = () => {
    clearTimeout(this.press?.timer);
    this.press = void 0;
  };
  /** The finger lifts: its click, if the browser fires one, comes directly after. */
  onPointerup() {
    this.endPress();
    if (this.held)
      setTimeout(() => this.held = false, 50);
  }
  /** The menu of the browser for a link does not cover the tiles while a finger selects. */
  onContextMenu(e) {
    if (this.press || this.held)
      e.preventDefault();
  }
  /** Shift was down in the click: the `change` of the checkbox does not say so. */
  shift = false;
  beforeClick = {
    handleEvent: (e) => {
      if (this.held) {
        this.held = false;
        e.preventDefault();
        e.stopPropagation();
        return;
      }
      if (!e.shiftKey)
        return;
      this.shift = true;
      setTimeout(() => this.shift = false);
    },
    capture: true
  };
  onSelect(e) {
    e.stopPropagation();
    this.choose(e.target.checked);
  }
  choose(selected) {
    const parent = this.parentElement, tiles = [...parent?.children ?? []].filter((t) => t instanceof BkImageTile && t.checkable && !t.disabled && !t.hidden);
    const from = tiles.indexOf(anchors.get(parent)), to = tiles.indexOf(this), ranges = this.shift && from >= 0 && tiles.some((t) => t !== this && t.selected);
    if (parent)
      anchors.set(parent, this);
    for (const tile of ranges ? tiles.slice(Math.min(from, to), Math.max(from, to) + 1) : [this]) {
      if (tile !== this && tile.selected === selected)
        continue;
      tile.selected = selected;
      emit(tile, "change");
    }
  }
  /** Shift, Ctrl or ⌘ with a click on a button tile selects it, as in a file manager. A link keeps what the browser does with these keys. */
  onOpen(e) {
    if (this.selectable && (e.shiftKey || e.ctrlKey || e.metaKey))
      this.choose(!this.selected);
    else
      emitLifecycle(this, "open");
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
    const current = this.selected || this.current ? "true" : nothing;
    if (this.href) {
      return html`<a class="cover" part="open" href=${this.disabled ? nothing : this.links.href(this.href)} role=${this.disabled ? "link" : nothing} aria-disabled=${this.disabled ? "true" : nothing}
        target=${ifDefined(this.target)} rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${ifDefined(this.download)}
        aria-label=${name || this.i18n.t("openPicture")} aria-describedby=${ifDefined(describedBy)} aria-current=${current} @click=${this.links.click}></a>`;
    }
    if (!this.clickable)
      return nothing;
    return html`<button class="cover" part="open" type="button" ?disabled=${this.disabled} aria-label=${name || this.i18n.t("openPicture")}
      aria-describedby=${ifDefined(describedBy)} aria-current=${current} @click=${this.onOpen}></button>`;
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
    const atRest = !this.selected && !this.selecting;
    const select = this.checkable ? html`<bk-checkbox class="select ${atRest && !s.has("start") ? "reveal" : ""} ${atRest && cover !== nothing ? "rest" : ""}" part="select" .checked=${this.selected} ?disabled=${this.disabled}
          aria-label=${this.selectLabel || (name ? this.i18n.t("selectItem", { item: name }) : this.i18n.t("selectPicture"))}
          @input=${(e) => e.stopPropagation()} @change=${this.onSelect}></bk-checkbox>` : nothing;
    return html`<div class="tile ${this.checkable ? "checkable" : ""}" part="base" @click=${this.beforeClick} @contextmenu=${this.onContextMenu}
      @pointerdown=${this.onPointerdown} @pointermove=${this.onPointermove} @pointerup=${this.onPointerup} @pointercancel=${this.endPress}>
      ${cover}
      <div class="media ${this.src ? "veiled" : ""} ${s.has("state") ? "stated" : ""}" part="media" style=${styleMap({ "--_bk-image-tile-ratio": this.ratio?.replace(":", "/") || void 0 })}>
        <bk-picture class="picture" part="picture" ratio="1" ?inert=${this.selecting} src=${this.src} alt=${alt} fit=${this.fit} loading=${this.loading}><slot></slot><slot name="empty" slot="empty">${s.has("state") ? nothing : html`<bk-icon name="image"></bk-icon>`}</slot></bk-picture>
        <div class="state" part="state" id="state" ?hidden=${!s.has("state")}>${this.running ? html`<span class="sweep"></span>` : nothing}<slot name="state"></slot></div>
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
