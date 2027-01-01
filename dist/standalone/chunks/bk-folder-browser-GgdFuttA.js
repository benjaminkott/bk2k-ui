import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./typeahead-CTUSPo-a.js";
import "./../bk-menu-divider.js";
import "./../bk-menu-label.js";
import { $ as e, K as t, Y as v, _, c, ct as h, it as o, t as s, tt as i } from "./base-BmP-RTiA.js";
import { d, f, u } from "./parts-Ck7O1K0a.js";
import { A as l, Q as p, T, a, ot as g } from "./common-CB91Ehn2.js";
import { _ as r } from "./state-C5jUTwtS.js";
import { n, t as y } from "./match-4JuQUcZx.js";
import "../bk-breadcrumbs.js";
import "../bk-menu-item.js";
import "../bk-menu-list.js";
import "./icons-shared-CPoecUeC.js";
import "./create-new-folder-CkAh3EBv.js";
import "./folder-DOTIdAaR.js";
import "./hard-drive-BKE0xh2c.js";
// dist/internal/late/bk-folder-browser.js
var b = {
	"bk-menu": () => import("../bk-menu.js"),
	"bk-input-text": () => import("../bk-input-text.js"),
	"bk-spinner": () => import("../bk-spinner.js")
};
// dist/i18n/parts/en/components/bk-folder-browser.js
c("en", "components/bk-folder-browser", {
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
});
// dist/components/bk-folder-browser.js
function x(e) {
	let t = e.split(/[\\/]/).filter(Boolean);
	return e.includes("\\") ? t.map((e, v) => ({
		name: e,
		path: v === 0 ? `${e}\\` : t.slice(0, v + 1).join("\\")
	})) : [{
		name: "/",
		path: "/"
	}, ...t.map((e, v) => ({
		name: e,
		path: `/${t.slice(0, v + 1).join("/")}`
	}))];
}
function S(e, t) {
	let v = e.includes("\\") ? "\\" : "/";
	return e.endsWith(v) ? `${e}${t}` : `${e}${v}${t}`;
}
var C = (e) => e.split(/[\\/]/).filter(Boolean).at(-1) ?? e, w = 4, m = "Mod+Enter", E = T() ? "Mod+ArrowUp" : "Alt+ArrowUp", D = new u(b, "bk-menu"), O = new u(b, "bk-input-text", "bk-spinner"), k = class extends v {
	static properties = {
		path: {},
		folders: {
			attribute: !1,
			hasChanged: a
		},
		places: {
			attribute: !1,
			hasChanged: a
		},
		filter: {},
		creatable: { type: Boolean },
		pickable: { type: Boolean },
		creating: { state: !0 },
		draft: { state: !0 },
		busy: { state: !0 },
		nameError: { state: !0 },
		narrow: { state: !0 }
	};
	i18n = new s(this);
	loader = new g(this);
	request = 0;
	narrowBelow = 0;
	sizer = e(([e]) => {
		let t = e.contentRect.width < this.narrowBelow;
		t !== this.narrow && (this.narrow = t);
	});
	constructor() {
		super(), this.path = "", this.folders = [], this.places = [], this.filter = "", this.creatable = !1, this.pickable = !1, this.creating = !1, this.draft = "", this.busy = !1, this.nameError = "", this.narrow = !1;
	}
	connectedCallback() {
		super.connectedCallback(), this.narrowBelow = p(this, "sm", 480), this.sizer.observe(this);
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
	async settling() {
		await d(this.needsMenu && D.start(), this.creatable && O.start());
	}
	go(e) {
		e && e !== this.path && r(this, "navigate", { path: e }, !0);
	}
	pick(e) {
		this.pickable && e && r(this, "pick", { path: e }, !0);
	}
	confirm(e) {
		if (!this.creatable || this.busy) return;
		let t = e.trim();
		this.draft = e;
		let v = t ? t === "." || t === ".." ? "folderBrowserNameDots" : /[\\/]/.test(t) ? "folderBrowserNameSlash" : "" : "folderBrowserNameEmpty";
		if (v) {
			this.nameError = this.i18n.t(v), this.nameField?.focus();
			return;
		}
		this.nameError = "", this.busy = !0;
		let _ = ++this.request, c = this.path;
		r(this, "create", {
			name: t,
			parent: c,
			path: S(c, t),
			done: (e) => {
				if (_ !== this.request) return;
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
		if (l(e, E) && this.parentPath) {
			e.preventDefault(), e.stopPropagation(), this.goUp();
			return;
		}
		if (!this.pickable || !l(e, m)) return;
		let t = e.target.closest?.("bk-menu-item");
		t && !t.hasAttribute("data-create") && (e.preventDefault(), e.stopPropagation(), t.hasAttribute("data-up") || this.pick(t.value));
	};
	onPlaceSelect = (e) => {
		e.stopPropagation(), this.go(e.detail.value), this.requestUpdate();
	};
	onPickClick(e, t) {
		e.preventDefault(), e.stopPropagation(), this.pick(t);
	}
	static styles = [_, h`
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
		let e = x(this.path), t = e.length - 1, v = [], _ = (e, _, c = "") => {
			let h = e.path === "/", s = h ? this.i18n.t("folderBrowserRoot") : e.name, d = h ? o`<bk-icon name="hard-drive"></bk-icon>` : e.name;
			return v.push(o`<bk-tooltip for=${`step-${_}`} content=${e.path}></bk-tooltip>`), _ === t ? o`<span id=${`step-${_}`} class=${h ? "root" : c} role=${h ? "img" : i} aria-label=${h ? s : i}>${d}</span>` : o`<button id=${`step-${_}`} type="button" class=${h ? "root" : ""} aria-label=${h ? s : i}
            @click=${() => this.go(e.path)}>${d}</button>`;
		}, c = (e) => {
			if (!this.places.length) return _(e, 0);
			let t = e.path === "/", c = t ? this.i18n.t("folderBrowserRoot") : e.name, h = this.i18n.t("folderBrowserPlaces");
			return v.push(o`<bk-tooltip for="step-0" content=${h}></bk-tooltip>`), o`<bk-menu class="places" label=${h} @select=${this.onPlaceSelect}>
        <button id="step-0" slot="trigger" type="button" class="places-trigger" aria-label=${t ? h : i}>${t ? o`<bk-icon name="hard-drive"></bk-icon>` : e.name}<bk-icon class="caret" name="chevron-down"></bk-icon></button>
        <bk-menu-item type="radio" name="place" value=${e.path} icon="hard-drive" title=${e.path} .checked=${f(e.path === this.path)}>${c}</bk-menu-item>
        ${this.places.filter((t) => t.path !== e.path).map((e) => o`<bk-menu-item type="radio" name="place" value=${e.path} icon=${e.icon || "folder"}
          title=${e.path} .checked=${f(e.path === this.path)}>${e.label || C(e.path) || e.path}</bk-menu-item>`)}
      </bk-menu>`;
		};
		if (e.length <= w) return {
			crumbs: e.map((e, t) => t === 0 ? c(e) : _(e, t)),
			tips: v
		};
		let h = this.i18n.t("folderBrowserHidden"), s = [
			c(e[0]),
			o`<bk-menu class="hidden-steps" label=${h} @select=${this.onPlaceSelect}>
        <button id="step-menu" slot="trigger" type="button" class="icon-step" aria-label=${h}><bk-icon name="more-horiz"></bk-icon></button>
        ${e.slice(1, -1).map((e) => o`<bk-menu-item value=${e.path} icon="folder" title=${e.path}>${e.name}</bk-menu-item>`)}
      </bk-menu>`,
			this.narrow ? i : _(e[t - 1], t - 1),
			_(e[t], t, this.narrow ? "fill" : "")
		];
		return v.push(o`<bk-tooltip for="step-menu" content=${h}></bk-tooltip>`), {
			crumbs: s,
			tips: v
		};
	}
	renderHeader() {
		let e = this.renderTrail(), t = this.creatable ? o`<bk-button class="new" variant="ghost" size="sm" icon="create-new-folder"
        label=${this.i18n.t("folderBrowserNew")} ?disabled=${this.busy} @click=${() => this.startCreate()}></bk-button>` : i;
		return o`<div class="header" part="header">
      <bk-breadcrumbs nowrap label=${this.i18n.t("folderBrowserTrail")}>${e.crumbs}</bk-breadcrumbs>${e.tips}
      ${this.creatable ? o`<div class="tools">${t}</div>` : i}
    </div>`;
	}
	renderCreate() {
		return !this.creatable || !this.creating ? i : o`<div class="create" part="create" aria-busy=${this.busy ? "true" : "false"}>
      <bk-icon name="create-new-folder"></bk-icon>
      <bk-input-text size="sm" aria-label=${this.i18n.t("folderBrowserName")} placeholder=${this.i18n.t("folderBrowserName")}
        autocomplete="off" spellcheck="false" .value=${f(this.draft)} .error=${this.nameError} ?readonly=${this.busy}
        @keydown=${this.onNameKeydown} @input=${this.onNameInput} @focusout=${this.onNameBlur}>
        ${this.loader.visible ? o`<bk-spinner slot="end" label=${this.i18n.t("folderBrowserCreating")}></bk-spinner>` : i}
      </bk-input-text>
    </div>`;
	}
	render() {
		let e = C(this.path) || this.path, t = this.filter.trim(), v = this.i18n.locale, _ = t ? this.folders.filter((e) => n(e.name, t, v) !== null) : this.folders, c = this.creatable && !!t && !this.folders.some((e) => e.name === t), h = (e) => this.i18n.t("folderBrowserPickItem", { name: e }), s = t ? "" : this.parentPath, d = s === "/" ? "/" : C(s), f = !_.length && !c, u = !f || s ? o`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: e })}
          @select=${this.onListSelect} @keydown=${{
			handleEvent: this.onListKeydown,
			capture: !0
		}}>
          ${s ? o`<bk-menu-item data-up icon="arrow-up" value=${s} title=${s} shortcut=${E}>${this.i18n.t("folderBrowserUp", { folder: d })}</bk-menu-item>` : i}
          ${c ? o`<bk-menu-item data-create icon="create-new-folder" value="">${this.i18n.t("folderBrowserCreate", { name: t })}</bk-menu-item>` : i}
          ${_.map((e) => o`<bk-menu-item value=${e.path} title=${e.path} icon="folder" shortcut=${this.pickable ? m : i}>${t ? y(e.name, t, v) : e.name}
            <span slot="end" class="end">${this.pickable ? o`<span class="pick" aria-hidden="true" title=${h(e.name)}
              @click=${(t) => this.onPickClick(t, e.path)}><bk-icon name="check"></bk-icon></span>` : i}<bk-icon class="chevron" name="chevron-right"></bk-icon></span></bk-menu-item>`)}
        </bk-menu-list>` : i, l = f ? o`<p class="empty"><slot name="empty">${this.i18n.t(t && this.folders.length ? "folderBrowserNoMatches" : "folderBrowserEmpty", { filter: t })}</slot></p>` : i;
		return o`${this.renderHeader()}<div class="scroll">${this.renderCreate()}${u}${l}</div>`;
	}
};
t("bk-folder-browser", k);
export { S as n, x as r, k as t };
