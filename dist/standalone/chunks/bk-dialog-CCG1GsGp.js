import "./tokens-DZe6--6p.js";
import "./if-defined-Jy3ojgpy.js";
import "./link--LWXu_Hm.js";
import "./loading-Dq5VQUWD.js";
import "./registry-BWY8tU_Q.js";
import "./bk-icon-Dh8JGv_L.js";
import "./../bk-spinner.js";
import "./resolve-length-HQYLQhYW.js";
import "./shortcuts-DTtDkZce.js";
import "./../bk-kbd.js";
import "./../bk-tooltip.js";
import "./submit-BjBGB8OW.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./label-DmUQDmlB.js";
import { a as e, n as t, t as n, u as r } from "./lit-CE6ENMV5.js";
import { t as o } from "./define-Dq2bu-mJ.js";
import { c, l, t as s } from "./i18n-CCJgAyDO.js";
import { c as b, i, l as u } from "./anchor-C2IuVVOp.js";
import { a, i as f, n as p, r as m, t as h } from "./command-DroMwB4P.js";
import { r as x } from "./events-CslF_ewR.js";
import { r as _ } from "./announcer-ChnNRclB.js";
import { t as v } from "./slots-vm7512S3.js";
import { t as y } from "./state-CaskPMOf.js";
import { d, g, t as S } from "./styles-BzahBZEO.js";
import { t as C } from "./scope-7dKdJXhm.js";
import "../bk-button.js";
import { n as w, r as T } from "./layout-DFw2MQFo.js";
import "./close-Bk0WdZF6.js";
import "./description-f66FNSjr.js";
import "./drag-indicator-DBBsHP0I.js";
// dist/internal/backdrop.js
var E = class {
	dialog;
	pressed = !1;
	constructor(e) {
		this.dialog = e;
	}
	outside(e) {
		let t = this.dialog();
		if (!t || e.target !== t) return !1;
		let n = t.getBoundingClientRect();
		return !(e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom);
	}
	press(e) {
		this.pressed = this.outside(e);
	}
	isBackdropClick(e) {
		let t = this.pressed;
		return this.pressed = !1, t && this.outside(e);
	}
}, 
// dist/internal/scroll-lock.js
D = "data-bk-scroll-locked", O = /* @__PURE__ */ new Set();
function k(e) {
	if (!O.delete(e) || O.size) return;
	let t = document.documentElement;
	if (!t.hasAttribute(D)) return;
	let { scrollX: n, scrollY: r } = window;
	t.removeAttribute(D), t.getBoundingClientRect(), (window.scrollX !== n || window.scrollY !== r) && window.scrollTo({
		left: n,
		top: r,
		behavior: "instant"
	});
}
// dist/components/bk-dialog.js
l("en", "components/bk-dialog", {
	cancel: "Cancel",
	close: "Close",
	dialog: "Dialog",
	moveWindow: "Move window",
	resizeWindow: "Resize window"
}), c("components/bk-dialog", { de: () => import("./bk-dialog-CkHSaGwC.js") }), p();
var A = class o extends n {
	static properties = {
		open: {
			type: Boolean,
			reflect: !0
		},
		heading: {},
		level: { type: Number },
		description: {},
		bare: {
			type: Boolean,
			reflect: !0
		},
		size: {
			reflect: !0,
			useDefault: !0
		},
		dismissible: { type: Boolean },
		closedby: {},
		alert: {
			type: Boolean,
			reflect: !0
		},
		closeLabel: { attribute: "close-label" },
		floating: {
			type: Boolean,
			reflect: !0
		},
		resizable: {
			type: Boolean,
			reflect: !0
		},
		persistKey: { attribute: "persist-key" },
		moveLabel: { attribute: "move-label" },
		resizeLabel: { attribute: "resize-label" },
		sheet: {
			reflect: !0,
			useDefault: !0
		},
		placing: { state: !0 }
	};
	returnValue = "";
	constructor() {
		super(), this.open = !1, this.heading = "", this.level = 2, this.bare = !1, this.description = "", this.size = "md", this.dismissible = !0, this.closedby = "any", this.alert = !1, this.closeLabel = "", this.floating = !1, this.resizable = !1, this.placing = null, this.sheet = "auto", this.addEventListener("command", (e) => this.onCommand(e)), this.addEventListener("submit", (e) => this.onSubmit(e)), this.addEventListener("click", (e) => {
			if (e.defaultPrevented || !this.ownsEvent(e)) return;
			let t = e.composedPath().find((e) => e instanceof Element && e.hasAttribute?.("data-close"));
			if (!t) return;
			let n = t.getAttribute("value") ?? "";
			(n !== "cancel" || x(this, "cancel", !0)) && this.close(n);
		});
	}
	static get observedAttributes() {
		return [...super.observedAttributes, "role"];
	}
	attributeChangedCallback(e, t, n) {
		e === "role" ? (n === "alert" || n === "alertdialog") && (this.alert = !0, this.removeAttribute("role")) : e === "dismissible" ? this.dismissible = n !== "false" && n !== null : super.attributeChangedCallback(e, t, n);
	}
	static styles = [
		S,
		d,
		C("dialog, .header, .body, .footer"),
		r`
    :host { display: contents; }
    /*
     * A modal dialog starts again above the base: the backdrop separates it from the page, so the dialog derives the
     * tokens of level 0 (levelScope) and has the colour of a raised surface. Its content is one level up, on the colour
     * of the dialog. A floating dialog stays on the page level; its content steps up 2 levels (the overlay layer).
     */
    .header, .body, .footer {
      --bk-level: var(--bk-dialog-content-level, var(--_bk-dialog-level));
      --bk-ground: var(--bk-dialog-bg, var(--bk-bg));
    }
    dialog {
      --bk-level: 0;
      --_bk-dialog-level: 1;
      --_bk-dialog-w: var(--bk-dialog-width, var(--bk-dialog-width-md));
      --_bk-dialog-pad: var(--bk-dialog-padding, var(--bk-space-6));
      --_bk-dialog-gap: var(--bk-dialog-gap, var(--bk-space-4));
      --_bk-dialog-clear: min(calc(var(--_bk-dialog-gap) / 2), var(--bk-space-2));
      width: min(var(--_bk-dialog-w), var(--bk-dialog-max-width, calc(100% - 2 * var(--bk-space-4))));
      max-width: none; /* the width above is capped already; the UA cap of a modal dialog (100% - 2em - 6px) would cut it */
      max-height: var(--bk-dialog-max-height, calc(100dvh - 2 * var(--bk-space-8)));
      padding: 0; margin: var(--bk-dialog-margin, auto); display: none; flex-direction: column; overflow: hidden;
      height: var(--bk-dialog-height, fit-content);
      background: var(--bk-dialog-bg, var(--bk-layer-modal-bg)); color: var(--bk-dialog-fg, var(--bk-text));
      --bk-ground: var(--bk-dialog-bg, var(--bk-layer-modal-bg)); --bk-ground-tint: transparent;
      border: var(--bk-dialog-border, var(--bk-border-width) solid var(--bk-layer-modal-border)); border-radius: var(--bk-dialog-radius, var(--bk-radius-xl));
      box-shadow: var(--bk-dialog-shadow, var(--bk-layer-modal-shadow)); font-family: var(--bk-font);
      opacity: 0; translate: 0 var(--bk-space-2); scale: 0.98;
      transition: opacity var(--bk-duration) var(--bk-ease), translate var(--bk-duration) var(--bk-ease), scale var(--bk-duration) var(--bk-ease),
        overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    :host([size="sm"]) dialog { --_bk-dialog-w: var(--bk-dialog-width, var(--bk-dialog-width-sm)); }
    :host([size="lg"]) dialog { --_bk-dialog-w: var(--bk-dialog-width, var(--bk-dialog-width-lg)); }
    /* Full: a margin all round, never less than the safe area of the device. */
    :host([size="full"]) dialog {
      --_bk-dialog-full-x: max(var(--bk-space-6), var(--bk-safe-start), var(--bk-safe-end));
      --_bk-dialog-full-y: max(var(--bk-space-6), var(--bk-safe-top), var(--bk-safe-bottom), var(--bk-window-controls-start), var(--bk-window-controls-end));
      width: calc(100% - 2 * var(--_bk-dialog-full-x)); height: calc(100dvh - 2 * var(--_bk-dialog-full-y)); max-height: none;
    }
    dialog[open] { display: flex; opacity: 1; translate: 0 0; scale: 1; }
    dialog:focus { outline: none; } /* it only takes focus as a fallback target; no UA ring around the whole dialog */
    @starting-style { dialog[open] { opacity: 0; translate: 0 var(--bk-space-2); scale: 0.98; } }
    dialog::backdrop {
      background: var(--bk-dialog-backdrop, var(--bk-scrim)); backdrop-filter: var(--bk-dialog-backdrop-filter, none); opacity: 0;
      transition: opacity var(--bk-duration), overlay var(--bk-duration) allow-discrete, display var(--bk-duration) allow-discrete;
    }
    dialog[open]::backdrop { opacity: 1; }
    @starting-style { dialog[open]::backdrop { opacity: 0; } }

    /* The bottom sheet: the full width on the bottom edge, round corners at the top only. It rises from the bottom
       (with reduced motion every duration is 0). The body scrolls; the header and the footer stay. */
    dialog[data-sheet] {
      --_bk-dialog-sheet-r: var(--bk-dialog-sheet-radius, var(--bk-dialog-radius, var(--bk-radius-xl)));
      inset: 0 0 var(--bk-keyboard-inset, 0px); margin: auto 0 0; width: 100%; max-width: none;
      max-height: min(var(--bk-dialog-sheet-max-height, 90dvh), calc(100dvh - var(--bk-keyboard-inset, 0px) - var(--bk-safe-top) - var(--bk-space-4)));
      padding-inline: var(--bk-safe-start) var(--bk-safe-end); padding-block-end: var(--bk-safe-bottom);
      border-radius: var(--_bk-dialog-sheet-r) var(--_bk-dialog-sheet-r) 0 0; border-block-end-width: 0;
      opacity: 1; scale: 1; translate: 0 100%;
    }
    dialog[data-sheet][open] { translate: 0 0; }
    @starting-style { dialog[data-sheet][open] { opacity: 1; scale: 1; translate: 0 100%; } }
    dialog[data-sheet]:dir(rtl) { padding-inline: var(--bk-safe-end) var(--bk-safe-start); }

    /* floating: a window above the page. Not modal: no backdrop; the overlay layer, not the modal one. */
    :host([floating]) dialog {
      --bk-level: inherit;
      --_bk-dialog-level: calc(var(--bk-level) + 2);
      --_bk-dialog-float: var(--bk-dialog-floating-offset, var(--bk-space-4));
      position: fixed; inset: auto; margin: 0;
      inset-block-end: max(var(--_bk-dialog-float), var(--bk-safe-bottom)); inset-inline-end: max(var(--_bk-dialog-float), var(--bk-safe-end));
      min-width: min(var(--bk-dialog-floating-min-width, var(--bk-popup-width-sm)), 100%);
      max-height: var(--bk-dialog-max-height, calc(100dvh - 2 * var(--_bk-dialog-float)));
      background: var(--bk-dialog-bg, var(--bk-layer-overlay-bg)); --bk-ground: var(--bk-dialog-bg, var(--bk-layer-overlay-bg));
      border: var(--bk-dialog-border, var(--bk-border-width) solid var(--bk-layer-overlay-border));
      box-shadow: var(--bk-dialog-floating-shadow, var(--bk-layer-overlay-shadow));
    }
    /* A window does not slide or scale: its box stays where the pointer and the keys put it. */
    :host([floating]) dialog, :host([floating]) dialog[open] { translate: none; scale: none; z-index: var(--bk-z-dropdown); }
    @starting-style { :host([floating]) dialog[open] { translate: none; scale: none; } }
    :host([floating]) dialog[data-placed] { inset: auto; left: var(--_bk-dialog-fx); top: var(--_bk-dialog-fy); }
    :host([floating]) dialog[data-sized] { width: var(--_bk-dialog-fw); height: var(--_bk-dialog-fh); max-height: none; }
    :host([floating]) .header { cursor: grab; touch-action: none; user-select: none; }
    :host([floating]) .header.dragging { cursor: grabbing; }
    .move { margin-block-start: calc(-1 * var(--bk-space-1-5)); margin-inline-start: calc(-1 * var(--bk-space-2)); }
    .move[aria-pressed="true"], .resize[data-pressed] { background: var(--bk-selected); }
    .resize {
      position: absolute; inset-block-end: 0; inset-inline-end: 0; z-index: 1; inline-size: var(--bk-target-min); block-size: var(--bk-target-min);
      padding: 0; border: 0; background: none; color: var(--bk-text-faint); cursor: nwse-resize; touch-action: none;
      border-end-end-radius: var(--bk-dialog-radius, var(--bk-radius-xl));
    }
    .resize::before { content: ""; position: absolute; inset: auto var(--bk-space-1) var(--bk-space-1) auto; inline-size: var(--bk-space-2); block-size: var(--bk-space-2); border-inline-end: calc(2 * var(--bk-border-width)) solid currentColor; border-block-end: calc(2 * var(--bk-border-width)) solid currentColor; }
    .resize:focus { outline: none; }
    .resize:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    @media (hover: hover) { .resize:hover { color: var(--bk-text-muted); } }
    .header { display: flex; align-items: flex-start; gap: var(--bk-space-3); padding: var(--_bk-dialog-pad); padding-bottom: 0; }
    .titles { flex: 1; min-width: 0; display: grid; gap: var(--bk-space-1); }
    ::slotted([slot="start"]) { flex: none; }
    /*
     * A heading alone: the start visual, the heading's first line and the close button share one middle line; a heading
     * that wraps runs on below it. The first row is as high as the taller of the start visual and that line. CSS can't
     * read the start visual's height: the dialog measures it into --_bk-dialog-start. With a description the titles are the
     * taller part: everything starts at the top.
     */
    .lead, .end { display: contents; }
    .header.single {
      --_bk-dialog-lh: round(up, calc(var(--bk-dialog-heading-size, var(--bk-type-h3)) * var(--bk-leading-heading)), 1px);
      --_bk-dialog-row: max(var(--_bk-dialog-start, 0px), var(--_bk-dialog-lh));
    }
    .header.single .lead, .header.single .end { display: flex; align-items: center; flex: none; block-size: var(--_bk-dialog-row); }
    /* An empty start slot takes no space and no gap: the heading starts on the edge of the body. */
    .header .lead[hidden] { display: none; }
    .header.single .titles { padding-block-start: calc((var(--_bk-dialog-row) - var(--_bk-dialog-lh)) / 2); }
    .header.single .close { margin-block-start: 0; }
    .heading {
      margin: 0; font-size: var(--bk-dialog-heading-size, var(--bk-type-h3)); font-weight: var(--bk-weight-heading, var(--bk-weight-semibold)); ${g}
      line-height: var(--bk-line-height-heading); letter-spacing: var(--bk-tracking-heading); text-wrap-style: var(--bk-heading-wrap);
    }
    /* A long word (a file name, a path) breaks and does not run out of the dialog. */
    .heading, .desc { overflow-wrap: anywhere; }
    .desc { margin: 0; text-wrap-style: var(--bk-body-wrap); color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body); }
    .close { margin: calc(-1 * var(--bk-space-1-5)) calc(-1 * var(--bk-space-2)) 0 0; }
    /* The body takes the height that the header and the footer leave. In a dialog with a height (size="full",
       --bk-dialog-height) that height is definite: content with block-size: 100% fills it, taller content scrolls.
       The basis is auto, not 0%: in a box out of the flow that takes the height of its content, WebKit 26.0 resolves 0%
       to 0, and the body has only the height of its padding. */
    .body {
      --_bk-table-container-edge: 0px;
      position: relative; flex: 1 1 auto; min-block-size: 0; overflow: auto; overscroll-behavior: contain; padding: var(--_bk-dialog-gap) var(--_bk-dialog-pad);
      color: var(--bk-text-muted); font-size: var(--bk-type-body); line-height: var(--bk-line-height-body);
    }
    .footer {
      display: flex; flex-wrap: wrap; justify-content: flex-end; gap: var(--bk-space-cluster);
      padding: calc(var(--_bk-dialog-gap) - var(--_bk-dialog-clear)) var(--_bk-dialog-pad) var(--_bk-dialog-pad);
    }
    /*
     * The space between the body and the footer: the body keeps a part of it (--_bk-dialog-clear), so the shadow of a
     * raised card and a focus ring at the end of the content stay inside the scroll area. The footer keeps the rest: a
     * body that scrolls does not run up to the buttons. The distance from the content to the buttons stays the gap.
     */
    .body.has-footer { padding-block-end: var(--_bk-dialog-clear); }
    .header-empty { padding: 0; }
    :host([bare]) .header, :host([bare]) .footer { display: none; }
    :host([bare]) .body { --_bk-table-container-edge: initial; padding: 0; display: flex; flex-direction: column; color: inherit; overflow: hidden; }
    :host([bare]) ::slotted(:not([slot])) { flex: 1 1 auto; min-height: 0; }
  `
	];
	i18n = new s(this);
	get dialog() {
		return this.renderRoot?.querySelector("dialog") ?? null;
	}
	slots = new v(this);
	readStart = () => {
		let e = this.startEl?.getBoundingClientRect().height ?? 0;
		return () => this.renderRoot.querySelector(".header")?.style.setProperty("--_bk-dialog-start", `${e}px`);
	};
	startEl;
	watchStart = () => {
		let e = this.isConnected ? this.renderRoot.querySelector("slot[name=\"start\"]")?.assignedElements()[0] : void 0;
		e !== this.startEl && (this.startEl && w(this.startEl, this.readStart), this.startEl = e, e ? T(e, this.readStart) : this.readStart()());
	};
	connectedCallback() {
		super.connectedCallback(), this.hasUpdated && this.watchStart();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.watchStart(), k(this), this.dialog && _(this.dialog, !1), this.stopPlacing(), window.removeEventListener("resize", this.onViewport), window.removeEventListener("resize", this.onSheetViewport);
	}
	show() {
		this.open = !0;
	}
	get nonModal() {
		return this.floating;
	}
	commandSource = null;
	opener = null;
	onCommand(e) {
		let { command: t, source: n } = h(e);
		switch (t) {
			case "show-modal":
			case "--show":
				this.commandSource = n, this.show();
				break;
			case "--toggle":
				this.commandSource = n, this.open ? this.close(n?.getAttribute("value") ?? "") : this.show();
				break;
			case "close":
			case "--hide":
				this.close(n?.getAttribute("value") ?? "");
				break;
			case "request-close":
				this.dismiss();
				break;
			default: return;
		}
		this.syncCommandSource();
	}
	syncCommandSource() {
		this.commandSource && b(this.commandSource, {
			haspopup: "dialog",
			expanded: this.open
		});
	}
	close(e = "") {
		this.returnValue = e, this.open = !1;
	}
	updated(e) {
		let t = this.dialog;
		if (t && e.has("open")) {
			if (this.open && !t.open) this.nonModal ? (this.opener = i(), t.show(), this.restoreFloating(), window.addEventListener("resize", this.onViewport, { passive: !0 })) : (this.applySheet(), window.addEventListener("resize", this.onSheetViewport, { passive: !0 }), t.showModal(), function(e) {
				let t = !O.size;
				if (O.add(e), !t) return;
				let n = document.documentElement, r = window.innerWidth - n.clientWidth > 0;
				n.setAttribute(D, r ? "gutter" : "");
			}(this), _(t, !0)), this.syncCommandSource(), this.contentPending() ? this.opening = this.openWhenRendered(t) : this.announceOpen();
			else if (!this.open && e.get("open") === !0) {
				let e = this.nonModal && t.contains(i());
				t.open && t.close(), k(this), _(t, !1), this.stopPlacing(), window.removeEventListener("resize", this.onViewport), window.removeEventListener("resize", this.onSheetViewport), e && this.opener instanceof HTMLElement && this.opener.isConnected && this.opener.focus({ preventScroll: !0 }), this.opener = null, this.syncCommandSource(), this.dispatchEvent(new CustomEvent("close", { detail: { returnValue: this.returnValue } }));
			}
		}
	}
	opening;
	openRun = 0;
	contentPending() {
		return this.isUpdatePending || a(this.dialog).length > 0;
	}
	async openWhenRendered(e) {
		let t = ++this.openRun, n = i();
		for (let t = 0; t < 10 && this.contentPending(); t++) await super.getUpdateComplete(), await Promise.all(a(e).map((e) => e.updateComplete));
		t === this.openRun && (this.opening = void 0, this.open && e.open && this.announceOpen(i() !== n && e.matches(":focus-within")));
	}
	announceOpen(e = !1) {
		e || this.focusFirst(), x(this, "open");
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await this.opening, e;
	}
	firstTarget() {
		let e = this.dialog, t = e && m(e);
		if (t && f(t)) return t;
		if (this.alert) {
			let e = this.querySelector("[data-close][value=\"cancel\"]") ?? this.querySelector("[data-close]");
			if (e) return e;
		}
		return t;
	}
	focusFirst() {
		if (this.autofocus) {
			this.dialog?.focus();
			return;
		}
		let e = this.firstTarget();
		e ? e.focus() : this.dialog?.focus();
		let t = i();
		e && t === e || this.updateComplete.then(() => requestAnimationFrame(() => {
			if (!this.open || !this.shadowRoot?.activeElement || i() !== t) return;
			let e = this.firstTarget();
			e && i() !== e && e.focus();
		}));
	}
	get sheetAllowed() {
		return !this.nonModal;
	}
	applySheet() {
		let e = this.dialog;
		if (!e) return;
		let t = this.sheetAllowed ? this.size === "full" && this.sheet === "auto" ? "never" : this.sheet : "never";
		e.toggleAttribute("data-sheet", u(e, t));
	}
	onSheetViewport = () => {
		this.open && this.applySheet();
	};
	dismiss() {
		this.dismissible && x(this, "cancel", !0) && this.close("");
	}
	ownsEvent(e) {
		return e.composedPath().find((e) => e instanceof o) === this;
	}
	onKeydown(e) {
		e.key === "Escape" && !e.defaultPrevented && !e.isComposing && this.open && this.ownsEvent(e) && (e.preventDefault(), this.placing ? this.stopPlacing() : this.dismiss());
	}
	onSubmit(e) {
		let t = e.target;
		if (e.defaultPrevented || !(t instanceof HTMLFormElement) || !this.open || !this.ownsEvent(e)) return;
		let n = e.submitter;
		(n?.hasAttribute("formmethod") ? n.formMethod : t.method) === "dialog" && (e.preventDefault(), this.close(n?.value ?? ""));
	}
	onCancel(e) {
		e.target === this.dialog && (e.preventDefault(), this.dismiss());
	}
	onNativeClose(e) {
		e.target !== this.dialog || this.dialog?.open || this.open && this.close("");
	}
	backdropPress = new E(() => this.dialog);
	onBackdropPress(e) {
		this.backdropPress.press(e);
	}
	onBackdrop(e) {
		let t = this.backdropPress.isBackdropClick(e);
		this.alert || this.closedby === "closerequest" || t && this.dismiss();
	}
	floatState = new y(this, () => this.floating && this.persistKey && `dialog:${this.persistKey}`);
	dragged = !1;
	stopPlace;
	onViewport = () => {
		let e = this.dialog;
		e?.hasAttribute("data-placed") && this.place(e.getBoundingClientRect().left, e.getBoundingClientRect().top);
	};
	restoreFloating() {
		let e = this.floatState.value, t = this.dialog;
		e && t && (e.width && e.height && this.applySize(e.width, e.height), this.place(e.x, e.y));
	}
	place(e, t) {
		let n = this.dialog;
		if (!n) return;
		let r = n.offsetWidth, o = n.offsetHeight, c = Math.round(Math.max(0, Math.min(e, document.documentElement.clientWidth - r))), l = Math.round(Math.max(0, Math.min(t, window.innerHeight - o)));
		n.style.setProperty("--_bk-dialog-fx", `${c}px`), n.style.setProperty("--_bk-dialog-fy", `${l}px`), n.setAttribute("data-placed", "");
	}
	applySize(e, t) {
		let n = this.dialog;
		n && (n.style.setProperty("--_bk-dialog-fw", `${Math.round(e)}px`), n.style.setProperty("--_bk-dialog-fh", `${Math.round(t)}px`), n.setAttribute("data-sized", ""));
	}
	saveFloating() {
		let e = this.dialog;
		if (!e || !this.persistKey) return;
		let t = e.getBoundingClientRect();
		this.floatState.set({
			x: Math.round(t.left),
			y: Math.round(t.top),
			...e.hasAttribute("data-sized") ? {
				width: Math.round(t.width),
				height: Math.round(t.height)
			} : {}
		});
	}
	onHeaderDown = (e) => {
		if (!this.nonModal || e.button !== 0) return;
		let t = e.composedPath()[0].closest?.("button, bk-button, a, input, select, textarea");
		if (t && !t.matches(".move")) return;
		let n = this.dialog, r = e.currentTarget, o = n.getBoundingClientRect(), c = {
			x: e.clientX,
			y: e.clientY
		};
		this.dragged = !1;
		let l = (t) => {
			t.pointerId === e.pointerId && (!this.dragged && Math.hypot(t.clientX - c.x, t.clientY - c.y) < 4 || (this.dragged || (this.dragged = !0, r.classList.add("dragging")), this.place(o.left + t.clientX - c.x, o.top + t.clientY - c.y)));
		}, s = (t) => {
			t.pointerId === e.pointerId && (window.removeEventListener("pointermove", l), window.removeEventListener("pointerup", s), window.removeEventListener("pointercancel", s), r.classList.remove("dragging"), this.dragged && this.saveFloating());
		};
		window.addEventListener("pointermove", l), window.addEventListener("pointerup", s), window.addEventListener("pointercancel", s);
	};
	onResizeDown = (e) => {
		if (e.button !== 0) return;
		let t = this.dialog.getBoundingClientRect();
		this.dragged = !1;
		let n = (n) => {
			n.pointerId === e.pointerId && (this.dragged = !0, this.resizeTo(t.left, t.top, t.width + n.clientX - e.clientX, t.height + n.clientY - e.clientY));
		}, r = (t) => {
			t.pointerId === e.pointerId && (window.removeEventListener("pointermove", n), window.removeEventListener("pointerup", r), window.removeEventListener("pointercancel", r), this.dragged && this.saveFloating());
		};
		window.addEventListener("pointermove", n), window.addEventListener("pointerup", r), window.addEventListener("pointercancel", r);
	};
	resizeTo(e, t, n, r) {
		let o = Math.max(0, Math.min(n, document.documentElement.clientWidth - e)), c = Math.max(0, Math.min(r, window.innerHeight - t));
		this.place(e, t), this.applySize(o, c);
	}
	onMoveKey = (e) => {
		let t = e.shiftKey ? 10 : 1, n = parseFloat(getComputedStyle(this).fontSize) || 16, r = {
			ArrowLeft: -1,
			ArrowRight: 1
		}[e.key] ?? 0, o = {
			ArrowUp: -1,
			ArrowDown: 1
		}[e.key] ?? 0;
		if (!r && !o) return;
		e.preventDefault();
		let c = this.dialog.getBoundingClientRect();
		this.place(c.left + r * t * n, c.top + o * t * n), this.saveFloating();
	};
	onResizeKey = (e) => {
		let t = e.shiftKey ? 10 : 1, n = parseFloat(getComputedStyle(this).fontSize) || 16, r = {
			ArrowLeft: -1,
			ArrowRight: 1
		}[e.key] ?? 0, o = {
			ArrowUp: -1,
			ArrowDown: 1
		}[e.key] ?? 0;
		if (!r && !o) return;
		e.preventDefault();
		let c = this.dialog.getBoundingClientRect();
		this.resizeTo(c.left, c.top, c.width + r * t * n, c.height + o * t * n), this.saveFloating();
	};
	onMoveClick = () => {
		if (this.dragged) return void (this.dragged = !1);
		this.startPlacing("move");
	};
	onResizeClick = () => {
		if (this.dragged) return void (this.dragged = !1);
		this.startPlacing("resize");
	};
	startPlacing(e) {
		if (this.placing === e) return this.stopPlacing();
		this.stopPlacing(), this.placing = e;
		let t = (t) => {
			if (t.composedPath().some((e) => e instanceof Element && e.matches?.(".move, .resize") && this.renderRoot.contains(e))) return;
			t.preventDefault(), t.stopPropagation();
			let n = this.dialog.getBoundingClientRect(), r = this.renderRoot.querySelector(".header")?.offsetHeight ?? 0;
			e === "move" ? this.place(t.clientX - n.width / 2, t.clientY - r / 2) : this.resizeTo(n.left, n.top, t.clientX - n.left, t.clientY - n.top), this.saveFloating(), this.stopPlacing();
			let o = (e) => {
				e.preventDefault(), e.stopPropagation();
			};
			document.addEventListener("click", o, {
				capture: !0,
				once: !0
			}), setTimeout(() => document.removeEventListener("click", o, { capture: !0 }), 100);
		};
		document.addEventListener("pointerdown", t, { capture: !0 }), this.stopPlace = () => document.removeEventListener("pointerdown", t, { capture: !0 });
	}
	stopPlacing() {
		this.stopPlace?.(), this.stopPlace = void 0, this.placing = null;
	}
	render() {
		let n = this.heading || this.description || this.dismissible || this.slots.has("start"), r = this.bare && this.heading || void 0;
		return e`<dialog part="dialog" tabindex="-1" role=${this.alert ? "alertdialog" : t} aria-labelledby=${this.heading && !this.bare ? "heading" : t}
        aria-label=${r ?? t}
        aria-describedby=${this.description && !this.bare ? "desc" : this.alert && !this.bare ? "body" : t} @cancel=${this.onCancel} @close=${this.onNativeClose} @pointerdown=${this.onBackdropPress} @click=${this.onBackdrop} @keydown=${this.onKeydown}>
      <div class="header ${n ? "" : "header-empty"} ${this.description || this.slots.has("header") ? "" : "single"}" part="header" @pointerdown=${this.onHeaderDown}>
        ${this.nonModal && !this.bare ? e`<bk-button variant="ghost" class="move" part="move" icon="drag-indicator" size="sm" label=${this.moveLabel || this.i18n.t("moveWindow")}
          aria-pressed=${this.placing === "move" ? "true" : "false"} @click=${this.onMoveClick} @keydown=${this.onMoveKey}></bk-button>` : t}
        <span class="lead" ?hidden=${!this.slots.has("start")}><slot name="start" @slotchange=${this.watchStart}></slot></span>
        <div class="titles">
          <slot name="header">
            ${this.heading ? e`<div class="heading" id="heading" part="heading" role="heading" aria-level=${this.level}>${this.heading}</div>` : t}
            ${this.description ? e`<p class="desc" id="desc" part="description">${this.description}</p>` : t}
          </slot>
        </div>
        ${this.dismissible && !this.bare ? e`<span class="end"><bk-button variant="ghost" class="close" part="close" icon="close" size="sm" label=${this.closeLabel || this.i18n.t("close")} @click=${() => this.dismiss()}></bk-button></span>` : t}
      </div>
      <div class="body ${this.slots.has("footer") ? "has-footer" : ""}" part="body" id="body"><slot></slot></div>
      <div class="footer" part="footer" ?hidden=${!this.slots.has("footer")}><slot name="footer"></slot></div>
      ${this.nonModal && this.resizable ? e`<button class="resize" part="resize" type="button" aria-label=${this.resizeLabel || this.i18n.t("resizeWindow")}
        aria-pressed=${this.placing === "resize" ? "true" : "false"} ?data-pressed=${this.placing === "resize"}
        @pointerdown=${this.onResizeDown} @click=${this.onResizeClick} @keydown=${this.onResizeKey}></button>` : t}
    </dialog>`;
	}
};
o("bk-dialog", A);
export { A as t };
