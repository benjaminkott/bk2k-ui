import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/state-C5jUTwtS.js";
import "./chunks/first-focus-BWNeTXOY.js";
import "./chunks/command-DsBfHD9-.js";
import "./chunks/sheet-DXeRFVgk.js";
import { K as e, ct as o, it as n, tt as r } from "./chunks/base-BmP-RTiA.js";
import { B as i, H as a } from "./chunks/common-CB91Ehn2.js";
import { t } from "./chunks/popover-base-DibP8Euh.js";
import { t as s } from "./chunks/scope-DS6k-hfa.js";
// dist/components/bk-popover.js
var c = class extends t {
	static properties = {
		...t.properties,
		hover: {
			type: Boolean,
			reflect: !0
		},
		delay: { type: Number },
		closeDelay: {
			type: Number,
			attribute: "close-delay"
		},
		selectionFor: { attribute: "selection-for" }
	};
	constructor() {
		super(), this.hover = !1, this.delay = 500, this.closeDelay = 200, this.addEventListener("focusin", this.onHoverFocusIn), this.addEventListener("focusout", this.onHoverFocusOut);
	}
	static styles = [
		...t.styles,
		s(".inner"),
		o`
    /* The content steps up from the colour of the panel (the overlay layer, 2 steps above the page). The panel
       takes the colours of the page. .inner derives the tokens of the level again (levelScope) and takes no box. */
    .panel { --_bk-popover-level: calc(var(--bk-level) + 2); }
    .inner {
      display: contents;
      --bk-level: var(--bk-popover-content-level, var(--_bk-popover-level));
      --bk-ground: var(--bk-popover-bg, var(--bk-bg));
    }
    .selection-anchor { position: fixed; inline-size: 0; block-size: 0; pointer-events: none; visibility: hidden; }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.selectionFor && this.listenSelection();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.unlistenSelection(), clearTimeout(this.hoverTimer);
	}
	get manual() {
		return this.hover || !!this.selectionFor;
	}
	get triggerPassive() {
		return this.hover;
	}
	virtualAnchor() {
		return this.selectionFor ? this.selectionAnchor ?? this.renderRoot.querySelector(".selection-anchor") : null;
	}
	onOpened() {
		this.manual && (document.addEventListener("keydown", this.onDocumentKeydown, !0), this.selectionFor && window.addEventListener("scroll", this.onSelectionScroll, {
			capture: !0,
			passive: !0
		}));
	}
	onClosed() {
		document.removeEventListener("keydown", this.onDocumentKeydown, !0), window.removeEventListener("scroll", this.onSelectionScroll, !0);
	}
	updated(e) {
		super.updated(e), e.has("selectionFor") && (this.unlistenSelection(), this.selectionFor && this.isConnected && this.listenSelection());
	}
	onPanelMouseDown(e) {
		this.selectionFor && e.preventDefault();
	}
	renderPanel() {
		return n`<div class="inner"><slot></slot></div>`;
	}
	renderExtra() {
		return this.selectionFor ? n`<span class="selection-anchor" aria-hidden="true"></span>` : r;
	}
	hv = {
		trigger: !1,
		panel: !1,
		focus: !1
	};
	hoverTimer;
	onHoverPointer(e, o, n) {
		this.hover && n.pointerType !== "touch" && (this.hv[e] = o, this.hoverSync());
	}
	onHoverFocusIn = (e) => {
		this.hover && e.composedPath()[0]?.matches?.(":focus-visible") && (this.hv.focus = !0, this.hoverSync());
	};
	onHoverFocusOut = (e) => {
		if (!this.hover) return;
		let o = e.relatedTarget;
		o && a(this, o) || (this.hv.focus = !1, this.hoverSync());
	};
	hoverSync() {
		clearTimeout(this.hoverTimer);
		let e = this.hv.trigger || this.hv.panel || this.hv.focus;
		e !== this.open && (this.hoverTimer = setTimeout(() => this.open = e, e ? this.delay : this.closeDelay));
	}
	onDocumentKeydown = (e) => {
		this.open && this.manual && (e.key === "Escape" ? (e.preventDefault(), this.hv = {
			trigger: !1,
			panel: !1,
			focus: !1
		}, clearTimeout(this.hoverTimer), this.hide()) : this.selectionFor && e.key === "F10" && e.altKey && (e.preventDefault(), this.focusInside()));
	};
	selRange;
	selFrame = 0;
	selectionAnchor = null;
	listenSelection() {
		document.addEventListener("selectionchange", this.onSelectionChange);
	}
	unlistenSelection() {
		document.removeEventListener("selectionchange", this.onSelectionChange), cancelAnimationFrame(this.selFrame), this.selRange = void 0;
	}
	onSelectionChange = () => {
		cancelAnimationFrame(this.selFrame), this.selFrame = requestAnimationFrame(() => this.syncSelection());
	};
	currentSelection() {
		let e = this.getRootNode(), o = this.selectionFor ? e.getElementById?.(this.selectionFor) : null;
		if (!o) return null;
		let n = o.getRootNode(), r = ("getSelection" in n ? n.getSelection?.() : null) ?? document.getSelection();
		if (!r || !r.rangeCount || r.isCollapsed || !r.toString().trim()) return null;
		let i = r.getRangeAt(0);
		return o.contains(i.commonAncestorContainer) ? i : null;
	}
	syncSelection() {
		let e = this.selectionFor && !matchMedia("(pointer: coarse)").matches ? this.currentSelection() : null;
		if (!e) this.selRange = void 0, this.open && this.hide();
		else if (this.selRange = e.cloneRange(), this.placeSelectionAnchor(), this.open) {
			this.stopAnchor?.();
			let e = this.panel;
			e && this.selectionAnchor && (this.stopAnchor = i(e, this.selectionAnchor, { placement: this.placement }));
		} else this.show();
	}
	placeSelectionAnchor() {
		let e = this.selectionAnchor ??= this.renderRoot.querySelector(".selection-anchor"), o = this.selRange?.getBoundingClientRect();
		e && o && (e.style.left = `${o.left}px`, e.style.top = `${o.top}px`, e.style.width = `${o.width}px`, e.style.height = `${o.height}px`);
	}
	onSelectionScroll = () => {
		cancelAnimationFrame(this.selFrame), this.selFrame = requestAnimationFrame(() => this.placeSelectionAnchor());
	};
	focusInside() {
		this.focusOnOpen("first");
	}
};
e("bk-popover", c);
export { c as BkPopover };
