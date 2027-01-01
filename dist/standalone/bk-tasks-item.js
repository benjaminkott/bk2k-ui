import "./chunks/look-DOEVNJBy.js";
import "./chunks/rolldown-runtime-BMBA7GOT.js";
import { F as e, K as u, W as n, Y as m, Z as i, _, c, ct as h, et as o, it as l, t, tt as d, z as f } from "./chunks/base-s3v2ML2a.js";
import { st as p } from "./chunks/common-_JV9Pund.js";
import { r, s, v, y } from "./chunks/state-C5jUTwtS.js";
import "./chunks/icons-shared-p8-lX0Ir.js";
// dist/i18n/parts/en/components/bk-tasks-item.js
c("en", "components/bk-tasks-item", {
	content: "Content",
	progress: "Progress",
	taskCancelled: "cancelled",
	taskDone: "done",
	taskError: "failed",
	taskPending: "queued",
	taskRunning: "running",
	taskSkipped: "skipped",
	taskWaiting: "waiting for you"
});
// dist/components/bk-tasks-item.js
var g = {
	pending: "radio-button-unchecked",
	running: "",
	waiting: "front-hand",
	done: "check-circle",
	error: "error",
	skipped: "do-not-disturb-on",
	cancelled: "block"
}, a = {
	pending: "taskPending",
	running: "taskRunning",
	waiting: "taskWaiting",
	done: "taskDone",
	error: "taskError",
	skipped: "taskSkipped",
	cancelled: "taskCancelled"
}, b = class extends m {
	static shadowRootOptions = {
		...o.shadowRootOptions,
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
	i18n = new t(this);
	slots = new n(this);
	internals = this.attachInternals();
	links = new s(this);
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
		for (let u of e.querySelectorAll(".row[title], .text[title]")) u.removeAttribute("title");
		if (this.overflow !== "ellipsis" || this.hasAttribute("title")) return;
		let u = (e) => e.scrollWidth > e.clientWidth, n = [...i(this)?.querySelectorAll(":scope > [slot=\"description\"]") ?? []], m = [];
		u(e.querySelector(".title")) && m.push(this.heading), [e.querySelector(".description"), ...n].some(u) && m.push((n.length ? n.map((e) => e.textContent).join(" ") : this.description).replace(/\s+/g, " ").trim()), m.length && (e.querySelector(".row") ?? e.querySelector(".text")).setAttribute("title", m.join("\n"));
	};
	static styles = [
		_,
		f,
		e,
		h`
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
		super.willUpdate(e), this.internals.role = this.parentElement?.localName === "bk-tasks" ? "listitem" : null, this.slots.has() ? this.internals.states.add("expandable") : this.internals.states.delete("expandable"), this.job ||= this.slots.has("progress") || this.slots.has("actions"), this.media ||= this.job || this.slots.has("start"), !this.layered && (this.media || this.href !== void 0) && (this.layered = !0, this.refocus = this.hasUpdated && !!this.shadowRoot?.activeElement?.matches(".row")), this.job && this.hasUpdated && e.has("state") && r(`${this.heading}, ${this.word()}`, { source: this });
	}
	updated(e) {
		super.updated(e), this.refocus && (this.refocus = !1, this.shadowRoot.querySelector(":is(button, a).row")?.focus({ preventScroll: !0 }));
		let u = this.parentElement;
		u?.localName === "bk-tasks" && u.updateColumns?.();
	}
	get columns() {
		return {
			chevron: this.slots.has(),
			job: this.media,
			button: this.opens
		};
	}
	word() {
		return this.stateText || this.i18n.t(a[this.state] ?? a.pending);
	}
	toggle(e = !this.open) {
		e !== this.open && (this.open = e, y(this, e));
	}
	activate() {
		this.slots.has() ? this.toggle() : v(this, "open");
	}
	symbol() {
		return this.state === "running" ? l`<bk-spinner></bk-spinner>` : l`<bk-icon name=${g[this.state] ?? g.pending}></bk-icon>`;
	}
	render() {
		let e = this.slots.has(), u = this.href !== void 0, n = this.opens, m = !!this.description || this.slots.has("description"), i = l`<span class="chevron" aria-hidden="true">${e ? l`<bk-icon name="chevron-down"></bk-icon>` : d}</span>`, _ = l`<span class="symbol" part="symbol" aria-hidden="true">${this.symbol()}</span>`, c = l`<span class="media" part="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>`, h = l`${this.heading}<span class="sr-only">, ${this.word()}</span>`, o = l`<slot name="description">${this.description}</slot>`, t = l`<slot name="end"></slot>`, f = l`<div class="progress" part="progress" ?hidden=${!this.slots.has("progress")}><slot name="progress"></slot></div>`, r = l`<div class="actions" part="actions" role="group" aria-label=${this.heading} ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`, s = this.level || d, v;
		if (this.layered) {
			let y = u || e || n, g = y ? "true" : d, a = [
				"title",
				m && "description",
				this.slots.has("end") && "end"
			].filter(Boolean).join(" "), b = u ? l`<a class="row interactive" href=${this.links.href(this.href)} @click=${this.links.click} aria-labelledby=${a}
            target=${p(this.target)} rel=${p(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
            download=${p(this.download)}></a>` : l`<button class="row interactive" type="button" aria-expanded=${e ? String(this.open) : d}
            aria-controls=${e ? "content" : d} aria-labelledby=${a} @click=${this.activate}></button>`, x = [
				"line",
				y && "operable",
				u && "linked",
				this.slots.has("start") && "with-media",
				this.slots.has("actions") && "with-actions"
			];
			v = l`<div class=${x.filter(Boolean).join(" ")} part="row">
        ${y ? l`<div class="cover" role=${this.level ? "heading" : d} aria-level=${s}>${b}</div>` : d}
        ${_}${c}
        <div class="main">
          <div class="text">
            <span class="title" part="title" id="title" aria-hidden=${g} role=${this.level && !y ? "heading" : d}
              aria-level=${y ? d : s}>${h}</span>
            <span class="description" part="description" id="description" aria-hidden=${g} ?hidden=${!m}>${o}</span>
            ${f}
          </div>
          <span class="end" part="end" id="end" aria-hidden=${g} ?hidden=${!this.slots.has("end")}>${t}</span>
          ${r}
        </div>
        ${u && e ? l`<button class="toggle interactive" part="toggle" type="button" aria-label=${this.heading} aria-expanded=${String(this.open)}
              aria-controls="content" @click=${() => this.toggle()}>${i}</button>` : i}
      </div>`;
		} else {
			let u = l`${_}${c}
        <span class="text">
          <span class="title" part="title">${h}</span>
          <span class="description" part="description" ?hidden=${!m}>${o}</span>
        </span>
        <span class="end" part="end" ?hidden=${!this.slots.has("end")}>${t}</span>${i}`;
			v = e || n ? l`<button class="row interactive" part="row" type="button" aria-expanded=${e ? String(this.open) : d}
            aria-controls=${e ? "content" : d} @click=${this.activate}>${u}</button>` : l`<div class="row" part="row">${u}</div>`, this.level && (v = l`<div class="heading" role="heading" aria-level=${this.level}>${v}</div>`), v = l`${v}${f}${r}`;
		}
		return l`${v}
      <div class="content" part="content" id="content" role=${e ? "region" : d} aria-label=${e ? this.heading : d}
        ?hidden=${!e || !this.open}><slot></slot></div>`;
	}
};
u("bk-tasks-item", b);
export { b as BkTasksItem };
