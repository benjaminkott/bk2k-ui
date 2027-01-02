import "./look-DOEVNJBy.js";
import "./rolldown-runtime-BMBA7GOT.js";
import "./repeat-DW1Vh5Je.js";
import "./markdown-B3jHqi0p.js";
import "./drag-DfZO4OpH.js";
import "./typeahead-CTUSPo-a.js";
import "./virtual-A2noZjyY.js";
import "./toggle-control-BWKv_A8G.js";
import "./../bk-tree-item.js";
import "./../bk-skeleton.js";
import "./../bk-tree.js";
import "./counter-D17k_dWn.js";
import "./dictation-D70LTfXe.js";
import "./grid-step-BLtfN_eZ.js";
import "./results-keys-BBXDbyPc.js";
import "./choice-item-B7kqjInM.js";
import "./scroll-edges-CynFWf01.js";
import "./handle-menu-gM8htzy4.js";
import "./first-focus-BWNeTXOY.js";
import { $ as e, B as t, Q as n, X as y, _, at as b, c, lt as k, nt as w, q as C, t as A } from "./base-BHYrK8c5.js";
import { _ as v, r } from "./state-C5jUTwtS.js";
import { t as D } from "./clipboard-CZ3R4Kgl.js";
import { o } from "./format-Hr3ZRHoc.js";
import { _ as x, a, c as S, d, f, g, h, i, l, m, n as T, o as E, p, r as O, s, u } from "./bk-json-DrrSHG-8.js";
import { u as j } from "./parts-wdcVs4U-.js";
import "../bk-breadcrumbs.js";
import "./common-DByvcmBg.js";
import "../bk-code.js";
import "./bk-input-text-ovOfUPsF.js";
import "../bk-segmented.js";
import "../bk-segmented-item.js";
import "../bk-split.js";
import "./icons-shared-D12Y9uf9.js";
// dist/internal/late/bk-json-browser.js
var M = {
	"bk-table": () => import("../bk-table.js"),
	"bk-prose": () => import("../bk-prose.js")
};
// dist/i18n/parts/en/components/bk-json-browser.js
c("en", "components/bk-json-browser", {
	content: "Content",
	copied: "Copied",
	copy: "Copy",
	jsonCharacters: {
		by: "n",
		one: "{count} character",
		other: "{count} characters"
	},
	jsonCollapseAll: "Collapse all",
	jsonCopyAll: "Copy all",
	jsonCopyPath: "Copy path",
	jsonCopyValue: "Copy value",
	jsonEntries: {
		by: "n",
		one: "{count} entry",
		other: "{count} entries"
	},
	jsonExpandAll: "Expand all",
	jsonInvalid: "Not valid JSON",
	jsonItems: {
		by: "n",
		one: "{count} item",
		other: "{count} items"
	},
	jsonMatchOf: "{index} of {count}",
	jsonMatches: {
		by: "n",
		"=0": "No matches",
		one: "{count} match",
		other: "{count} matches"
	},
	jsonNextMatch: "Next match",
	jsonOnlyMatches: "Show only matches",
	jsonPreviousMatch: "Previous match",
	jsonSearch: "Search keys and values",
	jsonSelected: "Selected value",
	jsonShowMore: "Show {count} more",
	jsonValueView: "View of the value",
	jsonView: "View",
	jsonViewFormatted: "Formatted",
	jsonViewRaw: "Raw",
	jsonViewTable: "Table",
	jsonViewText: "Text",
	jsonViewTree: "Tree",
	more: "More",
	table: "Table"
});
// dist/components/bk-json-browser.js
var N = 1e5, P = 60, F = class extends y {
	static properties = {
		value: { attribute: !1 },
		path: {},
		depth: { type: Number },
		label: {},
		source: { state: !0 },
		raw: { state: !0 },
		plain: { state: !0 },
		pane: { state: !0 },
		rowLimit: { state: !0 }
	};
	i18n = new A(this);
	clip = new D(this, void 0, (e, t) => v(this, "copyfailed", {
		error: e,
		text: t
	}, !0));
	copiedPart = "all";
	observer = e(() => this.readText());
	view;
	invalid = "";
	table = new j(M, "bk-table");
	prose = new j(M, "bk-prose");
	late;
	shown;
	constructor() {
		super(), this.depth = 2, this.source = "", this.raw = !1, this.plain = !1, this.pane = "list", this.rowLimit = 100;
	}
	connectedCallback() {
		super.connectedCallback(), this.observer.observe(this, {
			childList: !0,
			characterData: !0,
			subtree: !0
		}), this.readText();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.observer.disconnect();
	}
	async settling() {
		await this.late;
	}
	readText() {
		this.source = (n(this)?.textContent ?? "").trim();
	}
	static styles = [
		_,
		t,
		k`
    :host { display: block; min-width: 0; block-size: var(--bk-json-browser-height, var(--bk-popup-height-lg)); }
    .base {
      --_bk-json-browser-line: var(--bk-border-width) solid var(--bk-json-browser-border, var(--bk-line));
      --_bk-json-browser-pad: var(--bk-json-browser-padding, var(--bk-space-3));
      display: flex; flex-direction: column; block-size: 100%; overflow: clip;
      background: var(--bk-json-browser-bg, var(--bk-layer-raised-bg)); border: var(--_bk-json-browser-line);
      border-radius: var(--bk-json-browser-radius, var(--bk-radius-md)); font-family: var(--bk-font); color: var(--bk-text);
    }
    .toolbar {
      flex: none; display: flex; flex-wrap: wrap; align-items: center; gap: var(--bk-space-2);
      padding: var(--bk-space-2) var(--_bk-json-browser-pad); border-block-end: var(--_bk-json-browser-line);
    }
    .search { flex: 1 1 var(--bk-width-lg); display: flex; align-items: center; gap: var(--bk-space-1); min-inline-size: 0; }
    .search bk-input-text { flex: 1 1 0; min-inline-size: 0; max-inline-size: var(--bk-width-xl); --bk-field-width: 100%; }
    .matches { flex: none; padding-inline: var(--bk-space-1); font-size: var(--bk-text-xs); color: var(--bk-text-muted); font-variant-numeric: tabular-nums; white-space: nowrap; }
    .tools { display: flex; align-items: center; gap: var(--bk-space-1); }
    bk-split, .raw { flex: 1 1 auto; min-block-size: 0; }
    bk-split { --bk-split-stack-gap: 0px; }
    .raw, .content { overflow: auto; }
    .raw, .tree { padding: var(--_bk-json-browser-pad); }
    .tree { overflow: auto; padding-inline: var(--bk-space-1); }
    .detail { display: flex; flex-direction: column; overflow: hidden; }
    :is(.raw, .content, .detail):focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .head { flex: none; display: flex; align-items: center; gap: var(--bk-space-1); padding: var(--bk-space-2) var(--_bk-json-browser-pad) 0; }
    /* A long trail wraps: each level keeps its full name. */
    .head bk-breadcrumbs { flex: 1; min-inline-size: 0; }
    .about {
      flex: none; display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: var(--bk-space-1) var(--bk-space-2);
      min-block-size: var(--bk-control-sm); padding: 0 var(--_bk-json-browser-pad) var(--bk-space-2); border-block-end: var(--_bk-json-browser-line);
      font-size: var(--bk-text-xs); color: var(--bk-text-muted);
    }
    .content { flex: 1 1 auto; min-block-size: 0; padding: var(--_bk-json-browser-pad); }
    .text { font-family: var(--bk-font-mono); font-size: var(--bk-text-sm); line-height: var(--bk-line-height-body); white-space: pre-wrap; overflow-wrap: anywhere; }
    .text a { color: var(--bk-accent-text); }
    .text a:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .open {
      min-inline-size: var(--bk-target-min); min-block-size: var(--bk-target-min); margin: 0; padding: 0; border: 0; background: none; font: inherit;
      color: var(--bk-accent-text); text-align: end; text-decoration: underline; text-underline-offset: 0.2em; cursor: pointer;
    }
    .open:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset-inset); }
    .more { margin-block-start: var(--bk-space-2); }
    bk-table:not(:defined), bk-prose:not(:defined) { display: none; }
    pre { margin: 0; padding: var(--bk-space-3); overflow: auto; white-space: pre-wrap; overflow-wrap: anywhere; font: var(--bk-text-sm) / var(--bk-line-height-body) var(--bk-font-mono); }
    @media (forced-colors: active) { .base { border-color: CanvasText; } }
  `
	];
	willUpdate(e) {
		let t = e.has("value") || e.has("source");
		if (t) {
			let e = m(this.value, this.source);
			this.view = typeof e == "string" ? void 0 : new T(e), this.view?.openLevels(this.depth), this.invalid = typeof e == "string" ? e : "";
		} else e.has("depth") && this.view?.openLevels(this.depth);
		let n = this.view;
		if (n) {
			if (t || e.has("path")) {
				let e = d(n.root, this.path ?? "") ?? n.root;
				e !== n.selected && (n.selected = e, n.reveal(e), this.rowLimit = 100, !this.chosen && e !== n.root && (this.pane = "detail"), this.reveal = e);
			}
			this.chosen = !1, this.prepare(n.selected ?? n.root);
		}
	}
	chosen = !1;
	reveal;
	updated() {
		let e = this.tree;
		e?.requestUpdate(), this.reveal && e && e.show(this.reveal), this.reveal = void 0;
	}
	get tree() {
		return this.renderRoot?.querySelector(".tree > bk-json") ?? null;
	}
	prepare(e) {
		if (this.shown?.node !== e) {
			let t = E(e), n = s(e);
			this.shown = {
				node: e,
				columns: n,
				html: t?.html,
				form: t?.json ? "json" : n ? "table" : t ? "markdown" : void 0
			};
		}
		let { form: t } = this.shown;
		if (this.plain) return;
		let n = t === "markdown" ? this.prose : t === "table" ? this.table : void 0;
		n && (this.late = n.start());
	}
	choose(e) {
		let t = f(e);
		return v(this, "select", {
			path: t,
			value: x(e)
		}, !0) ? (this.view && this.view.selected !== e && (this.view.selected = e, this.rowLimit = 100), this.chosen = !0, this.path = t, this.requestUpdate(), !0) : !1;
	}
	onTreeSelect = (e) => {
		e.stopPropagation(), e.preventDefault();
		let t = this.view && d(this.view.root, e.detail.path);
		t && this.choose(t) && !t.children.length && (this.pane = "detail");
	};
	go(e) {
		this.choose(e) && (this.view?.reveal(e), this.reveal = e);
	}
	onSearch = (e) => {
		this.view?.search(e.target.value), this.requestUpdate();
	};
	onSearchKey = (e) => {
		e.key !== "Enter" || e.isComposing || (e.preventDefault(), this.step(e.shiftKey ? -1 : 1));
	};
	step(e) {
		let t = this.view?.step(e);
		t && this.go(t), this.requestUpdate();
	}
	async copyPart(e, t) {
		this.copiedPart = e, await this.clip.copy(t) && r(this.i18n.t("copied"), { source: this });
	}
	copyButton(e, t, n, y) {
		let _ = this.clip.copied && this.copiedPart === e;
		return b`<bk-button size="sm" variant="ghost" icon=${_ ? "check" : t} label=${_ ? this.i18n.t("copied") : n} @click=${() => this.copyPart(e, y())}></bk-button>`;
	}
	renderToolbar(e) {
		let t = (e, t) => this.i18n.t(e, t), n = (e) => o(e, { locale: this.i18n.locale }), y = e.matches.length, _ = e.query ? e.current >= 0 ? t("jsonMatchOf", {
			index: n(e.current + 1),
			count: n(y)
		}) : t("jsonMatches", {
			n: y,
			count: n(y)
		}) : "", c = (e, t, n, y) => b`<bk-button size="sm" variant="ghost" icon=${e} label=${t} ?disabled=${n} @click=${y}></bk-button>`, k = (t) => () => {
			e.openLevels(t ? void 0 : 1), this.requestUpdate();
		};
		return b`<div class="toolbar" part="toolbar">
      <div class="search">
        <bk-input-text type="search" size="sm" aria-label=${t("jsonSearch")} placeholder=${t("jsonSearch")} autocomplete="off" ?disabled=${this.raw}
          @input=${this.onSearch} @keydown=${this.onSearchKey}></bk-input-text>
        <span class="matches" role="status" ?hidden=${!_}>${_}</span>
        ${c("chevron-up", t("jsonPreviousMatch"), this.raw || !y, () => this.step(-1))}
        ${c("chevron-down", t("jsonNextMatch"), this.raw || !y, () => this.step(1))}
        <bk-button size="sm" variant="ghost" icon="filter" label=${t("jsonOnlyMatches")} .pressed=${e.onlyMatches} ?disabled=${this.raw}
          @click=${() => {
			e.onlyMatches = !e.onlyMatches, this.requestUpdate();
		}}></bk-button>
      </div>
      <div class="tools">
        ${c("unfold-more", t("jsonExpandAll"), this.raw, k(!0))}
        ${c("unfold-less", t("jsonCollapseAll"), this.raw, k(!1))}
        ${this.copyButton("all", "copy", t("jsonCopyAll"), () => h(e.root))}
        <bk-segmented size="sm" aria-label=${t("jsonView")} .value=${this.raw ? "raw" : "tree"} @change=${(e) => {
			e.stopPropagation(), this.raw = e.target.value === "raw";
		}}>
          <bk-segmented-item value="tree">${t("jsonViewTree")}</bk-segmented-item>
          <bk-segmented-item value="raw">${t("jsonViewRaw")}</bk-segmented-item>
        </bk-segmented>
      </div>
    </div>`;
	}
	about(e) {
		let t = l(e);
		if (!t && e.type !== "string") return e.type;
		let n = t ? e.children.length : e.text.length;
		return this.i18n.t(t ? e.type === "object" ? "jsonEntries" : "jsonItems" : "jsonCharacters", {
			n,
			count: o(n, { locale: this.i18n.locale })
		});
	}
	renderDetail(e) {
		let t = e.selected ?? e.root, n = this.shown?.form, y = this.i18n.t(t.type === "string" ? "jsonViewText" : "jsonViewRaw"), _ = this.i18n.t(n === "table" ? "jsonViewTable" : n === "json" ? "jsonViewTree" : "jsonViewFormatted"), c = u(t);
		return b`<div class="detail" part="detail">
      <div class="head">
        <bk-breadcrumbs>${c.map((e, t) => {
			let n = e.parent ? String(e.key) : this.label || "JSON";
			return t === c.length - 1 ? b`<span>${n}</span>` : b`<button type="button" @click=${() => this.go(e)}>${n}</button>`;
		})}</bk-breadcrumbs>
        ${this.copyButton("value", "copy", this.i18n.t("jsonCopyValue"), () => S(t))}
        ${this.copyButton("path", "account-tree", this.i18n.t("jsonCopyPath"), () => f(t))}
      </div>
      <div class="about">
        <span>${this.about(t)}</span>
        ${n ? b`<bk-segmented size="sm" aria-label=${this.i18n.t("jsonValueView")} .value=${this.plain ? "plain" : "form"}
              @change=${(e) => {
			e.stopPropagation(), this.plain = e.target.value === "plain";
		}}>
              <bk-segmented-item value="form">${_}</bk-segmented-item>
              <bk-segmented-item value="plain">${y}</bk-segmented-item>
            </bk-segmented>` : w}
      </div>
      <div class="content" tabindex="0" role="region" aria-label=${this.i18n.t("jsonSelected")}>${this.renderValue(t, this.plain ? void 0 : n)}</div>
    </div>`;
	}
	renderValue(e, t) {
		if (t === "json") return b`<bk-json variant="plain" .textContent=${e.text} @select=${(e) => e.stopPropagation()}></bk-json>`;
		if (t === "markdown") return b`<bk-prose .html=${this.shown?.html ?? ""}></bk-prose>`;
		if (t === "table") return this.renderTable(e, this.shown?.columns ?? []);
		if (l(e)) return this.renderCode(e);
		let n = e.type === "string" && a(e.text);
		return b`<div class="text">${n ? b`<a href=${e.text} target="_blank" rel="noopener noreferrer nofollow">${e.text}</a>` : e.text}</div>`;
	}
	renderCode(e) {
		let t = h(e);
		return t.length > N ? b`<bk-code variant="plain" wrap verbatim .textContent=${t}></bk-code>` : b`<bk-code variant="plain" wrap .html=${g(e)}></bk-code>`;
	}
	renderTable(e, t) {
		let n = e.children.slice(0, this.rowLimit), y = e.children.length - n.length, _ = new Set(t.filter((t) => i(e, t)));
		return b`<bk-table><table>
        <thead><tr><th scope="col" data-type="number">#</th>${t.map((e) => b`<th scope="col" data-type=${_.has(e) ? "number" : w}>${e}</th>`)}</tr></thead>
        <tbody>${n.map((e) => b`<tr>
          <td data-type="number"><button type="button" class="open" @click=${() => this.go(e)}>${e.key}</button></td>
          ${t.map((t) => b`<td data-overflow="nowrap" data-type=${_.has(t) ? "number" : w}>${((e) => e ? e.type === "string" && e.text.length <= P && !e.text.includes("\n") ? e.text : p(e, P) : "")(O(e, t))}</td>`)}
        </tr>`)}</tbody>
      </table></bk-table>
      ${y > 0 ? b`<bk-button class="more" size="sm" @click=${() => {
			this.rowLimit += 100;
		}}>${this.i18n.t("jsonShowMore", { count: Math.min(y, 100) })}</bk-button>` : w}`;
	}
	onSplit = (e) => {
		e.stopPropagation(), e.detail.show && (this.pane = e.detail.show);
	};
	render() {
		let e = this.view;
		return e ? b`<div class="base" part="base">
      ${this.renderToolbar(e)}
      ${this.raw ? b`<div class="raw" tabindex="0" role="group" aria-label=${this.label || "JSON"}>${this.renderCode(e.root)}</div>` : b`<bk-split sizes="42 58" stack-below="md" .show=${this.pane} @change=${this.onSplit} @resize=${(e) => e.stopPropagation()}>
            <div class="tree" data-min="lg"><bk-json variant="plain" .view=${e} .label=${this.label} @select=${this.onTreeSelect}></bk-json></div>
            ${this.renderDetail(e)}
          </bk-split>`}
    </div>` : b`<div class="base" part="base"><div class="raw" tabindex="0" role="group" aria-label=${this.label || "JSON"}>${this.invalid ? b`<bk-code variant="plain" verbatim wrap copyable language=${this.i18n.t("jsonInvalid")} .textContent=${this.invalid}></bk-code>` : w}</div></div>`;
	}
};
C("bk-json-browser", F);
export { F as t };
