import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/choice-media-B1qrXxeu.js";
import "./chunks/field-DvN_kc6t.js";
import "./chunks/form-control-8bjDarmA.js";
import "./chunks/toggle-control-zxBeukBO.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/anchor-C2IuVVOp.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/label-DmUQDmlB.js";
import "./bk-button.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/refresh-CyjxOvYe.js";
import { a as e, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as a } from "./chunks/if-defined-Jy3ojgpy.js";
import { c, l, t as s } from "./chunks/i18n-PfFKELlG.js";
import { i, t as o } from "./chunks/define-WfZfIn-y.js";
import { r, t as d } from "./chunks/events-CslF_ewR.js";
import { t as f } from "./chunks/link--LWXu_Hm.js";
import { t as p } from "./chunks/slots-BVo3O-Mr.js";
import { t as m } from "./chunks/style-map-BYZZXTL2.js";
import { t as h } from "./chunks/styles-BFPFCrrC.js";
import "./bk-checkbox.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./chunks/bk-picture-BLhBaM7Z.js";
import "./chunks/image-zgX7Vxhn.js";
// dist/i18n/parts/load/components/bk-image-tile.js
l("en", "components/bk-image-tile", {
	openPicture: "Open picture",
	selectItem: "Select {item}",
	selectPicture: "Select picture"
}), c("components/bk-image-tile", { de: () => import("./chunks/bk-image-tile-BiHLMObY.js") });
// dist/components/bk-image-tile.js
var g = class extends t {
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
		selectLabel: { attribute: "select-label" },
		disabled: {
			type: Boolean,
			reflect: !0
		},
		tone: { reflect: !0 }
	};
	slots = new p(this);
	i18n = new s(this);
	links = new f(this);
	hadFocus = !1;
	constructor() {
		super(), this.src = "", this.alt = "", this.fit = "cover", this.loading = "lazy", this.clickable = !1, this.selectable = !1, this.selecting = !1, this.selected = !1, this.disabled = !1;
	}
	static styles = [h, u`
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
	get checkable() {
		return this.selectable || this.selecting;
	}
	get control() {
		return this.renderRoot?.querySelector(".cover") ?? this.renderRoot?.querySelector(".select") ?? null;
	}
	focus(e) {
		let n = this.control;
		n ? n.focus(e) : super.focus(e);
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
	onSelect(e) {
		e.stopPropagation(), this.selected = e.target.checked, d(this, "change");
	}
	onHit() {
		let e = this.renderRoot.querySelector(".select");
		e?.focus({ preventScroll: !0 }), e?.toggle();
	}
	cover(t) {
		if (this.selecting) return n;
		let u = this.slots.has("state") ? "state" : void 0, c = this.selected ? "true" : n;
		return this.href ? e`<a class="cover" part="open" href=${this.disabled ? n : this.links.href(this.href)} role=${this.disabled ? "link" : n} aria-disabled=${this.disabled ? "true" : n}
        target=${a(this.target)} rel=${a(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))} download=${a(this.download)}
        aria-label=${t || this.i18n.t("openPicture")} aria-describedby=${a(u)} aria-current=${c} @click=${this.links.click}></a>` : this.clickable ? e`<button class="cover" part="open" type="button" ?disabled=${this.disabled} aria-label=${t || this.i18n.t("openPicture")}
      aria-describedby=${a(u)} aria-current=${c} @click=${() => r(this, "open")}></button>` : n;
	}
	corner(t, u, a = n) {
		return e`<div class="overlay ${u}" part=${t} ?hidden=${!this.slots.has(t) && a === n}>${a}<slot name=${t}></slot></div>`;
	}
	topEnd() {
		let n = this.slots.has("end"), t = this.slots.has("actions"), u = [...i(this)?.querySelectorAll(":scope > [slot=\"actions\"]:not([hidden])") ?? []], a = u.length > 0 && u.every((e) => e.matches("[data-reveal]:not([data-reveal=\"false\"])"));
		return e`<div class="overlay top end ${a ? "marks-last" : ""}" ?hidden=${!n && !t}>
      <div class="group" part="end" ?hidden=${!n}><slot name="end"></slot></div>
      <div class="group actions" part="actions" ?hidden=${!t}><slot name="actions" @slotchange=${() => this.requestUpdate()}></slot></div>
    </div>`;
	}
	render() {
		let t = this.slots, u = [...i(this)?.querySelectorAll(":scope > [slot=\"caption\"]") ?? []].map((e) => e.textContent ?? "").join(" ").replace(/\s+/g, " ").trim(), a = this.label || u || this.alt, c = this.cover(a), l = (c !== n || this.checkable) && a === this.alt ? "" : this.alt, s = this.checkable ? e`<bk-checkbox class="select ${this.selected || this.selecting || t.has("start") ? "" : "reveal"}" part="select" .checked=${this.selected} ?disabled=${this.disabled}
          aria-label=${this.selectLabel || (a ? this.i18n.t("selectItem", { item: a }) : this.i18n.t("selectPicture"))}
          @input=${(e) => e.stopPropagation()} @change=${this.onSelect}></bk-checkbox>` : n;
		return e`<div class="tile" part="base">
      ${c}
      <div class="media" part="media" style=${m({ "--_bk-image-tile-ratio": this.ratio?.replace(":", "/") || void 0 })}>
        <bk-picture class="picture" part="picture" ratio="1" ?inert=${this.selecting} src=${this.src} alt=${l} fit=${this.fit} loading=${this.loading}><slot></slot><slot name="empty" slot="empty">${t.has("state") ? n : e`<bk-icon name="image"></bk-icon>`}</slot></bk-picture>
        <div class="state" part="state" id="state" ?hidden=${!t.has("state")}><slot name="state"></slot></div>
        <div class="strip" part="bottom" ?hidden=${!t.has("bottom")}><slot name="bottom"></slot></div>
        ${this.corner("start", "top start", s)}
        ${this.topEnd()}
        ${this.corner("bottom-start", "low start")}
        ${this.corner("bottom-end", "low end")}
      </div>
      <div class="caption" part="caption" ?hidden=${!t.has("caption")}><slot name="caption"></slot></div>
      ${this.selecting ? e`<div class="hit" @click=${this.onHit}></div>` : n}
    </div>`;
	}
};
o("bk-image-tile", g);
export { g as BkImageTile };
