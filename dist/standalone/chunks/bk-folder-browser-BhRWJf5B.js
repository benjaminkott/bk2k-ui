import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./typeahead-CTUSPo-a.js";
import "./../bk-menu-divider.js";
import "./../bk-menu-label.js";
import { X as e, _ as t, at as n, c, et as i, lt as h, nt as o, q as s, t as r } from "./base-BHYrK8c5.js";
import { d, f, u } from "./parts-wdcVs4U-.js";
import { A as l, Q as p, T, a, ot as g } from "./common-DByvcmBg.js";
import { _ } from "./state-C5jUTwtS.js";
import { n as v, t as y } from "./match-BtieAuj3.js";
import "../bk-breadcrumbs.js";
import "../bk-menu-item.js";
import "../bk-menu-list.js";
import "./icons-shared-D12Y9uf9.js";
import "./create-new-folder-CHYnT2GT.js";
import "./folder-CIRWLsGk.js";
import "./hard-drive-BePOYM9l.js";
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
var C = (e) => e.split(/[\\/]/).filter(Boolean).at(-1) ?? e, w = 4, m = "Mod+Enter", E = T() ? "Mod+ArrowUp" : "Alt+ArrowUp", D = new u(b, "bk-menu"), O = new u(b, "bk-input-text", "bk-spinner"), k = class extends e {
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
	i18n = new r(this);
	loader = new g(this);
	request = 0;
	narrowBelow = 0;
	sizer = i(([e]) => {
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
		e && e !== this.path && _(this, "navigate", { path: e }, !0);
	}
	pick(e) {
		this.pickable && e && _(this, "pick", { path: e }, !0);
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
		let c = ++this.request, i = this.path;
		_(this, "create", {
			name: t,
			parent: i,
			path: S(i, t),
			done: (e) => {
				if (c !== this.request) return;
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
	static styles = [t, h`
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
		let e = x(this.path), t = e.length - 1, c = [], i = (e, i, h = "") => {
			let s = e.path === "/", r = s ? this.i18n.t("folderBrowserRoot") : e.name, d = s ? n`<bk-icon name="hard-drive"></bk-icon>` : e.name;
			return c.push(n`<bk-tooltip for=${`step-${i}`} content=${e.path}></bk-tooltip>`), i === t ? n`<span id=${`step-${i}`} class=${s ? "root" : h} role=${s ? "img" : o} aria-label=${s ? r : o}>${d}</span>` : n`<button id=${`step-${i}`} type="button" class=${s ? "root" : ""} aria-label=${s ? r : o}
            @click=${() => this.go(e.path)}>${d}</button>`;
		}, h = (e) => {
			if (!this.places.length) return i(e, 0);
			let t = e.path === "/", h = t ? this.i18n.t("folderBrowserRoot") : e.name, s = this.i18n.t("folderBrowserPlaces");
			return c.push(n`<bk-tooltip for="step-0" content=${s}></bk-tooltip>`), n`<bk-menu class="places" label=${s} @select=${this.onPlaceSelect}>
        <button id="step-0" slot="trigger" type="button" class="places-trigger" aria-label=${t ? s : o}>${t ? n`<bk-icon name="hard-drive"></bk-icon>` : e.name}<bk-icon class="caret" name="chevron-down"></bk-icon></button>
        <bk-menu-item type="radio" name="place" value=${e.path} icon="hard-drive" title=${e.path} .checked=${f(e.path === this.path)}>${h}</bk-menu-item>
        ${this.places.filter((t) => t.path !== e.path).map((e) => n`<bk-menu-item type="radio" name="place" value=${e.path} icon=${e.icon || "folder"}
          title=${e.path} .checked=${f(e.path === this.path)}>${e.label || C(e.path) || e.path}</bk-menu-item>`)}
      </bk-menu>`;
		};
		if (e.length <= w) return {
			crumbs: e.map((e, t) => t === 0 ? h(e) : i(e, t)),
			tips: c
		};
		let s = this.i18n.t("folderBrowserHidden"), r = [
			h(e[0]),
			n`<bk-menu class="hidden-steps" label=${s} @select=${this.onPlaceSelect}>
        <button id="step-menu" slot="trigger" type="button" class="icon-step" aria-label=${s}><bk-icon name="more-horiz"></bk-icon></button>
        ${e.slice(1, -1).map((e) => n`<bk-menu-item value=${e.path} icon="folder" title=${e.path}>${e.name}</bk-menu-item>`)}
      </bk-menu>`,
			this.narrow ? o : i(e[t - 1], t - 1),
			i(e[t], t, this.narrow ? "fill" : "")
		];
		return c.push(n`<bk-tooltip for="step-menu" content=${s}></bk-tooltip>`), {
			crumbs: r,
			tips: c
		};
	}
	renderHeader() {
		let e = this.renderTrail(), t = this.creatable ? n`<bk-button class="new" variant="ghost" size="sm" icon="create-new-folder"
        label=${this.i18n.t("folderBrowserNew")} ?disabled=${this.busy} @click=${() => this.startCreate()}></bk-button>` : o;
		return n`<div class="header" part="header">
      <bk-breadcrumbs nowrap label=${this.i18n.t("folderBrowserTrail")}>${e.crumbs}</bk-breadcrumbs>${e.tips}
      ${this.creatable ? n`<div class="tools">${t}</div>` : o}
    </div>`;
	}
	renderCreate() {
		return !this.creatable || !this.creating ? o : n`<div class="create" part="create" aria-busy=${this.busy ? "true" : "false"}>
      <bk-icon name="create-new-folder"></bk-icon>
      <bk-input-text size="sm" aria-label=${this.i18n.t("folderBrowserName")} placeholder=${this.i18n.t("folderBrowserName")}
        autocomplete="off" spellcheck="false" .value=${f(this.draft)} .error=${this.nameError} ?readonly=${this.busy}
        @keydown=${this.onNameKeydown} @input=${this.onNameInput} @focusout=${this.onNameBlur}>
        ${this.loader.visible ? n`<bk-spinner slot="end" label=${this.i18n.t("folderBrowserCreating")}></bk-spinner>` : o}
      </bk-input-text>
    </div>`;
	}
	render() {
		let e = C(this.path) || this.path, t = this.filter.trim(), c = this.i18n.locale, i = t ? this.folders.filter((e) => v(e.name, t, c) !== null) : this.folders, h = this.creatable && !!t && !this.folders.some((e) => e.name === t), s = (e) => this.i18n.t("folderBrowserPickItem", { name: e }), r = t ? "" : this.parentPath, d = r === "/" ? "/" : C(r), f = !i.length && !h, u = !f || r ? n`<bk-menu-list part="list" label=${this.i18n.t("folderBrowserList", { folder: e })}
          @select=${this.onListSelect} @keydown=${{
			handleEvent: this.onListKeydown,
			capture: !0
		}}>
          ${r ? n`<bk-menu-item data-up icon="arrow-up" value=${r} title=${r} shortcut=${E}>${this.i18n.t("folderBrowserUp", { folder: d })}</bk-menu-item>` : o}
          ${h ? n`<bk-menu-item data-create icon="create-new-folder" value="">${this.i18n.t("folderBrowserCreate", { name: t })}</bk-menu-item>` : o}
          ${i.map((e) => n`<bk-menu-item value=${e.path} title=${e.path} icon="folder" shortcut=${this.pickable ? m : o}>${t ? y(e.name, t, c) : e.name}
            <span slot="end" class="end">${this.pickable ? n`<span class="pick" aria-hidden="true" title=${s(e.name)}
              @click=${(t) => this.onPickClick(t, e.path)}><bk-icon name="check"></bk-icon></span>` : o}<bk-icon class="chevron" name="chevron-right"></bk-icon></span></bk-menu-item>`)}
        </bk-menu-list>` : o, l = f ? n`<p class="empty"><slot name="empty">${this.i18n.t(t && this.folders.length ? "folderBrowserNoMatches" : "folderBrowserEmpty", { filter: t })}</slot></p>` : o;
		return n`${this.renderHeader()}<div class="scroll">${this.renderCreate()}${u}${l}</div>`;
	}
};
s("bk-folder-browser", k);
export { S as n, x as r, k as t };
