import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import { G as e, Q as p, W as n, X as r, _, at as a, c, lt as m, nt as o, q as l, t } from "./base-BHYrK8c5.js";
import { st as d, t as f } from "./common-DByvcmBg.js";
import { g, s, v } from "./state-C5jUTwtS.js";
import { u } from "./parts-wdcVs4U-.js";
import "./bk-picture-BvnblCwB.js";
import "./icons-shared-D12Y9uf9.js";
// dist/internal/late/bk-image-tile.js
var i = { "bk-checkbox": () => import("../bk-checkbox.js") };
// dist/i18n/parts/en/components/bk-image-tile.js
c("en", "components/bk-image-tile", {
	openPicture: "Open picture",
	selectItem: "Select {item}",
	selectPicture: "Select picture"
});
// dist/components/bk-image-tile.js
var h = new u(i, "bk-checkbox"), y = /* @__PURE__ */ new WeakMap(), b = 500, x = 10, S = class c extends r {
	static properties = {
		src: {},
		alt: {},
		ratio: { reflect: !0 },
		fit: {
			reflect: !0,
			useDefault: !0
		},
		loading: {},
		href: {},
		target: {},
		rel: {},
		download: {},
		clickable: {
			type: Boolean,
			reflect: !0
		},
		label: {},
		selectable: {
			type: Boolean,
			reflect: !0
		},
		selecting: {
			type: Boolean,
			reflect: !0
		},
		selected: {
			type: Boolean,
			reflect: !0
		},
		current: {
			type: Boolean,
			reflect: !0
		},
		selectLabel: { attribute: "select-label" },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		tone: { reflect: !0 },
		running: {
			type: Boolean,
			reflect: !0
		},
		statePlacement: {
			attribute: "state-placement",
			reflect: !0,
			useDefault: !0
		}
	};
	children$ = new n(this);
	slots = new e(this);
	i18n = new t(this);
	links = new s(this);
	hadFocus = !1;
	constructor() {
		super(), this.statePlacement = "center", this.src = "", this.alt = "", this.fit = "cover", this.loading = "lazy", this.clickable = !1, this.selectable = !1, this.selecting = !1, this.selected = !1, this.current = !1, this.disabled = !1;
	}
	static styles = [_, m`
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
	renderParts() {
		return this.checkable ? h.start() : void 0;
	}
	get checkable() {
		return this.selectable || this.selecting;
	}
	get control() {
		return this.renderRoot?.querySelector(".cover") ?? this.renderRoot?.querySelector(".select") ?? null;
	}
	focus(e) {
		let p = this.control;
		p ? p.focus(e) : super.focus(e);
	}
	willUpdate(e) {
		this.hasUpdated && e.has("selecting") && (this.hadFocus = this.matches(":focus-within"));
	}
	updated(e) {
		e.has("selecting") && this.hadFocus && (this.hadFocus = !1, this.keepFocus());
	}
	async keepFocus() {
		let e = this.renderRoot.querySelector(".select");
		await e?.updateComplete, this.selecting && e ? e.focus({ preventScroll: !0 }) : e || this.focus({ preventScroll: !0 });
	}
	press;
	held = !1;
	disconnectedCallback() {
		super.disconnectedCallback(), this.endPress();
	}
	onPointerdown(e) {
		this.endPress(), this.held = !1, e.target.closest(".cover") && this.selectable && !this.disabled && e.pointerType === "touch" && e.isPrimary && !this.closest("bk-menu-context") && (this.press = {
			id: e.pointerId,
			x: e.clientX,
			y: e.clientY,
			timer: setTimeout(() => {
				this.press = void 0, this.held = !0, this.choose(!this.selected);
			}, b)
		});
	}
	onPointermove(e) {
		this.press?.id === e.pointerId && Math.hypot(e.clientX - this.press.x, e.clientY - this.press.y) > x && this.endPress();
	}
	endPress = () => {
		clearTimeout(this.press?.timer), this.press = void 0;
	};
	onPointerup() {
		this.endPress(), this.held && setTimeout(() => this.held = !1, 50);
	}
	onContextMenu(e) {
		(this.press || this.held) && e.preventDefault();
	}
	shift = !1;
	beforeClick = {
		handleEvent: (e) => {
			this.held ? (this.held = !1, e.preventDefault(), e.stopPropagation()) : e.shiftKey && (this.shift = !0, setTimeout(() => this.shift = !1));
		},
		capture: !0
	};
	onSelect(e) {
		e.stopPropagation(), this.choose(e.target.checked);
	}
	choose(e) {
		let p = this.parentElement, n = [...p?.children ?? []].filter((e) => e instanceof c && e.checkable && !e.disabled && !e.hidden), r = n.indexOf(y.get(p)), _ = n.indexOf(this), a = this.shift && r >= 0 && n.some((e) => e !== this && e.selected);
		p && y.set(p, this);
		for (let p of a ? n.slice(Math.min(r, _), Math.max(r, _) + 1) : [this]) (p === this || p.selected !== e) && (p.selected = e, g(p, "change"));
	}
	onOpen(e) {
		this.selectable && (e.shiftKey || e.ctrlKey || e.metaKey) ? this.choose(!this.selected) : v(this, "open");
	}
	onHit() {
		let e = this.renderRoot.querySelector(".select");
		e?.focus({ preventScroll: !0 }), e?.toggle();
	}
	cover(e) {
		if (this.selecting) return o;
		let p = this.slots.has("state") ? "state" : void 0, n = this.selected || this.current ? "true" : o;
		return this.href ? a`<a class="cover" part="open" href=${this.disabled ? o : this.links.href(this.href)} role=${this.disabled ? "link" : o} aria-disabled=${this.disabled ? "true" : o}
        target=${d(this.target)} rel=${d(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${d(this.download)}
        aria-label=${e || this.i18n.t("openPicture")} aria-describedby=${d(p)} aria-current=${n} @click=${this.links.click}></a>` : this.clickable ? a`<button class="cover" part="open" type="button" ?disabled=${this.disabled} aria-label=${e || this.i18n.t("openPicture")}
      aria-describedby=${d(p)} aria-current=${n} @click=${this.onOpen}></button>` : o;
	}
	corner(e, p, n = o) {
		return a`<div class="overlay ${p}" part=${e} ?hidden=${!this.slots.has(e) && n === o}>${n}<slot name=${e}></slot></div>`;
	}
	topEnd() {
		let e = this.slots.has("end"), n = this.slots.has("actions"), r = [...p(this)?.querySelectorAll(":scope > [slot=\"actions\"]:not([hidden])") ?? []], _ = r.length > 0 && r.every((e) => e.matches("[data-reveal]:not([data-reveal=\"false\"])"));
		return a`<div class="overlay top end ${_ ? "marks-last" : ""}" ?hidden=${!e && !n}>
      <div class="group" part="end" ?hidden=${!e}><slot name="end"></slot></div>
      <div class="group actions" part="actions" ?hidden=${!n}><slot name="actions" @slotchange=${() => {
			this.children$.changed && this.requestUpdate();
		}}></slot></div>
    </div>`;
	}
	render() {
		let e = this.slots, n = [...p(this)?.querySelectorAll(":scope > [slot=\"caption\"]") ?? []].map((e) => e.textContent ?? "").join(" ").replace(/\s+/g, " ").trim(), r = this.label || n || this.alt, _ = this.cover(r), c = (_ !== o || this.checkable) && r === this.alt ? "" : this.alt, m = !this.selected && !this.selecting, l = this.checkable ? a`<bk-checkbox class="select ${m && !e.has("start") ? "reveal" : ""} ${m && _ !== o ? "rest" : ""}" part="select" .checked=${this.selected} ?disabled=${this.disabled}
          aria-label=${this.selectLabel || (r ? this.i18n.t("selectItem", { item: r }) : this.i18n.t("selectPicture"))}
          @input=${(e) => e.stopPropagation()} @change=${this.onSelect}></bk-checkbox>` : o;
		return a`<div class="tile ${this.checkable ? "checkable" : ""}" part="base" @click=${this.beforeClick} @contextmenu=${this.onContextMenu}
      @pointerdown=${this.onPointerdown} @pointermove=${this.onPointermove} @pointerup=${this.onPointerup} @pointercancel=${this.endPress}>
      ${_}
      <div class="media ${this.src ? "veiled" : ""} ${e.has("state") ? "stated" : ""}" part="media" style=${f({ "--_bk-image-tile-ratio": this.ratio?.replace(":", "/") || void 0 })}>
        <bk-picture class="picture" part="picture" ratio="1" ?inert=${this.selecting} src=${this.src} alt=${c} fit=${this.fit} loading=${this.loading}><slot></slot><slot name="empty" slot="empty">${e.has("state") ? o : a`<bk-icon name="image"></bk-icon>`}</slot></bk-picture>
        <div class="state" part="state" id="state" ?hidden=${!e.has("state")}>${this.running ? a`<span class="sweep"></span>` : o}<slot name="state"></slot></div>
        <div class="strip" part="bottom" ?hidden=${!e.has("bottom")}><slot name="bottom"></slot></div>
        ${this.corner("start", "top start", l)}
        ${this.topEnd()}
        ${this.corner("bottom-start", "low start")}
        ${this.corner("bottom-end", "low end")}
      </div>
      <div class="caption" part="caption" ?hidden=${!e.has("caption")}><slot name="caption"></slot></div>
      ${this.selecting ? a`<div class="hit" @click=${this.onHit}></div>` : o}
    </div>`;
	}
};
l("bk-image-tile", S);
export { S as t };
