import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/if-defined-Jy3ojgpy.js";
import "./chunks/directive-CwRgozUW.js";
import "./chunks/style-map-BYZZXTL2.js";
import "./chunks/host-vars-DdccxEVF.js";
import "./chunks/slots-BVo3O-Mr.js";
import "./chunks/hue-BGQ_SqsS.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/info-oLiVyFm8.js";
import "./chunks/warning-BcdURHAe.js";
import "./bk-status-dot.js";
import "./chunks/check-CGQetfNS.js";
import "./chunks/image-zgX7Vxhn.js";
import "./chunks/person-HLMahhIH.js";
import "./chunks/remove-DYF_4AwL.js";
import "./chunks/schedule-DXn2cRCi.js";
import "./bk-avatar.js";
import "./chunks/loading-Dq5VQUWD.js";
import "./bk-skeleton.js";
import "./chunks/shortcuts-YgZS8YMW.js";
import { a as e, n as t, t as n, u as r } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/define-WfZfIn-y.js";
import { n as a } from "./chunks/events-CslF_ewR.js";
import { c, l, t as o } from "./chunks/i18n-PfFKELlG.js";
import { t as s } from "./chunks/state-CaskPMOf.js";
import { C as u, t as d } from "./chunks/styles-BFPFCrrC.js";
import { r as f } from "./chunks/options-DF6EcBAG.js";
import "./chunks/bk-icon-DaJR7MpX.js";
import "./bk-kbd.js";
import "./bk-spinner.js";
import { n as p } from "./chunks/scroll-CM_RS1CY.js";
import "./chunks/arrow-forward-BjmV60AD.js";
import "./chunks/chevron-right-C5EFg70Y.js";
import "./chunks/description-f66FNSjr.js";
import { n as m, r as h } from "./chunks/match-BR7lDvXv.js";
import "./chunks/label-DmUQDmlB.js";
import "./chunks/search-JvoKTUkt.js";
// dist/i18n/parts/load/components/bk-command-menu.js
l("en", "components/bk-command-menu", {
	commandNavigate: "to navigate",
	commandNoResults: "No results",
	commandNoResultsFor: "No results for “{query}”",
	commandPlaceholder: "Search or run a command",
	commandRecent: "Recent",
	commandResultCount: {
		one: "{count} result",
		other: "{count} results"
	},
	commandResults: "Results",
	commandSelect: "to select",
	loading: "Loading…"
}), c("components/bk-command-menu", { de: () => import("./chunks/bk-command-menu-Bf3Xd0ZQ.js") });
// dist/components/bk-command-menu.js
var g = 5, _ = 0;
function v(e, t, n) {
	return h(`${e.label} ${(e.keywords ?? []).join(" ")}`, t, n);
}
var y = class extends n {
	static shadowRootOptions = {
		...n.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		items: { attribute: !1 },
		search: { attribute: !1 },
		query: {},
		recentKey: { attribute: "recent-key" },
		debounce: { type: Number },
		placeholder: {},
		emptyText: { attribute: "empty-text" },
		activeIndex: { state: !0 },
		loading: { state: !0 },
		results: { state: !0 },
		recent: { state: !0 }
	};
	key = `bk-cm-${++_}`;
	i18n = new o(this);
	groups = [];
	flat = [];
	timer;
	controller;
	constructor() {
		super(), this.items = [], this.query = "", this.debounce = 150, this.placeholder = "", this.emptyText = "", this.activeIndex = 0, this.loading = !1, this.results = [], this.recent = [];
	}
	static styles = [
		d,
		u,
		f,
		r`
    :host {
      display: flex; flex-direction: column; min-height: 0; overflow: hidden;
      /* Content role: no surface of its own; the container (bk-surface, the palette's modal surface) provides it. */
      background: var(--bk-command-menu-bg, transparent); color: var(--bk-command-menu-fg, var(--bk-text));
      border: var(--bk-command-menu-border, 0); border-radius: var(--bk-command-menu-radius, inherit);
      box-shadow: var(--bk-command-menu-shadow, none); font-family: var(--bk-font);
      --_bk-command-menu-search-h: var(--bk-command-menu-search-height, calc(var(--bk-space-12) + var(--bk-space-2)));
    }
    .search {
      display: flex; align-items: center; gap: var(--bk-space-3); flex: none;
      padding: 0 var(--bk-space-4); min-block-size: var(--_bk-command-menu-search-h); border-bottom: var(--bk-border-width) solid var(--bk-line);
    }
    .search > bk-icon { flex: none; color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-md); }
    input {
      flex: 1; min-width: 0; block-size: var(--_bk-command-menu-search-h); border: 0; padding: 0; background: transparent; color: inherit; outline: none;
      font: inherit; font-size: var(--bk-command-menu-input-size, var(--bk-type-lead));
    }
    input::placeholder { color: var(--bk-text-faint); opacity: 1; }
    input::-webkit-search-cancel-button { display: none; }
    .search bk-spinner { flex: none; color: var(--bk-text-muted); }

    .list {
      flex: 1 1 auto; min-height: 0; max-block-size: var(--bk-command-menu-max-height, min(var(--bk-popup-height-lg), 60vh));
      overflow: auto; overscroll-behavior: contain; padding: var(--bk-command-menu-padding, var(--bk-space-2));
      scroll-padding-block: var(--bk-space-8) var(--bk-space-2);
    }
    .list:empty { display: none; }
    [role="group"] { display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-listbox-option-spacing, var(--bk-row-spacing)); }
    [role="group"] + [role="group"] { margin-block-start: var(--bk-space-2); }
    /* Listbox rows (optionStyles); the highlighted option (aria-activedescendant, aria-selected) looks like a hovered one: the pointer moves the highlight. */
    .list {
      --_bk-opt-height: var(--bk-listbox-option-height, var(--bk-control-md));
      --_bk-opt-pad-block: var(--bk-listbox-row-pad, var(--bk-row-pad));
      --_bk-opt-hover: var(--bk-command-menu-option-hover-bg, var(--bk-listbox-option-hover-bg, var(--bk-hover)));
      --_bk-opt-active: var(--_bk-opt-hover);
      --_bk-opt-pressed: var(--bk-command-menu-option-pressed-bg, var(--bk-listbox-option-pressed-bg, var(--bk-pressed)));
      --_bk-opt-selected-fg: var(--bk-command-menu-fg, var(--bk-text));
      --_bk-opt-selected-bg: var(--_bk-opt-hover);
      --_bk-opt-selected-weight: var(--bk-weight-regular);
    }
    /* The picture reaches into the padding of the row: a row with a picture is as high as the others. */
    .img {
      margin-block: calc(-1 * var(--bk-space-1));
      flex: none; block-size: var(--bk-command-menu-image-size, var(--bk-control-sm)); inline-size: auto;
      aspect-ratio: var(--bk-command-menu-image-ratio, 1); object-fit: cover;
      border-radius: var(--bk-command-menu-image-radius, var(--bk-radius-sm)); background: var(--bk-command-menu-image-bg, var(--bk-layer-sunken-bg));
    }
    [role="option"].active .icon { color: currentColor; }
    [role="option"] .text { display: flex; align-items: baseline; gap: var(--bk-space-2); overflow: hidden; }
    [role="option"] .label { flex: none; max-inline-size: 100%; white-space: nowrap; }
    [role="option"] .description { flex: 1; min-width: 0; white-space: nowrap; font-size: var(--bk-type-small); }
    mark { background: none; color: var(--bk-command-menu-match-color, var(--bk-accent-text)); font-weight: var(--bk-weight-semibold); }
    .end { flex: none; display: flex; align-items: center; gap: var(--bk-space-2); color: var(--bk-text-muted); }
    .end bk-icon { --bk-icon-size: var(--bk-icon-sm); visibility: hidden; }
    [role="option"].active .end bk-icon { visibility: inherit; }

    .empty {
      display: flex; flex-direction: column; align-items: center; gap: var(--bk-space-2);
      padding: var(--bk-space-8) var(--bk-space-4); text-align: center; color: var(--bk-text-muted); font-size: var(--bk-type-body);
    }
    .footer {
      display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2) var(--bk-space-4); flex: none;
      padding: var(--bk-space-2) var(--bk-space-4); border-top: var(--bk-command-menu-footer-border, 0);
      background: var(--bk-command-menu-footer-bg, var(--bk-layer-sunken-bg)); color: var(--bk-text-muted); font-size: var(--bk-text-xs);
    }
    .footer span { display: inline-flex; align-items: center; gap: var(--bk-space-1); }
    @media (forced-colors: active) { mark { color: Highlight; } .footer { border-top: var(--bk-border-width) solid CanvasText; } }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.loadRecent();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), clearTimeout(this.timer), this.controller?.abort();
	}
	focus(e) {
		let t = this.input;
		t ? (t.focus(e), t.select()) : this.updateComplete.then(() => this.input && this.focus(e));
	}
	reset() {
		this.query = "", this.activeIndex = 0;
	}
	get visibleItems() {
		return [...this.flat];
	}
	t(e, t = {}) {
		return this.i18n.t(e, t);
	}
	stored = new s(this, () => this.recentKey && `command-menu:${this.recentKey}`, { onChange: () => this.loadRecent() });
	loadRecent() {
		if (!this.recentKey) {
			this.recent = [];
			return;
		}
		let e = this.stored.value;
		this.recent = Array.isArray(e) ? e.filter((e) => e && typeof e.id == "string" && typeof e.label == "string").slice(0, g) : [];
	}
	remember(e) {
		if (!this.recentKey) return;
		let { id: t, label: n, group: r, icon: i, image: a, description: c, href: l, shortcut: o, keywords: s } = e, u = [{
			id: t,
			label: n,
			group: r,
			icon: i,
			image: a,
			description: c,
			href: l,
			shortcut: o,
			keywords: s
		}, ...this.recent.filter((e) => e.id !== t)].slice(0, g);
		this.recent = u, this.stored.set(u);
	}
	willUpdate(e) {
		e.has("recentKey") && this.loadRecent(), (e.has("query") || e.has("search")) && this.scheduleSearch(), (e.has("query") || e.has("items") || e.has("results") || e.has("recent")) && this.compute(e.has("query"));
	}
	compute(e) {
		let t = this.query.trim(), n = /* @__PURE__ */ new Map(), r = [], i = /* @__PURE__ */ new Set(), a = (e, t) => {
			if (i.has(t.id)) return;
			i.add(t.id);
			let r = n.get(e);
			r || n.set(e, r = []), r.push({
				item: t,
				index: -1
			});
		};
		if (!t && this.recentKey) {
			let e = new Map(this.items.map((e) => [e.id, e]));
			for (let t of this.recent) a("\0recent", { ...e.get(t.id) ?? t });
		}
		for (let e of this.items) v(e, t, this.i18n.locale) && a(e.group ?? "", e);
		if (t) for (let e of this.results) a(e.group ?? "", e);
		let c = [...n.keys()].sort((e, t) => b(e) - b(t));
		this.groups = c.map((e) => {
			let t = n.get(e);
			for (let e of t) e.index = r.length, r.push(e.item);
			return {
				label: e === "\0recent" ? this.t("commandRecent") : e,
				rows: t
			};
		}), this.flat = r, (e || this.activeIndex >= r.length) && (this.activeIndex = 0);
	}
	scheduleSearch() {
		clearTimeout(this.timer), this.controller?.abort();
		let e = this.query.trim();
		!this.search || !e ? (this.results = [], this.loading = !1) : (this.loading = !0, this.timer = setTimeout(() => this.runSearch(e), Math.max(0, this.debounce)));
	}
	async runSearch(e) {
		let t = this.controller = new AbortController();
		try {
			let n = await this.search(e, t.signal);
			if (t.signal.aborted) return;
			this.results = Array.isArray(n) ? n : [];
		} catch {
			if (t.signal.aborted) return;
			this.results = [];
		}
		this.loading = !1;
	}
	get input() {
		return this.renderRoot?.querySelector("input") ?? null;
	}
	updated(e) {
		(e.has("activeIndex") || e.has("query") || e.has("results")) && p(this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`), this);
	}
	run(e) {
		let t = this.flat[e];
		t && a(this, "select", { item: t }, !0) && (this.remember(t), t.href && location.assign(t.href));
	}
	move(e) {
		let t = this.flat.length;
		t && (this.activeIndex = (e + t) % t);
	}
	onKeydown(e) {
		if (e.isComposing) return;
		let t = this.flat.length;
		switch (e.key) {
			case "ArrowDown":
				this.move(this.activeIndex + 1);
				break;
			case "ArrowUp":
				this.move(this.activeIndex - 1);
				break;
			case "PageDown":
				this.activeIndex = Math.min(t - 1, this.activeIndex + 8);
				break;
			case "PageUp":
				this.activeIndex = Math.max(0, this.activeIndex - 8);
				break;
			case "Home":
			case "End":
				if (e.shiftKey || !t) return;
				this.activeIndex = e.key === "Home" ? 0 : t - 1;
				break;
			case "Enter":
				this.run(this.activeIndex);
				break;
			default: return;
		}
		e.preventDefault();
	}
	onInput(e) {
		this.query = e.target.value;
	}
	highlight(t) {
		let n = this.query.trim().split(/\s+/).filter(Boolean);
		if (!n.length) return t;
		let r = n.flatMap((e) => m(t, e, this.i18n.locale) ?? []);
		if (!r.length) return t;
		r.sort((e, t) => e[0] - t[0]);
		let i = [];
		for (let e of r) {
			let t = i[i.length - 1];
			t && e[0] <= t[1] ? t[1] = Math.max(t[1], e[1]) : i.push([...e]);
		}
		let a = [], c = 0;
		for (let [n, r] of i) a.push(t.slice(c, n), e`<mark>${t.slice(n, r)}</mark>`), c = r;
		return a.push(t.slice(c)), a;
	}
	renderOption(n) {
		let { item: r, index: i } = n, a = i === this.activeIndex;
		return e`<div role="option" part="option" id="${this.key}-opt-${i}" class=${a ? "active" : ""}
        aria-selected=${a ? "true" : "false"}
        @click=${() => this.run(i)} @mousemove=${() => this.activeIndex !== i && (this.activeIndex = i)}>
      ${r.image ? e`<img class="img" part="image" src=${r.image} alt="" loading="lazy" decoding="async">` : r.icon ? e`<bk-icon class="icon" name=${r.icon}></bk-icon>` : t}
      <span class="text"><span class="label">${this.highlight(r.label)}</span>${r.description ? e`<span class="description" part="description">${r.description}</span>` : t}</span>
      <span class="end">
        ${r.shortcut ? e`<bk-kbd size="sm" keys=${r.shortcut}></bk-kbd>` : t}
        <bk-icon name=${r.href ? "arrow-forward" : "chevron-right"}></bk-icon>
      </span>
    </div>`;
	}
	render() {
		let n = `${this.key}-list`, r = this.flat.length, i = this.query.trim(), a = !r, c = this.emptyText || (i ? this.t("commandNoResultsFor", { query: i }) : this.t("commandNoResults")), l = this.placeholder || this.t("commandPlaceholder");
		return e`<div class="search" part="search">
        <bk-icon name="search"></bk-icon>
        <input part="input" type="text" role="combobox" autocomplete="off" spellcheck="false" enterkeyhint="go"
          aria-expanded=${r ? "true" : "false"} aria-controls=${n} aria-autocomplete="list"
          aria-activedescendant=${r ? `${this.key}-opt-${this.activeIndex}` : t}
          aria-label=${l} placeholder=${l}
          .value=${this.query} @input=${this.onInput} @keydown=${this.onKeydown}>
        ${this.loading ? e`<bk-spinner size="sm" label=${this.t("loading")}></bk-spinner>` : t}
      </div>
      <div class="list" part="listbox" role="listbox" id=${n} aria-label=${this.t("commandResults")} aria-busy=${this.loading ? "true" : t} ?hidden=${a}
          @mousedown=${(e) => e.preventDefault()}>
        ${this.groups.map((t, n) => t.label ? e`<div role="group" aria-labelledby="${this.key}-g-${n}">
              <div class="group-label" part="group" id="${this.key}-g-${n}" role="presentation">${t.label}</div>
              ${t.rows.map((e) => this.renderOption(e))}
            </div>` : e`<div role="group">${t.rows.map((e) => this.renderOption(e))}</div>`)}
      </div>
      <div class="empty" part="empty" ?hidden=${!a || this.loading && !r}>
        <slot name="empty">${c}</slot>
      </div>
      <div class="empty" part="empty" ?hidden=${!(a && this.loading)}>${this.t("loading")}</div>
      <div class="sr-only" role="status">${i && !this.loading ? r ? this.t("commandResultCount", { count: r }) : c : ""}</div>
      <div class="footer" part="footer" aria-hidden="true">
        <slot name="footer">
          <span><bk-kbd size="sm">↑</bk-kbd><bk-kbd size="sm">↓</bk-kbd>${this.t("commandNavigate")}</span>
          <span><bk-kbd size="sm">↵</bk-kbd>${this.t("commandSelect")}</span>
          <slot name="hints"></slot>
        </slot>
      </div>`;
	}
};
function b(e) {
	return e === "\0recent" ? 0 : e === "" ? 1 : 2;
}
i("bk-command-menu", y);
export { y as BkCommandMenu, v as matchesQuery };
