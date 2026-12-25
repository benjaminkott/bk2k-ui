import "./chunks/tokens-ddP0ebZQ.js";
import "./chunks/registry-BWY8tU_Q.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { a as e, n, t, u } from "./chunks/lit-CE6ENMV5.js";
import { t as s } from "./chunks/if-defined-Jy3ojgpy.js";
import { t as a } from "./chunks/announcer-ChnNRclB.js";
import { t as o } from "./chunks/link--LWXu_Hm.js";
import { i, t as p } from "./chunks/define-WfZfIn-y.js";
import { c, l, t as d } from "./chunks/i18n-PfFKELlG.js";
import { i as f, r } from "./chunks/events-CslF_ewR.js";
import { t as m } from "./chunks/slots-BVo3O-Mr.js";
import { C as h, t as g, y } from "./chunks/styles-BFPFCrrC.js";
import "./chunks/bk-icon-CV9Kr1gS.js";
import "./bk-spinner.js";
import "./chunks/block-pepxl00k.js";
import "./chunks/check-circle-BkiyQkao.js";
import "./chunks/chevron-down-EqO1rUOU.js";
import "./chunks/description-f66FNSjr.js";
import "./chunks/do-not-disturb-on-DvbhTTgM.js";
import "./chunks/error-CTe8j4Kh.js";
import "./chunks/front-hand-4Uq8JwSh.js";
import "./chunks/radio-button-unchecked-BX7SiRnO.js";
// dist/i18n/parts/load/components/bk-tasks-item.js
l("en", "components/bk-tasks-item", {
	content: "Content",
	progress: "Progress",
	taskCancelled: "cancelled",
	taskDone: "done",
	taskError: "failed",
	taskPending: "queued",
	taskRunning: "running",
	taskSkipped: "skipped",
	taskWaiting: "waiting for you"
}), c("components/bk-tasks-item", { de: () => import("./chunks/bk-tasks-item-BwNCi2UF.js") });
// dist/components/bk-tasks-item.js
var v = {
	pending: "radio-button-unchecked",
	running: "",
	waiting: "front-hand",
	done: "check-circle",
	error: "error",
	skipped: "do-not-disturb-on",
	cancelled: "block"
}, _ = {
	pending: "taskPending",
	running: "taskRunning",
	waiting: "taskWaiting",
	done: "taskDone",
	error: "taskError",
	skipped: "taskSkipped",
	cancelled: "taskCancelled"
}, b = class extends t {
	static shadowRootOptions = {
		...t.shadowRootOptions,
		delegatesFocus: !0
	};
	static properties = {
		state: {
			reflect: !0,
			useDefault: !0
		},
		heading: {},
		description: {},
		level: { type: Number },
		open: {
			type: Boolean,
			reflect: !0
		},
		stateText: { attribute: "state-text" },
		href: {},
		clickable: {
			type: Boolean,
			reflect: !0
		},
		overflow: { reflect: !0 },
		target: {},
		rel: {},
		download: {}
	};
	i18n = new d(this);
	slots = new m(this);
	internals = this.attachInternals();
	links = new o(this);
	job = !1;
	media = !1;
	layered = !1;
	refocus = !1;
	constructor() {
		super(), this.state = "pending", this.heading = "", this.description = "", this.open = !1, this.stateText = "", this.clickable = !1, this.addEventListener("pointerenter", this.offerFullText);
	}
	get opens() {
		return this.clickable && this.href === void 0 && !this.slots.has();
	}
	offerFullText = () => {
		let e = this.shadowRoot;
		for (let n of e.querySelectorAll(".row[title], .text[title]")) n.removeAttribute("title");
		if (this.overflow !== "ellipsis" || this.hasAttribute("title")) return;
		let n = (e) => e.scrollWidth > e.clientWidth, t = [...i(this)?.querySelectorAll(":scope > [slot=\"description\"]") ?? []], u = [];
		n(e.querySelector(".title")) && u.push(this.heading), [e.querySelector(".description"), ...t].some(n) && u.push((t.length ? t.map((e) => e.textContent).join(" ") : this.description).replace(/\s+/g, " ").trim()), u.length && (e.querySelector(".row") ?? e.querySelector(".text")).setAttribute("title", u.join("\n"));
	};
	static styles = [
		g,
		h,
		y,
		u`
    :host {
      display: block;
      --_bk-tasks-item-pad-i: var(--bk-tasks-item-padding-inline, var(--bk-space-2));
      --_bk-tasks-item-gap: var(--bk-tasks-item-gap, var(--bk-space-2-5));
      --_bk-tasks-item-sym: var(--bk-tasks-item-symbol-size, var(--bk-icon-md));
      --_bk-tasks-nest: 0px;
      /* In a divided list the tint of the row keeps off the hairlines: the item has an inset (bk-tasks sets it). */
      padding-block: var(--_bk-tasks-inset, 0px);
    }
    .row {
      display: flex; align-items: flex-start; gap: var(--_bk-tasks-item-gap); inline-size: 100%; margin: 0; border: 0; background: none;
      padding: var(--bk-tasks-item-padding-block, var(--bk-row-pad)) var(--_bk-tasks-item-pad-i);
      border-radius: var(--bk-tasks-item-radius, var(--bk-radius-md));
      font: inherit; text-align: start; color: var(--bk-tasks-item-fg, var(--bk-text));
      --_bk-interactive-hover: var(--bk-tasks-item-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-tasks-item-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    :host([open]:state(expandable)) :is(button.row, .linked) { background: var(--bk-tasks-item-open-bg, var(--bk-selected)); }
    /* A row with a link or with buttons: its control is a layer under the content. The pointer goes through the content
       to the control, but not through the buttons. So the tint and the focus ring go around the whole row. */
    .line {
      position: relative; isolation: isolate; display: flex; align-items: flex-start; gap: var(--_bk-tasks-item-gap);
      padding: var(--bk-tasks-item-padding-block, var(--bk-row-pad)) var(--_bk-tasks-item-pad-i);
      border-radius: var(--bk-tasks-item-radius, var(--bk-radius-md)); color: var(--bk-tasks-item-fg, var(--bk-text));
      /* The symbol, the thumbnail, a short text, the detail and the buttons have one centre line: the middle of this height. */
      --_bk-tasks-item-band: max(var(--_bk-tasks-item-band-media, 0px), var(--_bk-tasks-item-band-actions, 0px));
    }
    .line.with-media { --_bk-tasks-item-band-media: var(--bk-tasks-item-media-size, var(--bk-control-md)); }
    .line.with-actions { --_bk-tasks-item-band-actions: var(--bk-control-sm); }
    .cover { position: absolute; inset: 0; z-index: -1; }
    .cover > .row { display: block; block-size: 100%; padding: 0; }
    .line.operable :is(.symbol, .media, .main, .chevron) { pointer-events: none; }
    .line.operable .actions { pointer-events: auto; }
    .main { flex: 1 1 0; min-inline-size: 0; display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: flex-start; gap: var(--bk-space-1) var(--_bk-tasks-item-gap); }
    .main > .text {
      flex: 1 1 var(--bk-tasks-item-progress-min, calc(var(--bk-measure-min) * 0.8)); justify-content: center; min-block-size: var(--_bk-tasks-item-band);
    }
    .line :is(.symbol, .end, .chevron) { block-size: max(1lh, var(--_bk-tasks-item-band)); }
    .line :is(.media, .actions) { min-block-size: var(--_bk-tasks-item-band); align-items: center; }
    .toggle {
      position: relative; flex: none; align-self: stretch; display: flex; justify-content: center; align-items: flex-start; border: 0; background: none; font: inherit;
      margin: calc(-1 * var(--bk-tasks-item-padding-block, var(--bk-row-pad))) calc(-1 * var(--_bk-tasks-item-pad-i)) calc(-1 * var(--bk-tasks-item-padding-block, var(--bk-row-pad))) calc(var(--bk-space-1-5) - var(--_bk-tasks-item-gap));
      padding: var(--bk-tasks-item-padding-block, var(--bk-row-pad)) var(--_bk-tasks-item-pad-i) var(--bk-tasks-item-padding-block, var(--bk-row-pad)) calc(var(--_bk-tasks-item-gap) - var(--bk-space-1-5));
      border-radius: var(--bk-tasks-item-radius, var(--bk-radius-md));
      --_bk-interactive-hover: var(--bk-tasks-item-hover-bg, var(--bk-hover));
      --_bk-interactive-pressed: var(--bk-tasks-item-pressed-bg, var(--bk-pressed));
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .toggle::after { content: ""; position: absolute; inset-block: 0; inset-inline: min(0px, calc((100% - var(--bk-target-min)) / 2)); }
    .media { flex: none; display: inline-flex; }
    .media[hidden], .progress[hidden], .actions[hidden] { display: none; }
    ::slotted(img[slot="start"]) {
      display: block; block-size: var(--bk-tasks-item-media-size, var(--bk-control-md)); inline-size: auto;
      aspect-ratio: var(--bk-tasks-item-media-ratio, 1); object-fit: cover;
      border-radius: var(--bk-tasks-item-media-radius, var(--bk-radius-md)); background: var(--bk-tasks-item-media-bg, var(--bk-layer-sunken-bg));
    }
    ::slotted(bk-picture[slot="start"]) {
      --bk-picture-width: calc(var(--bk-tasks-item-media-size, var(--bk-control-md)) * var(--bk-tasks-item-media-ratio, 1));
      --bk-picture-ratio: var(--bk-tasks-item-media-ratio, 1);
      --bk-picture-radius: var(--bk-tasks-item-media-radius, var(--bk-radius-md));
      --bk-picture-bg: var(--bk-tasks-item-media-bg, var(--bk-layer-sunken-bg));
    }
    .progress { margin-block-start: var(--bk-space-1-5); }
    .actions { display: flex; flex-wrap: wrap; justify-content: flex-end; align-items: center; gap: var(--bk-space-cluster); max-inline-size: 100%; }
    .heading { margin: 0; font: inherit; }
    /* The symbol and the chevron stand on the first line of the title. */
    .symbol, .chevron { flex: none; display: grid; place-items: center; block-size: 1lh; line-height: var(--bk-line-height-heading); }
    .symbol { inline-size: var(--_bk-tasks-item-sym); --bk-icon-size: var(--_bk-tasks-item-sym); --bk-spinner-size: var(--_bk-tasks-item-sym); color: var(--bk-tasks-item-muted-fg, var(--bk-text-muted)); }
    :host([state="done"]) .symbol { color: var(--bk-tasks-item-done-fg, var(--bk-success-text)); }
    :host([state="running"]) .symbol { color: var(--bk-tasks-item-running-fg, var(--bk-accent-text)); }
    :host([state="waiting"]) .symbol { color: var(--bk-tasks-item-waiting-fg, var(--bk-attention-text)); }
    :host([state="error"]) .symbol { color: var(--bk-tasks-item-error-fg, var(--bk-danger-text)); }
    .text { flex: 1 1 auto; min-inline-size: 0; display: flex; flex-direction: column; }
    .title {
      overflow-wrap: anywhere; font-size: var(--bk-type-body); line-height: var(--bk-line-height-heading);
      font-weight: var(--bk-tasks-item-title-weight, var(--bk-weight-regular));
    }
    .description {
      color: var(--bk-tasks-item-description-fg, var(--bk-text-muted)); font-size: var(--bk-type-small); line-height: var(--bk-line-height-body);
    }
    /* One line each. The title is the box of the hidden state word, so that word does not widen the page. */
    :host([overflow="ellipsis"]) :is(.title, .description), :host([overflow="ellipsis"]) ::slotted([slot="description"]) {
      overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
    }
    :host([overflow="ellipsis"]) .title { position: relative; }
    /* The text can be cut, so the buttons stay beside it in a narrower row. */
    :host([overflow="ellipsis"]) .main > .text { flex-basis: var(--bk-tasks-item-progress-min, calc(var(--bk-measure-min) * 0.4)); }
    .end {
      flex: none; display: inline-flex; align-items: center; gap: var(--bk-space-cluster); block-size: 1lh;
      line-height: var(--bk-line-height-heading); color: var(--bk-tasks-item-end-fg, var(--bk-text-muted));
      font-size: var(--bk-type-small); font-variant-numeric: tabular-nums;
    }
    /* A list of jobs in which no row opens has no column for the chevrons (bk-tasks sets it). */
    .chevron { display: var(--_bk-tasks-chevron, grid); inline-size: var(--bk-icon-md); color: var(--bk-text-muted); --bk-icon-size: var(--bk-icon-md); }
    .chevron bk-icon { transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host([open]) .chevron bk-icon { rotate: 180deg; }
    .content {
      display: block; min-inline-size: 0;
      padding-block: var(--bk-tasks-item-content-gap, var(--bk-space-2));
      padding-inline: calc(var(--_bk-tasks-item-pad-i) + var(--_bk-tasks-item-sym) + var(--_bk-tasks-item-gap)) var(--_bk-tasks-item-pad-i);
    }
    /* A list of steps in the content, also inside a wrapper: its symbols stand under the title, its ends and chevrons
       under the row's. The list reads this inset (bk-tasks); the rest of the item has none. */
    .content { --_bk-tasks-nest: var(--_bk-tasks-item-pad-i); }
    @media (prefers-reduced-motion: reduce) { .chevron bk-icon { transition: none; } }
    @media (forced-colors: active) {
      .row:focus-visible { outline-color: Highlight; }
      :host([open]:state(expandable)) :is(button.row, .linked) { border: var(--bk-border-width) solid CanvasText; }
      .toggle:focus-visible { outline-color: Highlight; }
    }
  `
	];
	willUpdate(e) {
		super.willUpdate(e), this.internals.role = this.parentElement?.localName === "bk-tasks" ? "listitem" : null, this.slots.has() ? this.internals.states.add("expandable") : this.internals.states.delete("expandable"), this.job ||= this.slots.has("progress") || this.slots.has("actions"), this.media ||= this.job || this.slots.has("start"), !this.layered && (this.media || this.href !== void 0) && (this.layered = !0, this.refocus = this.hasUpdated && !!this.shadowRoot?.activeElement?.matches(".row")), this.job && this.hasUpdated && e.has("state") && a(`${this.heading}, ${this.word()}`, { source: this });
	}
	updated(e) {
		super.updated(e), this.refocus && (this.refocus = !1, this.shadowRoot.querySelector(":is(button, a).row")?.focus({ preventScroll: !0 }));
		let n = this.parentElement;
		n?.localName === "bk-tasks" && n.updateColumns?.();
	}
	get columns() {
		return {
			chevron: this.slots.has(),
			job: this.media,
			button: this.opens
		};
	}
	word() {
		return this.stateText || this.i18n.t(_[this.state] ?? _.pending);
	}
	toggle(e = !this.open) {
		e !== this.open && (this.open = e, f(this, e));
	}
	activate() {
		this.slots.has() ? this.toggle() : r(this, "open");
	}
	symbol() {
		return this.state === "running" ? e`<bk-spinner></bk-spinner>` : e`<bk-icon name=${v[this.state] ?? v.pending}></bk-icon>`;
	}
	render() {
		let t = this.slots.has(), u = this.href !== void 0, a = this.opens, o = !!this.description || this.slots.has("description"), i = e`<span class="chevron" aria-hidden="true">${t ? e`<bk-icon name="chevron-down"></bk-icon>` : n}</span>`, p = e`<span class="symbol" part="symbol" aria-hidden="true">${this.symbol()}</span>`, c = e`<span class="media" part="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>`, l = e`${this.heading}<span class="sr-only">, ${this.word()}</span>`, d = e`<slot name="description">${this.description}</slot>`, f = e`<slot name="end"></slot>`, r = e`<div class="progress" part="progress" ?hidden=${!this.slots.has("progress")}><slot name="progress"></slot></div>`, m = e`<div class="actions" part="actions" role="group" aria-label=${this.heading} ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`, h = this.level || n, g;
		if (this.layered) {
			let y = u || t || a, v = y ? "true" : n, _ = [
				"title",
				o && "description",
				this.slots.has("end") && "end"
			].filter(Boolean).join(" "), b = u ? e`<a class="row interactive" href=${this.links.href(this.href)} @click=${this.links.click} aria-labelledby=${_}
            target=${s(this.target)} rel=${s(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
            download=${s(this.download)}></a>` : e`<button class="row interactive" type="button" aria-expanded=${t ? String(this.open) : n}
            aria-controls=${t ? "content" : n} aria-labelledby=${_} @click=${this.activate}></button>`, x = [
				"line",
				y && "operable",
				u && "linked",
				this.slots.has("start") && "with-media",
				this.slots.has("actions") && "with-actions"
			];
			g = e`<div class=${x.filter(Boolean).join(" ")} part="row">
        ${y ? e`<div class="cover" role=${this.level ? "heading" : n} aria-level=${h}>${b}</div>` : n}
        ${p}${c}
        <div class="main">
          <div class="text">
            <span class="title" part="title" id="title" aria-hidden=${v} role=${this.level && !y ? "heading" : n}
              aria-level=${y ? n : h}>${l}</span>
            <span class="description" part="description" id="description" aria-hidden=${v} ?hidden=${!o}>${d}</span>
            ${r}
          </div>
          <span class="end" part="end" id="end" aria-hidden=${v} ?hidden=${!this.slots.has("end")}>${f}</span>
          ${m}
        </div>
        ${u && t ? e`<button class="toggle interactive" part="toggle" type="button" aria-label=${this.heading} aria-expanded=${String(this.open)}
              aria-controls="content" @click=${() => this.toggle()}>${i}</button>` : i}
      </div>`;
		} else {
			let u = e`${p}${c}
        <span class="text">
          <span class="title" part="title">${l}</span>
          <span class="description" part="description" ?hidden=${!o}>${d}</span>
        </span>
        <span class="end" part="end" ?hidden=${!this.slots.has("end")}>${f}</span>${i}`;
			g = t || a ? e`<button class="row interactive" part="row" type="button" aria-expanded=${t ? String(this.open) : n}
            aria-controls=${t ? "content" : n} @click=${this.activate}>${u}</button>` : e`<div class="row" part="row">${u}</div>`, this.level && (g = e`<div class="heading" role="heading" aria-level=${this.level}>${g}</div>`), g = e`${g}${r}${m}`;
		}
		return e`${g}
      <div class="content" part="content" id="content" role=${t ? "region" : n} aria-label=${t ? this.heading : n}
        ?hidden=${!t || !this.open}><slot></slot></div>`;
	}
};
p("bk-tasks-item", b);
export { b as BkTasksItem };
