import "./chunks/tokens-CMJc0nX-.js";
import "./chunks/command-rZlbOYA9.js";
import "./chunks/announcer-6tMlCOq1.js";
import "./chunks/slots-BV_uGfN5.js";
import "./chunks/state-Dlor7ZAx.js";
import "./chunks/scope-DQL8ZmwS.js";
import "./chunks/if-defined-Cl56BkEC.js";
import "./chunks/link--LWXu_Hm.js";
import "./chunks/loading-D_ZNj2WS.js";
import "./chunks/registry-BTiSxoP0.js";
import "./chunks/bk-icon-qATM_Mhb.js";
import "./bk-spinner.js";
import "./chunks/resolve-length-BB4vMBTX.js";
import "./chunks/shortcuts-B2KKCykT.js";
import "./bk-kbd.js";
import "./bk-tooltip.js";
import "./chunks/submit-BjBGB8OW.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/label-cokyRPHN.js";
import "./chunks/description-DXoJ8atg.js";
import "./chunks/drag-indicator--UOafVoi.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-C4vAJHj5.js";
import "./chunks/repeat-uattpm7y.js";
import "./chunks/scroll-CoHdMkkf.js";
import "./chunks/host-vars-B8vg3QrR.js";
import "./chunks/pan-zoom-BsQszuLi.js";
import "./chunks/actual-size-CtcFlQsI.js";
import "./chunks/chevron-down-CpVEjEyi.js";
import "./chunks/chevron-left-BHF34JzQ.js";
import "./chunks/chevron-right-CxqvZ6TS.js";
import "./chunks/chevron-up-CZMIvxHi.js";
import "./chunks/error-BWRRZUg8.js";
import "./chunks/fit-screen-zMv7w7bk.js";
import "./chunks/zoom-in-C934gQ2K.js";
import "./chunks/zoom-out-wKpHan14.js";
import { a as e, t, u as n } from "./chunks/lit-DhzMfPbw.js";
import { i as r } from "./chunks/anchor-CTm-xIGo.js";
import { t as i } from "./chunks/define-CYsaBO-m.js";
import { c as a, l as o, t as s } from "./chunks/i18n-Bkei1H2i.js";
import { n as c, r as l } from "./chunks/events-CslF_ewR.js";
import { t as u } from "./chunks/light-styles-mJ1Tgbv6.js";
import { t as d } from "./chunks/styles-QZza-cKi.js";
import "./chunks/bk-dialog-B_D8Epvx.js";
import "./bk-button.js";
import "./bk-image-viewer.js";
import "./chunks/close-CcDDKPf9.js";
import "./chunks/grid-BV0_DQ5v.js";
// dist/i18n/parts/load/components/bk-lightbox.js
o("en", "components/bk-lightbox", {
	close: "Close",
	dialog: "Dialog",
	imageViewer: "Image viewer"
}), a("components/bk-lightbox", { de: () => import("./chunks/bk-lightbox-q52V6QOP.js") });
// dist/components/bk-lightbox.js
var f = n`
  @layer bk.components {
    bk-lightbox > :is(a, button):has(> img) {
      display: block; padding: 0; border: 0; background: none; overflow: hidden;
      aspect-ratio: auto; block-size: auto; inline-size: auto; max-inline-size: 100%;
    }
    bk-lightbox > figure:has(> img) { display: grid; align-content: start; gap: var(--bk-lightbox-caption-gap, var(--bk-space-1)); }
    bk-lightbox > :is(a, button, figure) > img {
      display: block; inline-size: 100%; block-size: auto; object-fit: cover;
      aspect-ratio: var(--bk-lightbox-thumb-aspect, 1);
      border-radius: var(--bk-lightbox-thumb-radius, var(--bk-radius-md));
      background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      transition: opacity var(--bk-duration-fast) var(--bk-ease);
    }
    bk-lightbox[variant="strip"] > :is(a, button, figure) > img {
      inline-size: auto; max-inline-size: 100%; block-size: var(--bk-lightbox-thumb-height, 72px);
      aspect-ratio: var(--bk-lightbox-thumb-aspect, auto);
    }
    @media (hover: hover) { bk-lightbox > :is(a, button, figure):hover > img { opacity: 0.88; } }
    bk-lightbox > :is(a, button, figure):active > img { opacity: 0.8; }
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
		view: { state: !0 }
	};
	opener = null;
	i18n = new s(this);
	constructor() {
		super(), this.open = !1, this.index = 0, this.items = [], this.filmstrip = !1, this.loop = !1, this.pageable = !1, this.first = !1, this.last = !1, this.position = 0, this.total = 0, this.variant = "grid", this.label = "", this.closeLabel = "", this.prevLabel = "", this.nextLabel = "", this.zoomInLabel = "", this.zoomOutLabel = "", this.fitLabel = "", this.actualSizeLabel = "", this.errorLabel = "", this.view = [], this.addEventListener("click", this.onGalleryClick), this.addEventListener("keydown", this.onGalleryKey);
	}
	connectedCallback() {
		super.connectedCallback(), u(this, f);
	}
	static styles = [d, n`
    :host { display: block; }

    /* Gallery: the slotted thumbnails in a grid */
    .gallery {
      display: grid; gap: var(--bk-lightbox-gap, var(--bk-space-2));
      grid-template-columns: repeat(auto-fill, minmax(min(var(--bk-lightbox-thumb-size, 160px), 100%), 1fr));
    }
    ::slotted(:not([slot])) { margin: 0; min-width: 0; cursor: zoom-in; border-radius: var(--bk-lightbox-thumb-radius, var(--bk-radius-md)); }
    ::slotted(img) {
      display: block; width: 100%; height: auto; object-fit: cover;
      aspect-ratio: var(--bk-lightbox-thumb-aspect, 1);
      background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      transition: opacity var(--bk-duration-fast) var(--bk-ease);
    }
    @media (hover: hover) { ::slotted(img:hover) { opacity: 0.88; } }
    ::slotted(img:active) { opacity: 0.8; }
    /* Strip: a wrapping row at one height, each thumbnail as wide as its aspect. */
    :host([variant="strip"]) .gallery { display: flex; flex-wrap: wrap; align-items: flex-start; }
    :host([variant="strip"]) ::slotted(img), :host([variant="strip"]) ::slotted([data-index]) {
      inline-size: auto; max-inline-size: 100%; block-size: var(--bk-lightbox-thumb-height, 72px);
      aspect-ratio: var(--bk-lightbox-thumb-aspect, auto);
    }
    /* The tile has no aspect of its own: square, unless the thumbnails have one. */
    :host([variant="strip"]) ::slotted([data-index]) { aspect-ratio: var(--bk-lightbox-thumb-aspect, 1); }
    /* A "+5" tile: the size of a thumbnail, its count in the middle. */
    ::slotted([data-index]) {
      display: grid; place-items: center; aspect-ratio: var(--bk-lightbox-thumb-aspect, 1); padding: 0;
      border: var(--bk-border-width) solid var(--bk-line); background: var(--bk-lightbox-thumb-bg, var(--bk-surface-2));
      color: var(--bk-text-muted); font: inherit; font-weight: var(--bk-weight-semibold);
    }
    @media (hover: hover) { ::slotted([data-index]:hover) { background: linear-gradient(var(--bk-hover), var(--bk-hover)), var(--bk-lightbox-thumb-bg, var(--bk-surface-2)); } }
    ::slotted(:not([slot]):focus) { outline: none; }
    ::slotted(:not([slot]):focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }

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
			let t = e instanceof HTMLImageElement ? e : e.querySelector("img"), n = t.currentSrc || t.src, r = e instanceof HTMLAnchorElement ? e.href : "", i = e.dataset.caption ?? t.dataset.caption ?? e.querySelector("figcaption")?.textContent?.trim() ?? "", a = Number(e.dataset.width ?? t.dataset.width) || void 0, o = Number(e.dataset.height ?? t.dataset.height) || void 0;
			return {
				src: n,
				alt: t.alt,
				caption: i,
				full: e.dataset.full || t.dataset.full || r || n,
				width: a,
				height: o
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
			let n = e instanceof HTMLImageElement ? e : e.querySelector("a[href], button, [tabindex]") ? null : e.querySelector("img");
			n && (n.hasAttribute("tabindex") || (n.tabIndex = 0), n.hasAttribute("role") || n.setAttribute("role", "button"), n.hasAttribute("aria-haspopup") || n.setAttribute("aria-haspopup", "dialog"));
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
		if (e.has("open") && this.open) {
			if (this.view = this.items.length ? this.items : this.readGallery(), !this.view.length) {
				this.open = !1;
				return;
			}
			let e = r();
			this.opener = e instanceof HTMLElement && e !== document.body ? e : null;
		} else e.has("items") && this.open && (this.view = this.items.length ? this.items : this.readGallery());
	}
	onDialogOpen(e) {
		e.target === e.currentTarget && l(this, "open");
	}
	onDialogClose(e) {
		if (e.target !== e.currentTarget) return;
		this.open &&= !1;
		let t = this.opener;
		this.opener = null, t?.isConnected && t.focus(), l(this, "close");
	}
	onChange(e) {
		this.index = e.detail.index, c(this, "change", e.detail);
	}
	render() {
		return e`<div class="gallery" part="gallery"><slot @slotchange=${this.onSlotChange}></slot></div>
      <bk-dialog bare sheet="never" exportparts="dialog" heading=${this.label || this.i18n.t("imageViewer")} .open=${this.open}
          @open=${this.onDialogOpen} @close=${this.onDialogClose}>
        <bk-image-viewer part="viewer" autofocus immersive .items=${this.view} .index=${this.index} ?filmstrip=${this.filmstrip} ?loop=${this.loop}
            ?pageable=${this.pageable} ?first=${this.first} ?last=${this.last} .position=${this.position} .total=${this.total}
            label=${this.label || this.i18n.t("imageViewer")} prev-label=${this.prevLabel} next-label=${this.nextLabel}
            zoom-in-label=${this.zoomInLabel} zoom-out-label=${this.zoomOutLabel} fit-label=${this.fitLabel}
            actual-size-label=${this.actualSizeLabel} error-label=${this.errorLabel}
            exportparts="toolbar, counter, zoom-level, stage, image, nav, caption, filmstrip, thumb"
            @change=${this.onChange} @dismiss=${() => this.close()}>
          <slot name="actions" slot="actions"></slot>
          <bk-button slot="actions" class="close" part="close" size="lg" icon="close" variant="ghost"
            label=${this.closeLabel || this.i18n.t("close")} @click=${() => this.close()}></bk-button>
        </bk-image-viewer>
      </bk-dialog>`;
	}
};
i("bk-lightbox", p);
function m(e, t = 0, n = {}) {
	let r = document.createElement("bk-lightbox");
	r.items = e, r.filmstrip = !!n.filmstrip, r.loop = !!n.loop;
	for (let e of n.actions ?? []) e.slot = "actions", r.append(e);
	return r.addEventListener("close", () => {
		let e = r.shadowRoot?.querySelector("bk-dialog")?.shadowRoot?.querySelector("dialog");
		Promise.allSettled(e?.getAnimations().map((e) => e.finished) ?? []).then(() => r.remove());
	}, { once: !0 }), document.body.append(r), r.show(t), r;
}
export { p as BkLightbox, m as openLightbox };
