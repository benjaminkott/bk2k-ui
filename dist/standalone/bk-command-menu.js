import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import "./chunks/hue-BPCeYutM.js";
import "./bk-status-dot.js";
import "./bk-avatar.js";
import "./bk-skeleton.js";
import { K as e, Y as t, _ as n, c as r, ct as i, et as a, it as o, t as s, tt as c, z as l } from "./chunks/base-DaKMC_vQ.js";
import { _ } from "./chunks/state-C5jUTwtS.js";
import { A as d, O as f } from "./chunks/parts-BT-EPJbj.js";
import { r as p } from "./chunks/options-DTquWO5D.js";
import "./chunks/common-B4VP6NqQ.js";
import { n as m, r as h } from "./chunks/match-DCJuSjhR.js";
import "./chunks/icons-shared-BTLH2kHh.js";
// dist/i18n/parts/en/components/bk-command-menu.js
r("en", "components/bk-command-menu", {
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
});
// dist/components/bk-command-menu.js
var g = 5, u = 0;
function v(e, t, n) {
	return h(`${e.label} ${(e.keywords ?? []).join(" ")}`, t, n);
}
var y = class extends t {
	static shadowRootOptions = {
		...a.shadowRootOptions,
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
	key = `bk-cm-${++u}`;
	i18n = new s(this);
	groups = [];
	flat = [];
	timer;
	controller;
	constructor() {
		super(), this.items = [], this.query = "", this.debounce = 150, this.placeholder = "", this.emptyText = "", this.activeIndex = 0, this.loading = !1, this.results = [], this.recent = [];
	}
	static styles = [
		n,
		l,
		p,
		i`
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
      --_bk-opt-selected-bg: transparent;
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
	stored = new d(this, () => this.recentKey && `command-menu:${this.recentKey}`, { onChange: () => this.loadRecent() });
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
		let { id: t, label: n, group: r, icon: i, image: a, description: o, href: s, shortcut: c, keywords: l } = e, _ = [{
			id: t,
			label: n,
			group: r,
			icon: i,
			image: a,
			description: o,
			href: s,
			shortcut: c,
			keywords: l
		}, ...this.recent.filter((e) => e.id !== t)].slice(0, g);
		this.recent = _, this.stored.set(_);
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
		let o = [...n.keys()].sort((e, t) => b(e) - b(t));
		this.groups = o.map((e) => {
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
		(e.has("activeIndex") || e.has("query") || e.has("results")) && f(this, () => this.renderRoot.querySelector(`#${this.key}-opt-${this.activeIndex}`));
	}
	run(e) {
		let t = this.flat[e];
		t && _(this, "select", { item: t }, !0) && (this.remember(t), t.href && location.assign(t.href));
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
	highlight(e) {
		let t = this.query.trim().split(/\s+/).filter(Boolean);
		if (!t.length) return e;
		let n = t.flatMap((t) => m(e, t, this.i18n.locale) ?? []);
		if (!n.length) return e;
		n.sort((e, t) => e[0] - t[0]);
		let r = [];
		for (let e of n) {
			let t = r[r.length - 1];
			t && e[0] <= t[1] ? t[1] = Math.max(t[1], e[1]) : r.push([...e]);
		}
		let i = [], a = 0;
		for (let [t, n] of r) i.push(e.slice(a, t), o`<mark>${e.slice(t, n)}</mark>`), a = n;
		return i.push(e.slice(a)), i;
	}
	renderOption(e) {
		let { item: t, index: n } = e, r = n === this.activeIndex;
		return o`<div role="option" part="option" id="${this.key}-opt-${n}" class=${r ? "active" : ""}
        aria-selected=${r ? "true" : "false"}
        @click=${() => this.run(n)} @mousemove=${() => this.activeIndex !== n && (this.activeIndex = n)}>
      ${t.image ? o`<img class="img" part="image" src=${t.image} alt="" loading="lazy" decoding="async">` : t.icon ? o`<bk-icon class="icon" name=${t.icon}></bk-icon>` : c}
      <span class="text"><span class="label">${this.highlight(t.label)}</span>${t.description ? o`<span class="description" part="description">${t.description}</span>` : c}</span>
      <span class="end">
        ${t.shortcut ? o`<bk-kbd size="sm" keys=${t.shortcut}></bk-kbd>` : c}
        <bk-icon name=${t.href ? "arrow-forward" : "chevron-right"}></bk-icon>
      </span>
    </div>`;
	}
	render() {
		let e = `${this.key}-list`, t = this.flat.length, n = this.query.trim(), r = !t, i = this.emptyText || (n ? this.t("commandNoResultsFor", { query: n }) : this.t("commandNoResults")), a = this.placeholder || this.t("commandPlaceholder");
		return o`<div class="search" part="search">
        <bk-icon name="search"></bk-icon>
        <input part="input" type="text" role="combobox" autocomplete="off" spellcheck="false" enterkeyhint="go"
          aria-expanded=${t ? "true" : "false"} aria-controls=${e} aria-autocomplete="list"
          aria-activedescendant=${t ? `${this.key}-opt-${this.activeIndex}` : c}
          aria-label=${a} placeholder=${a}
          .value=${this.query} @input=${this.onInput} @keydown=${this.onKeydown}>
        ${this.loading ? o`<bk-spinner size="sm" label=${this.t("loading")}></bk-spinner>` : c}
      </div>
      <div class="list" part="listbox" role="listbox" id=${e} aria-label=${this.t("commandResults")} aria-busy=${this.loading ? "true" : c} ?hidden=${r}
          @mousedown=${(e) => e.preventDefault()}>
        ${this.groups.map((e, t) => e.label ? o`<div role="group" aria-labelledby="${this.key}-g-${t}">
              <div class="group-label" part="group" id="${this.key}-g-${t}" role="presentation">${e.label}</div>
              ${e.rows.map((e) => this.renderOption(e))}
            </div>` : o`<div role="group">${e.rows.map((e) => this.renderOption(e))}</div>`)}
      </div>
      <div class="empty" part="empty" ?hidden=${!r || this.loading && !t}>
        <slot name="empty">${i}</slot>
      </div>
      <div class="empty" part="empty" ?hidden=${!(r && this.loading)}>${this.t("loading")}</div>
      <div class="sr-only" role="status">${n && !this.loading ? t ? this.t("commandResultCount", { count: t }) : i : ""}</div>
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
e("bk-command-menu", y);
export { y as BkCommandMenu, v as matchesQuery };
