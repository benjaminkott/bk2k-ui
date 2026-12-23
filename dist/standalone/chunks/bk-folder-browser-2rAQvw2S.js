import "./directive-CwRgozUW.js";
import "./directive-helpers-C4vAJHj5.js";
import "./tokens-CMJc0nX-.js";
import "./registry-CABGb7ur.js";
import "./link--LWXu_Hm.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./if-defined-Cl56BkEC.js";
import "./slots-BtFY2vtW.js";
import "./anchor-CTm-xIGo.js";
import "./../bk-spinner.js";
import "./../bk-kbd.js";
import "./submit-BjBGB8OW.js";
import "./label-Cuj7cYQj.js";
import "./own-text-mpZVnMyX.js";
import "./close-ARPw07wz.js";
import "./description-D14tq06x.js";
import "./external-C2e7NaNp.js";
import "./menu-CGA_d85t.js";
import "./typeahead-CTUSPo-a.js";
import "./../bk-menu-divider.js";
import "./../bk-menu-label.js";
import { a as e, n as t, t as n, u as r } from "./lit-DhzMfPbw.js";
import { t as i } from "./live-Cp7PpI3U.js";
import { o as a, t as o } from "./define-C0eNrWwq.js";
import { n as s } from "./events-CslF_ewR.js";
import { n as c, t as l } from "./late-DPCOhvZi.js";
import { n as u, t as d } from "./match-DAlKN8fk.js";
import { t as f } from "./loading-D_ZNj2WS.js";
import { c as p, l as m, t as h } from "./i18n-Bmm0-lrE.js";
import { c as g, p as _ } from "./shortcuts-B95c3xJg.js";
import { t as v } from "./resolve-length-BB4vMBTX.js";
import { t as y } from "./styles-QZza-cKi.js";
import "../bk-breadcrumbs.js";
import "../bk-button.js";
import "./bk-icon-S07KCBiH.js";
import "../bk-menu-item.js";
import "../bk-menu-list.js";
import "../bk-tooltip.js";
import "./arrow-up-z-BM_615.js";
import "./check-Bjv5OWln.js";
import "./chevron-down-BFe97OTE.js";
import "./chevron-right-Bzx5RJhM.js";
import "./create-new-folder-VOb2a3R9.js";
import "./folder-iTzswyyq.js";
import "./hard-drive-CmzeebD0.js";
import "./more-horiz-Wcbqp5XR.js";
// dist/internal/late/bk-folder-browser.js
var b = {
	"bk-menu": () => import("../bk-menu.js"),
	"bk-input-text": () => import("../bk-input-text.js"),
	"bk-spinner": () => import("../bk-spinner.js")
};
// dist/i18n/parts/load/components/bk-folder-browser.js
m("en", "components/bk-folder-browser", {
	folderBrowserCreate: "Create folder “{name}”",
	folderBrowserCreating: "Creating folder…",
	folderBrowserEmpty: "This folder contains no folders.",
	folderBrowserHidden: "Show the folders of the path",
	folderBrowserList: "Folders in {folder}",
	folderBrowserName: "Folder name",
	folderBrowserNameDots: "Enter a name other than “.” or “..”.",
	folderBrowserNameEmpty: "Enter a name for the folder.",
	folderBrowserNameSlash: "Enter a name without “/” and “\\”.",
	folderBrowserNew: "New folder",
	folderBrowserNoMatches: "No folder matches “{filter}”.",
	folderBrowserPickItem: "Use {name}",
	folderBrowserPlaces: "Go to",
	folderBrowserRoot: "Root folder",
	folderBrowserTrail: "Current folder",
	folderBrowserUp: "Up to “{folder}”"
}), p("components/bk-folder-browser", { de: () => import("./bk-folder-browser-CyEOqO9F.js") });
// dist/components/bk-folder-browser.js
function x(e) {
	let t = e.split(/[\\/]/).filter(Boolean);
	return e.includes("\\") ? t.map((e, n) => ({
		name: e,
		path: n === 0 ? `${e}\\` : t.slice(0, n + 1).join("\\")
	})) : [{
		name: "/",
		path: "/"
	}, ...t.map((e, n) => ({
		name: e,
		path: `/${t.slice(0, n + 1).join("/")}`
	}))];
}
function S(e, t) {
	let n = e.includes("\\") ? "\\" : "/";
	return e.endsWith(n) ? `${e}${t}` : `${e}${n}${t}`;
}
var C = (e) => e.split(/[\\/]/).filter(Boolean).at(-1) ?? e, w = 4, T = "Mod+Enter", E = g() ? "Mod+ArrowUp" : "Alt+ArrowUp", D = new l(b, "bk-menu"), O = new l(b, "bk-input-text", "bk-spinner"), k = class extends n {
	static properties = {
		path: {},
		folders: { attribute: !1 },
		places: { attribute: !1 },
		filter: {},
		creatable: { type: Boolean },
		pickable: { type: Boolean },
		creating: { state: !0 },
		draft: { state: !0 },
		busy: { state: !0 },
		nameError: { state: !0 },
		narrow: { state: !0 }
	};
	i18n = new h(this);
	loader = new f(this);
	request = 0;
	narrowBelow = 0;
	sizer = a(([e]) => {
		let t = e.contentRect.width < this.narrowBelow;
		t !== this.narrow && (this.narrow = t);
	});
	constructor() {
		super(), this.path = "", this.folders = [], this.places = [], this.filter = "", this.creatable = !1, this.pickable = !1, this.creating = !1, this.draft = "", this.busy = !1, this.nameError = "", this.narrow = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.narrowBelow = v(this, "sm", 480), this.sizer.observe(this);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.sizer.disconnect();
	}
	startCreate(e = "") {
		this.creatable && !this.busy && (this.creating = !0, this.draft = e, this.nameError = "", this.updateComplete.then(() => this.nameField?.focus()));
	}
	cancelCreate() {
		this.request++, this.creating = !1, this.busy = !1, this.draft = "", this.nameError = "";
	}
	get nameField() {
		return this.renderRoot?.querySelector(".create bk-input-text") ?? null;
	}
	willUpdate(e) {
		e.has("path") && this.hasUpdated && this.creating && this.cancelCreate(), e.has("creatable") && !this.creatable && this.creating && this.cancelCreate(), this.loader.set(this.busy), this.needsMenu && D.start(), this.creatable && O.start();
	}
	get needsMenu() {
		return this.places.length > 0 || x(this.path).length > w;
	}
	async getUpdateComplete() {
		let e = await super.getUpdateComplete();
		return await c(this.needsMenu && D.start(), this.creatable && O.start()), e;
	}
	go(e) {
		e && e !== this.path && s(this, "navigate", { path: e }, !0);
	}
	pick(e) {
		this.pickable && e && s(this, "pick", { path: e }, !0);
	}
	confirm(e) {
		if (!this.creatable || this.busy) return;
		let t = e.trim();
		this.draft = e;
		let n = t ? t === "." || t === ".." ? "folderBrowserNameDots" : /[\\/]/.test(t) ? "folderBrowserNameSlash" : "" : "folderBrowserNameEmpty";
		if (n) {
			this.nameError = this.i18n.t(n), this.nameField?.focus();
			return;
		}
		this.nameError = "", this.busy = !0;
		let r = ++this.request, i = this.path;
		s(this, "create", {
			name: t,
			parent: i,
			path: S(i, t),
			done: (e) => {
				if (r !== this.request) return;
				if (this.request++, this.busy = !1, e) {
					this.nameError = e, this.updateComplete.then(() => this.nameField?.focus());
					return;
				}
				let t = this.matches(":focus-within");
				this.creating = !1, this.draft = "", t && this.updateComplete.then(() => this.renderRoot.querySelector(".new")?.focus());
			}
		});
	}
	onNameKeydown = (e) => {
		if (!e.isComposing) {
			if (e.key === "Enter") e.preventDefault(), this.confirm(e.currentTarget.value);
			else if (e.key === "Escape") {
				if (e.preventDefault(), e.stopPropagation(), this.busy) return;
				this.cancelCreate(), this.updateComplete.then(() => this.renderRoot.querySelector(".new")?.focus());
			}
		}
	};
	onNameInput = (e) => {
		this.draft = e.currentTarget.value, this.nameError &&= "";
	};
	onNameBlur = (e) => {
		let t = e.currentTarget;
		this.busy || t.value.trim() || e.relatedTarget && t.contains(e.relatedTarget) || this.cancelCreate();
	};
	onListSelect = (e) => {
		e.stopPropagation(), e.detail.item.hasAttribute("data-create") ? this.startCreateAndConfirm(this.filter.trim()) : e.detail.item.hasAttribute("data-up") ? this.goUp() : this.go(e.detail.value);
	};
	startCreateAndConfirm(e) {
		this.startCreate(e), this.updateComplete.then(() => this.confirm(e));
	}
	get parentPath() {
		let e = x(this.path);
		return e.length > 1 ? e[e.length - 2].path : "";
	}
	goUp() {
		this.parentPath && this.go(this.parentPath);
	}
	onListKeydown = (e) => {
		if (_(e, E) && this.parentPath) {
			e.preventDefault(), e.stopPropagation(), this.goUp();
			return;
		}
		if (!this.pickable || !_(e, T)) return;
		let t = e.target.closest?.("bk-menu-item");
		t && !t.hasAttribute("data-create") && (e.preventDefault(), e.stopPropagation(), t.hasAttribute("data-up") || this.pick(t.value));
	};
	onPlaceSelect = (e) => {
		e.stopPropagation(), this.go(e.detail.value), this.requestUpdate();
	};
	onPickClick(e, t) {
		e.preventDefault(), e.stopPropagation(), this.pick(t);
	}
	static styles = [y, r`
    :host { display: flex; flex-direction: column; gap: var(--bk-folder-browser-gap, var(--bk-space-1)); min-width: 0; min-height: 0; }
    /* The header and the empty text stand on the edge of the rows: the folder icons start at the padding of a row. */
    :host { --_bk-folder-browser-pi: var(--bk-folder-browser-padding-inline, var(--bk-row-pad-inline)); }
    .header {
      display: flex; align-items: center; gap: var(--bk-folder-browser-header-gap, var(--bk-space-2)); flex: none;
      padding-inline: var(--_bk-folder-browser-pi);
      padding-block-end: var(--bk-folder-browser-header-padding, var(--bk-space-1));
      border-block-end: var(--bk-border-width) solid var(--bk-folder-browser-divider, var(--bk-line));
    }
    /* The buttons stay on the first row; a long trail wraps its steps. */
    .header bk-breadcrumbs { flex: 1 1 0; min-width: 0; }
    /* The root step and the menu of the hidden steps: an icon in the line of the trail. The root icon starts on the axis
       of the folder icons of the rows. The hit area extends to a full target. */
    .root, .icon-step {
      display: inline-flex; align-items: center; justify-content: center; vertical-align: top; position: relative;
      flex: none; overflow: visible; min-block-size: var(--bk-target-min); border-radius: var(--bk-radius-sm); --bk-icon-size: var(--bk-icon-sm);
    }
    .root::before, .icon-step::before, .places-trigger::before { content: ""; position: absolute; inset-block: 0; inset-inline: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .hidden-steps, .places { flex: none; overflow: visible; display: inline-flex; align-items: center; vertical-align: top; }
    /* The "Go to" menu: the first step and a caret. The first step stays on the axis of the folder icons. */
    .places-trigger {
      display: inline-flex; align-items: center; gap: var(--bk-space-0); vertical-align: top; position: relative;
      min-block-size: var(--bk-target-min); margin: 0; padding: 0; border: 0; background: none; cursor: pointer;
      font: inherit; color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); border-radius: var(--bk-radius-sm); --bk-icon-size: var(--bk-icon-sm);
    }
    .places-trigger .caret { --bk-icon-size: var(--bk-icon-xs, var(--bk-icon-sm)); }
    @media (hover: hover) { .places-trigger:hover { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); } }
    .places-trigger:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    /* Without the parent folder, the current folder is the only step with text: it fills the rest of the row. */
    .fill { flex-shrink: 1; max-inline-size: none; }
    .icon-step {
      margin: 0; padding: 0; border: 0; background: none; cursor: pointer;
      color: var(--bk-breadcrumbs-fg, var(--bk-text-muted)); inline-size: var(--bk-icon-sm);
    }
    @media (hover: hover) { .icon-step:hover { color: var(--bk-breadcrumbs-fg-hover, var(--bk-text)); background: var(--bk-hover); } }
    .icon-step:active { background: var(--bk-pressed); }
    .icon-step:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .hidden-steps:not(:defined) > :not([slot="trigger"]) { display: none; }
    .tools { flex: none; display: flex; align-items: center; gap: var(--bk-space-1); }
    /* The icon of the last ghost button ends on the axis of the chevrons of the rows. A soft button keeps its box on the edge. */
    .tools > .new:last-child {
      margin-inline-end: round(calc((var(--bk-control-icon-sm) - var(--bk-button-height-sm, var(--bk-control-sm))) / 2), 1px);
    }
    /* The menu of the places loads late; its trigger shows at once. */
    bk-menu:not(:defined) > :not([slot="trigger"]) { display: none; }
    .empty { margin: 0; padding: var(--bk-space-3) var(--_bk-folder-browser-pi); color: var(--bk-folder-browser-muted, var(--bk-text-muted)); font-size: var(--bk-text-sm); }
    .scroll { flex: 1 1 auto; min-height: 0; overflow: auto; }
    .create {
      display: flex; align-items: start; gap: var(--bk-row-gap);
      padding: var(--bk-folder-browser-create-padding, var(--bk-space-1) var(--_bk-folder-browser-pi));
    }
    /* The folder icon of the row is on the axis of the icons of the rows, centred on the field. */
    .create > bk-icon {
      flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-sm);
      margin-block-start: round(calc((var(--bk-control-sm) - var(--bk-icon-sm)) / 2), 1px);
    }
    .create bk-input-text { flex: 1; min-width: 0; --bk-field-width: 100%; }
    .create bk-input-text:not(:defined) { display: none; }
    mark {
      background: none; color: var(--bk-folder-browser-match-color, var(--bk-accent-text));
      font-weight: var(--bk-folder-browser-match-weight, var(--bk-weight-semibold));
    }
    /* The pick button: a pointer target at the end of the row. The row keeps its height. */
    .pick {
      flex: none; display: inline-grid; place-items: center; position: relative;
      inline-size: var(--bk-folder-browser-pick-size, var(--bk-space-6)); block-size: var(--bk-folder-browser-pick-size, var(--bk-space-6));
      margin-block: calc(-1 * var(--bk-space-1)); border-radius: var(--bk-radius-sm);
      color: var(--bk-folder-browser-pick-fg, var(--bk-text-muted)); cursor: pointer;
      transition: background-color var(--bk-duration-fast), color var(--bk-duration-fast);
    }
    .pick bk-icon { color: inherit; --bk-icon-size: var(--bk-icon-sm); }
    .pick::before { content: ""; position: absolute; inset-inline: 0; inset-block: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    @media (hover: hover) { .pick:hover { background: var(--bk-folder-browser-pick-hover-bg, var(--bk-hover)); color: var(--bk-text); } }
    .pick:active { background: var(--bk-pressed); }
    .end { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    .chevron { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-sm); }
    :host(:dir(rtl)) .chevron { scale: -1 1; }
    @media (forced-colors: active) { mark { color: Highlight; } }
  `];
	renderTrail() {
		let n = x(this.path), r = n.length - 1, a = [], o = (n, i, o = "") => {
			let s = n.path === "/", c = s ? this.i18n.t("folderBrowserRoot") : n.name, l = s ? e`<bk-icon name="hard-drive"></bk-icon>` : n.name;
			return a.push(e`<bk-tooltip for=${`step-${i}`} content=${n.path}></bk-tooltip>`), i === r ? e`<span id=${`step-${i}`} class=${s ? "root" : o} role=${s ? "img" : t} aria-label=${s ? c : t}>${l}</span>` : e`<button id=${`step-${i}`} type="button" class=${s ? "root" : ""} aria-label=${s ? c : t}
            @click=${() => this.go(n.path)}>${l}</button>`;
		}, s = (n) => {
			if (!this.places.length) return o(n, 0);
			let r = n.path === "/", s = r ? this.i18n.t("folderBrowserRoot") : n.name, c = this.i18n.t("folderBrowserPlaces");
			return a.push(e`<bk-tooltip for="step-0" content=${c}></bk-tooltip>`), e`<bk-menu class="places" label=${c} @select=${this.onPlaceSelect}>
        <button id="step-0" slot="trigger" type="button" class="places-trigger" aria-label=${r ? c : t}>${r ? e`<bk-icon name="hard-drive"></bk-icon>` : n.name}<bk-icon class="caret" name="chevron-down"></bk-icon></button>
        <bk-menu-item type="radio" name="place" value=${n.path} icon="hard-drive" title=${n.path} .checked=${i(n.path === this.path)}>${s}</bk-menu-item>
        ${this.places.filter((e) => e.path !== n.path).map((t) => e`<bk-menu-item type="radio" name="place" value=${t.path} icon=${t.icon || "folder"}
          title=${t.path} .checked=${i(t.path === this.path)}>${t.label || C(t.path) || t.path}</bk-menu-item>`)}
      </bk-menu>`;
		};
		if (n.length <= w) return {
			crumbs: n.map((e, t) => t === 0 ? s(e) : o(e, t)),
			tips: a
		};
		let c = this.i18n.t("folderBrowserHidden"), l = [
			s(n[0]),
			e`<bk-menu class="hidden-steps" label=${c} @select=${this.onPlaceSelect}>
        <button id="step-menu" slot="trigger" type="button" class="icon-step" aria-label=${c}><bk-icon name="more-horiz"></bk-icon></button>
        ${n.slice(1, -1).map((t) => e`<bk-menu-item value=${t.path} icon="folder" title=${t.path}>${t.name}</bk-menu-item>`)}
      </bk-menu>`,
			this.narrow ? t : o(n[r - 1], r - 1),
			o(n[r], r, this.narrow ? "fill" : "")
		];
		return a.push(e`<bk-tooltip for="step-menu" content=${c}></bk-tooltip>`), {
			crumbs: l,
			tips: a
		};
	}
	renderHeader() {
		let n = this.renderTrail(), r = this.creatable ? e`<bk-button class="new" variant="ghost" size="sm" icon="create-new-folder"
        label=${this.i18n.t("folderBrowserNew")} ?disabled=${this.busy} @click=${() => this.startCreate()}></bk-button>` : t;
		return e`<div class="header" part="header">
      <bk-breadcrumbs nowrap label=${this.i18n.t("folderBrowserTrail")}>${n.crumbs}</bk-breadcrumbs>${n.tips}
      ${this.creatable ? e`<div class="tools">${r}</div>` : t}
    </div>`;
	}
	renderCreate() {
		return !this.creatable || !this.creating ? t : e`<div class="create" part="create" aria-busy=${this.busy ? "true" : "false"}>
      <bk-icon name="create-new-folder"></bk-icon>
      <bk-input-text size="sm" aria-label=${this.i18n.t("folderBrowserName")} placeholder=${this.i18n.t("folderBrowserName")}
        autocomplete="off" spellcheck="false" .value=${i(this.draft)} .error=${this.nameError} ?readonly=${this.busy}
        @keydown=${this.onNameKeydown} @input=${this.onNameInput} @focusout=${this.onNameBlur}>
        ${this.loader.visible ? e`<bk-spinner slot="end" label=${this.i18n.t("folderBrowserCreating")}></bk-spinner>` : t}
      </bk-input-text>
    </div>`;
	}
	render() {
		let n = C(this.path) || this.path, r = this.filter.trim(), i = this.i18n.locale, a = r ? this.folders.filter((e) => u(e.name, r, i) !== null) : this.folders, o = this.creatable && !!r && !this.folders.some((e) => e.name === r), s = (e) => this.i18n.t("folderBrowserPickItem", { name: e }), c = r ? "" : this.parentPath, l = c === "/" ? "/" : C(c), f = !a.length && !o, p = !f || c ? e`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: n })}
          @select=${this.onListSelect} @keydown=${{
			handleEvent: this.onListKeydown,
			capture: !0
		}}>
          ${c ? e`<bk-menu-item data-up icon="arrow-up" value=${c} title=${c} shortcut=${E}>${this.i18n.t("folderBrowserUp", { folder: l })}</bk-menu-item>` : t}
          ${o ? e`<bk-menu-item data-create icon="create-new-folder" value="">${this.i18n.t("folderBrowserCreate", { name: r })}</bk-menu-item>` : t}
          ${a.map((n) => e`<bk-menu-item value=${n.path} title=${n.path} icon="folder" shortcut=${this.pickable ? T : t}>${r ? d(n.name, r, i) : n.name}
            <span slot="end" class="end">${this.pickable ? e`<span class="pick" aria-hidden="true" title=${s(n.name)}
              @click=${(e) => this.onPickClick(e, n.path)}><bk-icon name="check"></bk-icon></span>` : t}<bk-icon class="chevron" name="chevron-right"></bk-icon></span></bk-menu-item>`)}
        </bk-menu-list>` : t, m = f ? e`<p class="empty"><slot name="empty">${this.i18n.t(r && this.folders.length ? "folderBrowserNoMatches" : "folderBrowserEmpty", { filter: r })}</slot></p>` : t;
		return e`${this.renderHeader()}<div class="scroll">${this.renderCreate()}${p}${m}</div>`;
	}
};
o("bk-folder-browser", k);
export { S as n, x as r, k as t };
