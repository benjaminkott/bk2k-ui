import { a as e, l as t, n, t as r } from "./chunks/lit-CWIsG8Ds.js";
import { t as i } from "./chunks/style-map-DYRK0EXY.js";
import { t as a } from "./chunks/repeat-BctwW-UL.js";
import { t as o } from "./chunks/i18n-CEhOMRwM.js";
import { t as s } from "./chunks/define-CPJ_o_GO.js";
import { t as c, v as l } from "./chunks/styles-Bz8F79EW.js";
// dist/components/bk-nav-toc.js
var u = 0, d = (e) => {
	let t = /^H([1-6])$/.exec(e.tagName);
	return t ? Number(t[1]) : Number(e.getAttribute("aria-level")) || 2;
}, f = class extends r {
	static properties = {
		label: {},
		for: { attribute: "for" },
		selector: {},
		entries: { state: !0 },
		current: { state: !0 }
	};
	i18n = new o(this);
	key = `bk-nav-toc-${++u}`;
	visible = /* @__PURE__ */ new Set();
	spy;
	mutations;
	frame = 0;
	constructor() {
		super(), this.selector = "h2, h3", this.entries = [], this.current = "";
	}
	static styles = [
		c,
		l,
		t`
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
    @media (forced-colors: active) { .link[aria-current="location"] { outline: var(--bk-border-width) solid Highlight; outline-offset: calc(-1 * var(--bk-border-width)); } }
  `
	];
	connectedCallback() {
		super.connectedCallback(), this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.spy?.disconnect(), this.mutations?.disconnect(), cancelAnimationFrame(this.frame), this.spy = this.mutations = void 0, this.visible.clear();
	}
	get container() {
		return this.for ? this.getRootNode().getElementById?.(this.for) ?? null : this.closest("main") ?? document.querySelector("main") ?? document.body;
	}
	updated(e) {
		super.updated(e), (e.has("for") || e.has("selector") || !this.mutations) && this.watch();
	}
	watch() {
		this.mutations?.disconnect(), this.mutations ??= new MutationObserver(() => {
			cancelAnimationFrame(this.frame), this.frame = requestAnimationFrame(() => this.build());
		});
		let e = this.container;
		e && this.observe(e), this.build();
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
		for (let r of e.querySelectorAll(`${t}, bk-prose`)) r.parentElement?.closest("bk-prose") && e.contains(r.parentElement.closest("bk-prose")) || (r.localName === "bk-prose" ? r.shadowRoot && (this.observe(r.shadowRoot), n.push(...this.headings(r.shadowRoot, t))) : n.push(r));
		return n;
	}
	build() {
		let e = this.container, t = this.selector || "h2, h3", n = e?.localName === "bk-prose" ? e.shadowRoot : e;
		n && n !== e && this.observe(n);
		let r = n ? this.headings(n, t).filter((e) => e.id) : [], i = Math.min(...r.map(d), 6), a = r.map((e) => ({
			id: e.id,
			heading: e,
			depth: d(e) - i,
			text: (e.textContent ?? "").replace(/\s+/g, " ").trim()
		}));
		a.length === this.entries.length && a.every((e, t) => e.heading === this.entries[t].heading && e.text === this.entries[t].text && e.depth === this.entries[t].depth) || (this.entries = a, this.observeHeadings(a));
	}
	observeHeadings(e) {
		if (this.spy?.disconnect(), this.visible.clear(), typeof IntersectionObserver < "u") {
			this.spy = new IntersectionObserver((e) => {
				for (let t of e) t.isIntersecting ? this.visible.add(t.target) : (this.visible.delete(t.target), t.boundingClientRect.top < (t.rootBounds?.top ?? 0) + 1 && (this.last = t.target));
				this.pick();
			}, { rootMargin: "0px 0px -66% 0px" });
			for (let t of e) this.spy.observe(t.heading);
		}
	}
	last = null;
	pick() {
		let e = this.entries.map((e) => e.heading), t = (e.find((e) => this.visible.has(e)) ?? (this.last && e.includes(this.last) ? this.last : e[0]))?.id ?? "";
		t !== this.current && (this.current = t);
	}
	onClick(e, t) {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
		e.preventDefault();
		let n = matchMedia("(prefers-reduced-motion: reduce)").matches;
		t.heading.scrollIntoView({
			behavior: n ? "auto" : "smooth",
			block: "start"
		}), history.pushState(null, "", `#${encodeURIComponent(t.id)}`), t.heading.hasAttribute("tabindex") || (t.heading.tabIndex = -1), t.heading.focus({ preventScroll: !0 }), this.current = t.id, this.last = t.heading;
	}
	render() {
		let t = this.label || this.i18n.t("tableOfContents"), r = `${this.key}-title`;
		return this.entries.length ? e`<nav part="nav" aria-labelledby=${r}>
      <p class="title" id=${r} part="title">${t}</p>
      <ol class="list" part="list">${a(this.entries, (e) => e.id, (t) => e`<li>
        <a class="link interactive" part="link" href=${`#${t.id}`} style=${i({ "--_bk-nav-toc-depth": String(t.depth) })}
          aria-current=${t.id === this.current ? "location" : n} @click=${(e) => this.onClick(e, t)}>${t.text}</a>
      </li>`)}</ol>
    </nav>` : n;
	}
};
s("bk-nav-toc", f);
export { f as BkNavToc };
