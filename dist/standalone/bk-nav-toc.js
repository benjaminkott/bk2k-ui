import "./chunks/directive-CwRgozUW.js";
import "./chunks/directive-helpers-D1DWc3JQ.js";
import "./chunks/tokens-DZe6--6p.js";
import { a as e, n as t, t as n, u } from "./chunks/lit-CE6ENMV5.js";
import { t as i } from "./chunks/style-map-BYZZXTL2.js";
import { t as a } from "./chunks/repeat-DbhVnEkP.js";
import { c, l, t as o } from "./chunks/i18n-CLOFApBy.js";
import { t as s } from "./chunks/define-Dq2bu-mJ.js";
import { t as r, y as d } from "./chunks/styles-BzahBZEO.js";
// dist/i18n/parts/load/components/bk-nav-toc.js
l("en", "components/bk-nav-toc", { tableOfContents: "On this page" }), c("components/bk-nav-toc", { de: () => import("./chunks/bk-nav-toc-Bc4_z6aF.js") });
// dist/components/bk-nav-toc.js
var f = 0, p = (e) => {
	let t = /^H([1-6])$/.exec(e.tagName);
	return t ? Number(t[1]) : Number(e.getAttribute("aria-level")) || 2;
}, m = class extends n {
	static properties = {
		label: {},
		for: { attribute: "for" },
		selector: {},
		history: {},
		orientation: {
			reflect: !0,
			useDefault: !0
		},
		entries: { state: !0 },
		current: { state: !0 }
	};
	i18n = new o(this);
	key = `bk-nav-toc-${++f}`;
	spy;
	mutations;
	frame = 0;
	pending = /* @__PURE__ */ new WeakSet();
	constructor() {
		super(), this.selector = "h2, h3", this.history = "push", this.orientation = "vertical", this.entries = [], this.current = "";
	}
	static styles = [
		r,
		d,
		u`
    :host { display: block; }
    .title {
      margin: 0; padding: var(--bk-space-1) var(--bk-nav-toc-padding, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      font-size: var(--bk-nav-toc-title-size, var(--bk-nav-group-label-font-size, var(--bk-text-xs)));
      font-weight: var(--bk-weight-medium); color: var(--bk-nav-toc-title-fg, var(--bk-nav-group-label-color, var(--bk-text-muted)));
    }
    .list { display: flex; flex-direction: column; gap: var(--bk-nav-toc-gap, var(--bk-row-spacing)); margin: 0; padding: 0; list-style: none; }
    .link {
      --_bk-interactive-hover: var(--bk-nav-toc-hover-bg, var(--bk-nav-item-hover-bg, var(--bk-hover)));
      --_bk-interactive-pressed: var(--bk-nav-toc-pressed-bg, var(--bk-nav-item-pressed-bg, var(--bk-pressed)));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
      display: block; min-block-size: var(--bk-target-min); text-decoration: none; overflow-wrap: anywhere;
      padding: var(--bk-row-pad) var(--bk-nav-toc-padding, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      padding-inline-start: calc(var(--bk-nav-toc-padding, var(--bk-nav-item-padding, var(--bk-row-pad-inline))) + var(--_bk-nav-toc-depth, 0) * var(--bk-nav-toc-indent, var(--bk-space-3)));
      border-radius: var(--bk-nav-toc-radius, var(--bk-nav-item-radius, var(--bk-row-radius)));
      font-size: var(--bk-nav-toc-font-size, var(--bk-nav-item-font-size, var(--bk-text-sm)));
      color: var(--bk-nav-toc-fg, var(--bk-nav-item-fg, var(--bk-text-muted)));
    }
    @media (hover: hover) { .link:hover { color: var(--bk-nav-toc-hover-fg, var(--bk-nav-item-hover-fg, var(--bk-text))); } }
    .link[aria-current="location"] {
      background: var(--bk-nav-toc-current-bg, var(--bk-nav-item-current-bg, var(--bk-current-bg)));
      color: var(--bk-nav-toc-current-fg, var(--bk-nav-item-current-fg, var(--bk-current-fg)));
    }
    /* The row: the text of the first link starts on the line of the page, so the list gives back the padding of the link. */
    :host([orientation="horizontal"]) {
      --_bk-nav-toc-pad: var(--bk-nav-toc-padding, var(--bk-nav-item-padding, var(--bk-row-pad-inline)));
      nav { display: flex; flex-wrap: wrap; align-items: baseline; column-gap: calc(var(--_bk-nav-toc-pad) + var(--bk-space-cluster)); }
      .title { flex: none; padding-inline: 0; }
      .list { flex: 1 1 var(--bk-width-lg); min-inline-size: 0; flex-flow: row wrap; margin-inline-start: calc(-1 * var(--_bk-nav-toc-pad)); }
      .link { position: relative; padding-inline: var(--_bk-nav-toc-pad); }
      .link[aria-current="location"] { background: var(--bk-nav-toc-current-bg, transparent); }
      .link[aria-current="location"]::after {
        content: ""; position: absolute; inset: auto var(--_bk-nav-toc-pad) 0; block-size: var(--bk-indicator-width);
        background: var(--bk-nav-toc-horizontal-indicator, var(--bk-nav-horizontal-indicator, var(--bk-accent-solid)));
      }
    }
    @media (hover: hover) { :host([orientation="horizontal"]) .link[aria-current="location"]:hover { background: var(--_bk-interactive-hover); } }
    :host([orientation="horizontal"]) .link[aria-current="location"]:active { background: var(--_bk-interactive-pressed); }
    @media (forced-colors: active) { .link[aria-current="location"] { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); } }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.spy?.disconnect(), this.mutations?.disconnect(), cancelAnimationFrame(this.frame), this.spy = this.mutations = void 0;
	}
	get container() {
		return this.for ? this.getRootNode().getElementById?.(this.for) ?? null : this.closest("main") ?? document.querySelector("main") ?? document.body;
	}
	updated(e) {
		super.updated(e), (e.has("for") || e.has("selector") || !this.mutations) && this.watch();
	}
	watch() {
		this.mutations?.disconnect(), this.mutations ??= new MutationObserver(() => this.rebuild());
		let e = this.container;
		e && this.observe(e), this.build();
	}
	rebuild() {
		cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(() => this.build());
	}
	awaitProse(e) {
		this.pending.has(e) || (this.pending.add(e), customElements.whenDefined("bk-prose").then(() => e.updateComplete).then(() => {
			this.pending.delete(e), this.isConnected && this.rebuild();
		}));
	}
	observe(e) {
		this.mutations?.observe(e, {
			childList: !0,
			subtree: !0,
			characterData: !0,
			attributes: !0,
			attributeFilter: ["id"]
		});
	}
	headings(e, t) {
		let n = [];
		for (let u of e.querySelectorAll(`${t}, bk-prose`)) u.parentElement?.closest("bk-prose") && e.contains(u.parentElement.closest("bk-prose")) || (u.localName === "bk-prose" ? u.shadowRoot ? (this.observe(u.shadowRoot), n.push(...this.headings(u.shadowRoot, t))) : this.awaitProse(u) : n.push(u));
		return n;
	}
	build() {
		let e = this.container, t = this.selector || "h2, h3", n = e?.localName === "bk-prose" ? e.shadowRoot : e;
		e && !n && this.awaitProse(e), n && n !== e && this.observe(n);
		let u = n ? this.headings(n, t).filter((e) => e.id) : [], i = Math.min(...u.map(p), 6), a = u.map((e) => ({
			id: e.id,
			heading: e,
			depth: p(e) - i,
			text: (e.textContent ?? "").replace(/\s+/g, " ").trim()
		}));
		a.length === this.entries.length && a.every((e, t) => e.heading === this.entries[t].heading && e.text === this.entries[t].text && e.depth === this.entries[t].depth) || (this.entries = a, this.observeHeadings(a));
	}
	observeHeadings(e) {
		if (this.spy?.disconnect(), typeof IntersectionObserver < "u") {
			this.spy = new IntersectionObserver(() => this.pick(), {
				rootMargin: "0px 0px -66% 0px",
				threshold: [0, 1]
			});
			for (let t of e) this.spy.observe(t.heading);
			this.pick();
		}
	}
	pick() {
		let e = this.entries.map((e) => e.heading), t = window.innerHeight * .34, n = e[0];
		for (let u of e) if (u.getBoundingClientRect().top <= t) n = u;
		else break;
		let u = n?.id ?? "";
		u !== this.current && (this.current = u);
	}
	onClick(e, t) {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
		e.preventDefault();
		let n = matchMedia("(prefers-reduced-motion: reduce)").matches;
		t.heading.scrollIntoView({
			behavior: n ? "auto" : "smooth",
			block: "start"
		}), this.history === "push" ? history.pushState(null, "", `#${encodeURIComponent(t.id)}`) : this.history === "replace" && history.replaceState(null, "", `#${encodeURIComponent(t.id)}`), t.heading.hasAttribute("tabindex") || (t.heading.tabIndex = -1), t.heading.focus({ preventScroll: !0 }), this.current = t.id;
	}
	render() {
		let n = this.label || this.i18n.t("tableOfContents"), u = `${this.key}-title`;
		return this.entries.length ? e`<nav part="nav" aria-labelledby=${u}>
      <p class="title" id=${u} part="title">${n}</p>
      <ol class="list" part="list">${a(this.entries, (e) => e.id, (n) => e`<li>
        <a class="link interactive" part="link" href=${`#${n.id}`} style=${i({ "--_bk-nav-toc-depth": String(n.depth) })}
          aria-current=${n.id === this.current ? "location" : t} @click=${(e) => this.onClick(e, n)}>${n.text}</a>
      </li>`)}</ol>
    </nav>` : t;
	}
};
s("bk-nav-toc", m);
export { m as BkNavToc };
