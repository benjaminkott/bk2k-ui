import "./chunks/tokens-yUStV4Ic.js";
import "./chunks/command-DroMwB4P.js";
import "./chunks/announcer-ChnNRclB.js";
import "./chunks/slots-Cd1uug7b.js";
import "./chunks/state-CaskPMOf.js";
import "./chunks/scope-fis4cw54.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/bk-icon-C2e-ppTw.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-HQYLQhYW.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/layout-DFw2MQFo.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/drag-indicator-DBBsHP0I.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/repeat-DbhVnEkP.js";
import "./chunks/scroll-edges-Dpcgj097.js";
import "./chunks/scroll-CM_RS1CY.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/pan-zoom-D7GMnZgj.js";
import "./chunks/actual-size-JYH1eeKD.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/chevron-left-C4-IZ6bC.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/chevron-up-Cil0Rrnh.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/fit-screen-C2TIffPk.js";
import "./chunks/zoom-in-DPmFJKxj.js";
import "./chunks/zoom-out-C80mafKo.js";
import { a as e, t, u } from "./chunks/lit-CE6ENMV5.js";
import { i } from "./chunks/anchor-C2IuVVOp.js";
import { t as o } from "./chunks/define-C1_30Ewy.js";
import { c, l, t as s } from "./chunks/i18n-PfFKELlG.js";
import { n, r } from "./chunks/events-CslF_ewR.js";
import { t as a } from "./chunks/light-styles-mJ1Tgbv6.js";
import { t as d } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-dialog-CT-g3zNq.js";
import "./bk-button.js";
import "./bk-image-viewer.js";
import "./chunks/close-Bk0WdZF6.js";
// dist/i18n/parts/load/components/bk-lightbox.js
l("en", "components/bk-lightbox", {
	close: "Close",
	details: "Details",
	dialog: "Dialog",
	imageViewer: "Image viewer"
}), c("components/bk-lightbox", { de: () => import("./chunks/bk-lightbox-DxX8puYM.js") });
// dist/components/bk-lightbox.js
var f = u`
  @layer bk.components {
    bk-lightbox > :is(a, button):not([slot]):has(> img) {
      display: block; padding: 0; border: 0; background: none; overflow: hidden;
      aspect-ratio: auto; block-size: auto; inline-size: auto; max-inline-size: 100%;
    }
    bk-lightbox > figure:not([slot]):has(> img) { display: grid; align-content: start; gap: var(--bk-lightbox-caption-gap, var(--bk-space-1)); }
    bk-lightbox > :is(a, button, figure):not([slot]) > img {
      display: block; inline-size: 100%; block-size: auto; object-fit: cover;
      aspect-ratio: var(--bk-lightbox-thumb-aspect, 1);
      border-radius: var(--bk-lightbox-thumb-radius, var(--bk-radius-md));
      background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      transition: opacity var(--bk-duration-fast) var(--bk-ease);
    }
    bk-lightbox[variant="strip"] > :is(a, button, figure):not([slot]) > img {
      inline-size: auto; max-inline-size: 100%; block-size: var(--bk-lightbox-thumb-height, 72px);
      aspect-ratio: var(--bk-lightbox-thumb-aspect, auto);
    }
    @media (hover: hover) { bk-lightbox > :is(a, button, figure):not([slot]):hover > img { opacity: 0.88; } }
    bk-lightbox > :is(a, button, figure):not([slot]):active > img { opacity: 0.8; }
  }
`, p = class extends t {
	static properties = {
		open: {
			type: Boolean,
			reflect: !0
		},
		index: { type: Number },
		items: { attribute: !1 },
		filmstrip: {
			type: Boolean,
			reflect: !0
		},
		loop: {
			type: Boolean,
			reflect: !0
		},
		pageable: {
			type: Boolean,
			reflect: !0
		},
		first: {
			type: Boolean,
			reflect: !0
		},
		last: {
			type: Boolean,
			reflect: !0
		},
		position: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		total: {
			type: Number,
			reflect: !0,
			useDefault: !0
		},
		variant: {
			reflect: !0,
			useDefault: !0
		},
		label: {},
		closeLabel: { attribute: "close-label" },
		prevLabel: { attribute: "prev-label" },
		nextLabel: { attribute: "next-label" },
		zoomInLabel: { attribute: "zoom-in-label" },
		zoomOutLabel: { attribute: "zoom-out-label" },
		fitLabel: { attribute: "fit-label" },
		actualSizeLabel: { attribute: "actual-size-label" },
		errorLabel: { attribute: "error-label" },
		detailsLabel: { attribute: "details-label" },
		view: { state: !0 }
	};
	opener = null;
	loaded = "";
	i18n = new s(this);
	constructor() {
		super(), this.open = !1, this.index = 0, this.items = [], this.filmstrip = !1, this.loop = !1, this.pageable = !1, this.first = !1, this.last = !1, this.position = 0, this.total = 0, this.variant = "grid", this.label = "", this.closeLabel = "", this.prevLabel = "", this.nextLabel = "", this.zoomInLabel = "", this.zoomOutLabel = "", this.fitLabel = "", this.actualSizeLabel = "", this.errorLabel = "", this.detailsLabel = "", this.view = [], this.addEventListener("click", this.onGalleryClick), this.addEventListener("keydown", this.onGalleryKey);
	}
	connectedCallback() {
		super.connectedCallback(), a(this, f);
	}
	static styles = [d, u`
    :host { display: block; }

    /* Gallery: the slotted thumbnails in a grid */
    .gallery {
      display: grid; gap: var(--bk-lightbox-gap, var(--bk-space-2));
      grid-template-columns: repeat(auto-fill, minmax(min(var(--bk-lightbox-thumb-size, 160px), 100%), 1fr));
    }
    slot:not([name])::slotted(*) { margin: 0; min-width: 0; cursor: zoom-in; border-radius: var(--bk-lightbox-thumb-radius, var(--bk-radius-md)); }
    slot:not([name])::slotted(img) {
      display: block; width: 100%; height: auto; object-fit: cover;
      aspect-ratio: var(--bk-lightbox-thumb-aspect, 1);
      background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      transition: opacity var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { slot:not([name])::slotted(img:hover) { opacity: 0.88; } }
    slot:not([name])::slotted(img:active) { opacity: 0.8; }
    /* Strip: a wrapping row at one height, each thumbnail as wide as its aspect. */
    :host([variant="strip"]) .gallery { display: flex; flex-wrap: wrap; align-items: flex-start; }
    :host([variant="strip"]) slot:not([name])::slotted(img), :host([variant="strip"]) slot:not([name])::slotted([data-index]) {
      inline-size: auto; max-inline-size: 100%; block-size: var(--bk-lightbox-thumb-height, 72px);
      aspect-ratio: var(--bk-lightbox-thumb-aspect, auto);
    }
    /* The tile has no aspect of its own: square, unless the thumbnails have one. */
    :host([variant="strip"]) slot:not([name])::slotted([data-index]) { aspect-ratio: var(--bk-lightbox-thumb-aspect, 1); }
    /* A "+5" tile: the size of a thumbnail, its count in the middle. */
    slot:not([name])::slotted([data-index]) {
      display: grid; place-items: center; aspect-ratio: var(--bk-lightbox-thumb-aspect, 1); padding: 0;
      border: var(--bk-border-width) solid var(--bk-line); background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      color: var(--bk-text-muted); font: inherit; font-weight: var(--bk-weight-semibold);
    }
    @media (hover: hover) { slot:not([name])::slotted([data-index]:hover) { background: linear-gradient(var(--bk-hover), var(--bk-hover)), var(--bk-lightbox-thumb-bg, var(--bk-surface-2)); } }
    slot:not([name])::slotted(:focus) { outline: none; }
    slot:not([name])::slotted(:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

    /* The viewer fills the whole viewport; its own background is the media backdrop. */
    bk-dialog {
      --bk-dialog-width: 100vw;
      --bk-dialog-max-width: 100vw;
      --bk-dialog-height: 100dvh;
      --bk-dialog-max-height: 100dvh;
      --bk-dialog-margin: 0;
      --bk-dialog-radius: 0;
      --bk-dialog-border: 0;
      --bk-dialog-shadow: none;
      --bk-dialog-bg: transparent;
      --bk-dialog-backdrop: transparent;
      --bk-dialog-backdrop-filter: var(--bk-lightbox-blur, var(--bk-glass));
    }
    /* Full screen, the toolbar runs along the top edge of the window. In an installed app whose window
       controls sit over the page (window controls overlay: a PWA, Electron's titleBarOverlay) it keeps
       clear of them and is as tall as the title bar area at least, like the header of bk-shell-app. Both
       sides keep the same room, so the zoom tools stay in the middle of the window.
       Elsewhere the env() values are unset, so nothing changes. */
    bk-image-viewer::part(toolbar) {
      min-block-size: env(titlebar-area-height, 0px);
      /* The band is as tall as the title bar area: 0 in a browser tab. */
      background: linear-gradient(var(--bk-lightbox-titlebar-bg, var(--bk-media-backdrop)) 0 0) top / 100% env(titlebar-area-height, 0px) no-repeat;
      padding-inline: max(var(--bk-image-viewer-padding, var(--bk-space-3)), var(--bk-safe-start), var(--bk-safe-end), env(titlebar-area-x, 0px), calc(100vw - env(titlebar-area-x, 0px) - env(titlebar-area-width, 100vw)));
      padding-block-start: max(var(--bk-image-viewer-padding, var(--bk-space-3)), var(--bk-safe-top));
    }
    /* Safe areas: the caption, the filmstrip and the arrows keep clear of a notch and the home bar. */
    bk-image-viewer::part(caption), bk-image-viewer::part(filmstrip) { margin-block-end: var(--bk-safe-bottom); }
    bk-image-viewer::part(nav) { margin-inline: max(var(--bk-safe-start), var(--bk-safe-end)); }
    /* The image starts under the title bar: the window controls never lie over it. */
    bk-image-viewer::part(stage) { inset-block-start: env(titlebar-area-height, 0px); }
    /* The details keep clear of the safe areas. They start under the toolbar, so the title bar is never over them. */
    bk-image-viewer::part(details) {
      padding-block-end: calc(var(--bk-image-viewer-details-padding, var(--bk-padding-container, var(--bk-space-4))) + var(--bk-safe-bottom));
      padding-inline: max(var(--bk-image-viewer-details-padding, var(--bk-padding-container, var(--bk-space-4))), var(--bk-safe-start), var(--bk-safe-end));
      /* The full-screen tokens of the viewer's own dialog are not for a dialog of the app in the details. */
      --bk-dialog-width: initial; --bk-dialog-max-width: initial; --bk-dialog-height: initial; --bk-dialog-max-height: initial;
      --bk-dialog-margin: initial; --bk-dialog-radius: initial; --bk-dialog-border: initial; --bk-dialog-shadow: initial;
      --bk-dialog-bg: initial; --bk-dialog-backdrop: initial; --bk-dialog-backdrop-filter: initial;
    }
    /* The close button and the slotted actions sit in the viewer's toolbar and look like its controls. */
    .close, ::slotted([slot="actions"]) {
      --bk-button-ghost-bg: var(--bk-image-viewer-control-bg, var(--bk-media-control-bg));
      --bk-button-neutral-text: var(--bk-image-viewer-control-fg, var(--bk-image-viewer-fg, var(--bk-on-media)));
      --bk-button-neutral-tint: var(--bk-image-viewer-control-hover, var(--bk-hover));
      --bk-button-height-lg: var(--bk-image-viewer-control-size, var(--bk-control-lg));
      --bk-button-radius: var(--bk-image-viewer-control-radius, var(--bk-radius-control, var(--bk-radius-md)));
      --bk-button-icon-size: var(--bk-icon-lg);
    }
  `];
	get dialogEl() {
		return this.renderRoot?.querySelector("bk-dialog") ?? null;
	}
	get current() {
		return (this.view.length ? this.view : this.items)[this.index];
	}
	get viewer() {
		return this.renderRoot?.querySelector("bk-image-viewer") ?? null;
	}
	get naturalWidth() {
		return this.open ? this.viewer?.naturalWidth ?? 0 : 0;
	}
	get naturalHeight() {
		return this.open ? this.viewer?.naturalHeight ?? 0 : 0;
	}
	show(e = this.index) {
		this.index = e, this.open = !0;
	}
	close() {
		this.open = !1;
	}
	previous() {
		this.viewer?.previous();
	}
	next() {
		this.viewer?.next();
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await this.dialogEl?.updateComplete, await this.viewer?.updateComplete, e;
	}
	galleryElements() {
		return [...this.children].filter((e) => e instanceof HTMLElement && !e.slot && (e instanceof HTMLImageElement || !!e.querySelector("img") || "index" in e.dataset));
	}
	readGallery() {
		return this.galleryElements().filter((e) => !("index" in e.dataset)).map((e) => {
			let t = e instanceof HTMLImageElement ? e : e.querySelector("img"), u = t.currentSrc || t.src, i = e instanceof HTMLAnchorElement ? e.href : "", o = e.dataset.caption ?? t.dataset.caption ?? e.querySelector("figcaption")?.textContent?.trim() ?? "", c = Number(e.dataset.width ?? t.dataset.width) || void 0, l = Number(e.dataset.height ?? t.dataset.height) || void 0;
			return {
				src: u,
				alt: t.alt,
				caption: o,
				full: e.dataset.full || t.dataset.full || i || u,
				width: c,
				height: l
			};
		});
	}
	onSlotChange() {
		for (let e of this.galleryElements()) {
			let t = e instanceof HTMLAnchorElement ? e : null;
			if (t) {
				t.hasAttribute("aria-haspopup") || t.setAttribute("aria-haspopup", "dialog");
				continue;
			}
			let u = e instanceof HTMLImageElement ? e : e.querySelector("a[href], button, [tabindex]") ? null : e.querySelector("img");
			u && (u.hasAttribute("tabindex") || (u.tabIndex = 0), u.hasAttribute("role") || u.setAttribute("role", "button"), u.hasAttribute("aria-haspopup") || u.setAttribute("aria-haspopup", "dialog"));
		}
	}
	indexOf(e) {
		let t = Number(this.galleryElements()[e]?.dataset.index);
		return Number.isInteger(t) && t >= 0 ? t : e;
	}
	galleryIndexOf(e) {
		let t = e.composedPath();
		return this.dialogEl && t.includes(this.dialogEl) ? -1 : this.galleryElements().findIndex((e) => t.includes(e));
	}
	onGalleryClick = (e) => {
		if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		let t = this.galleryIndexOf(e);
		t < 0 || (e.preventDefault(), this.show(this.indexOf(t)));
	};
	onGalleryKey = (e) => {
		if (e.key !== "Enter" && e.key !== " " || !(e.target instanceof HTMLImageElement) || e.target.getAttribute("role") !== "button") return;
		let t = this.galleryIndexOf(e);
		t < 0 || (e.preventDefault(), this.show(this.indexOf(t)));
	};
	willUpdate(e) {
		if (e.has("open") && !this.open && (this.loaded = ""), e.has("open") && this.open) {
			if (this.view = this.items.length ? this.items : this.readGallery(), !this.view.length) {
				this.open = !1;
				return;
			}
			let e = i();
			this.opener = e instanceof HTMLElement && e !== document.body ? e : null;
		} else e.has("items") && this.open && (this.view = this.items.length ? this.items : this.readGallery());
	}
	onDialogOpen(e) {
		e.target === e.currentTarget && (r(this, "open"), this.viewer?.updateComplete.then(() => this.fireLoad()));
	}
	fireLoad() {
		let e = this.viewer;
		if (!this.open || !e?.naturalWidth) return;
		let t = this.view[e.index], u = `${e.index}|${t?.full || t?.src}`;
		u !== this.loaded && (this.loaded = u, this.dispatchEvent(new Event("load")));
	}
	onLoad(e) {
		e.target === e.currentTarget && this.fireLoad();
	}
	onDialogClose(e) {
		if (e.target !== e.currentTarget) return;
		this.open &&= !1;
		let t = this.opener;
		this.opener = null, t?.isConnected && t.focus(), r(this, "close");
	}
	onDismiss(e) {
		e.target === e.currentTarget && this.close();
	}
	onChange(e) {
		e.target === e.currentTarget && (this.index = e.detail.index, n(this, "change", e.detail));
	}
	render() {
		return e`<div class="gallery" part="gallery"><slot @slotchange=${this.onSlotChange}></slot></div>
      <bk-dialog bare sheet="never" exportparts="dialog" heading=${this.label || this.i18n.t("imageViewer")} .open=${this.open}
          @open=${this.onDialogOpen} @close=${this.onDialogClose}>
        <bk-image-viewer part="viewer" autofocus immersive .items=${this.view} .index=${this.index} ?filmstrip=${this.filmstrip} ?loop=${this.loop}
            ?pageable=${this.pageable} ?first=${this.first} ?last=${this.last} .position=${this.position} .total=${this.total}
            label=${this.label || this.i18n.t("imageViewer")} prev-label=${this.prevLabel} next-label=${this.nextLabel}
            zoom-in-label=${this.zoomInLabel} zoom-out-label=${this.zoomOutLabel} fit-label=${this.fitLabel}
            actual-size-label=${this.actualSizeLabel} error-label=${this.errorLabel} details-label=${this.detailsLabel}
            exportparts="toolbar, counter, zoom-level, stage, image, nav, caption, filmstrip, thumb, details"
            @load=${this.onLoad} @change=${this.onChange} @dismiss=${this.onDismiss}>
          <slot name="details" slot="details"></slot>
          <slot name="actions" slot="actions"></slot>
          <bk-button slot="actions" class="close" part="close" size="lg" icon="close" variant="ghost"
            label=${this.closeLabel || this.i18n.t("close")} @click=${() => this.close()}></bk-button>
        </bk-image-viewer>
      </bk-dialog>`;
	}
};
o("bk-lightbox", p);
function m(e, t = 0, u = {}) {
	let i = document.createElement("bk-lightbox");
	i.items = e, i.filmstrip = !!u.filmstrip, i.loop = !!u.loop;
	for (let e of u.actions ?? []) e.slot = "actions", i.append(e);
	return u.details && (u.details.slot = "details", i.append(u.details)), i.addEventListener("close", () => {
		let e = i.shadowRoot?.querySelector("bk-dialog")?.shadowRoot?.querySelector("dialog");
		Promise.allSettled(e?.getAnimations().map((e) => e.finished) ?? []).then(() => i.remove());
	}, { once: !0 }), document.body.append(i), i.show(t), i;
}
export { p as BkLightbox, m as openLightbox };
