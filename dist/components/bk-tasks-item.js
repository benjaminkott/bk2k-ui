import { LitElement, css, html, nothing } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { announce } from "../internal/announcer.js";
import { LinkController } from "../internal/link.js";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { emitLifecycle, emitToggle } from "../internal/events.js";
import { lightDom } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { base, interactive, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "../icons/set/block.js";
import "../icons/set/check-circle.js";
import "../icons/set/chevron-down.js";
import "../icons/set/description.js";
import "../icons/set/do-not-disturb-on.js";
import "../icons/set/error.js";
import "../icons/set/front-hand.js";
import "../icons/set/radio-button-unchecked.js";
import "#bk/i18n/parts/en/components/bk-tasks-item.js";
import "#bk/i18n/parts/de/components/bk-tasks-item.js";
import "#bk/i18n/parts/load/components/bk-tasks-item.js";
const ICONS = {
  pending: "radio-button-unchecked",
  running: "",
  waiting: "front-hand",
  done: "check-circle",
  error: "error",
  skipped: "do-not-disturb-on",
  cancelled: "block"
};
const KEYS = {
  pending: "taskPending",
  running: "taskRunning",
  waiting: "taskWaiting",
  done: "taskDone",
  error: "taskError",
  skipped: "taskSkipped",
  cancelled: "taskCancelled"
};
class BkTasksItem extends LitElement {
  static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
  static properties = {
    state: { reflect: true, useDefault: true },
    heading: {},
    description: {},
    level: { type: Number },
    open: { type: Boolean, reflect: true },
    stateText: { attribute: "state-text" },
    href: {},
    clickable: { type: Boolean, reflect: true },
    overflow: { reflect: true },
    target: {},
    rel: {},
    download: {}
  };
  i18n = new LocalizeController(this);
  slots = new SlotController(this);
  internals = this.attachInternals();
  links = new LinkController(this);
  /** The row has had a bar or buttons: it is a job, and it announces its changes of state. */
  job = false;
  /** The row has had a thumbnail, a bar or buttons. The app can remove them when the job ends: the columns stay. */
  media = false;
  /** The control is a layer under the content of the row. It stays so, because a change of the structure moves the slots. */
  layered = false;
  /** The focus was on the control when the structure of the row changed. */
  refocus = false;
  constructor() {
    super();
    this.state = "pending";
    this.heading = "";
    this.description = "";
    this.open = false;
    this.stateText = "";
    this.clickable = false;
    this.addEventListener("pointerenter", this.offerFullText);
  }
  /** The row is a button that fires `open`: `clickable`, and neither a link nor a disclosure. */
  get opens() {
    return this.clickable && this.href === void 0 && !this.slots.has();
  }
  /** A cut title or description is in the `title` of the part under the pointer, as in `bk-text`. The row measures on hover only. */
  offerFullText = () => {
    const root = this.shadowRoot;
    for (const el of root.querySelectorAll(".row[title], .text[title]"))
      el.removeAttribute("title");
    if (this.overflow !== "ellipsis" || this.hasAttribute("title"))
      return;
    const cut = (el) => el.scrollWidth > el.clientWidth;
    const rich = [...lightDom(this)?.querySelectorAll(':scope > [slot="description"]') ?? []];
    const texts = [];
    if (cut(root.querySelector(".title")))
      texts.push(this.heading);
    if ([root.querySelector(".description"), ...rich].some(cut)) {
      texts.push((rich.length ? rich.map((el) => el.textContent).join(" ") : this.description).replace(/\s+/g, " ").trim());
    }
    if (texts.length)
      (root.querySelector(".row") ?? root.querySelector(".text")).setAttribute("title", texts.join("\n"));
  };
  static styles = [base, srOnly, interactive, css`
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
  `];
  willUpdate(changed) {
    super.willUpdate(changed);
    this.internals.role = this.parentElement?.localName === "bk-tasks" ? "listitem" : null;
    if (this.slots.has())
      this.internals.states.add("expandable");
    else
      this.internals.states.delete("expandable");
    this.job ||= this.slots.has("progress") || this.slots.has("actions");
    this.media ||= this.job || this.slots.has("start");
    if (!this.layered && (this.media || this.href !== void 0)) {
      this.layered = true;
      this.refocus = this.hasUpdated && !!this.shadowRoot?.activeElement?.matches(".row");
    }
    if (this.job && this.hasUpdated && changed.has("state"))
      announce(`${this.heading}, ${this.word()}`, { source: this });
  }
  updated(changed) {
    super.updated(changed);
    if (this.refocus) {
      this.refocus = false;
      this.shadowRoot.querySelector(":is(button, a).row")?.focus({ preventScroll: true });
    }
    const list = this.parentElement;
    if (list?.localName === "bk-tasks")
      list.updateColumns?.();
  }
  /** What the row needs from the columns of its list. @internal */
  get columns() {
    return { chevron: this.slots.has(), job: this.media, button: this.opens };
  }
  word() {
    return this.stateText || this.i18n.t(KEYS[this.state] ?? KEYS.pending);
  }
  /** Opens or closes the task (default: toggles it) as the user does. Fires `toggle`. */
  toggle(open = !this.open) {
    if (open === this.open)
      return;
    this.open = open;
    emitToggle(this, open);
  }
  activate() {
    if (this.slots.has())
      this.toggle();
    else
      emitLifecycle(this, "open");
  }
  symbol() {
    if (this.state === "running")
      return html`<bk-spinner></bk-spinner>`;
    return html`<bk-icon name=${ICONS[this.state] ?? ICONS.pending}></bk-icon>`;
  }
  render() {
    const expandable = this.slots.has();
    const linked = this.href !== void 0;
    const opens = this.opens;
    const hasDescription = !!this.description || this.slots.has("description");
    const chevron = html`<span class="chevron" aria-hidden="true">${expandable ? html`<bk-icon name="chevron-down"></bk-icon>` : nothing}</span>`;
    const symbol = html`<span class="symbol" part="symbol" aria-hidden="true">${this.symbol()}</span>`;
    const media = html`<span class="media" part="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>`;
    const title = html`${this.heading}<span class="sr-only">, ${this.word()}</span>`;
    const description = html`<slot name="description">${this.description}</slot>`;
    const end = html`<slot name="end"></slot>`;
    const progress = html`<div class="progress" part="progress" ?hidden=${!this.slots.has("progress")}><slot name="progress"></slot></div>`;
    const actions = html`<div class="actions" part="actions" role="group" aria-label=${this.heading} ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></div>`;
    const level = this.level || nothing;
    let row;
    if (this.layered) {
      const operable = linked || expandable || opens;
      const hidden = operable ? "true" : nothing;
      const name = ["title", hasDescription && "description", this.slots.has("end") && "end"].filter(Boolean).join(" ");
      const control = linked ? html`<a class="row interactive" href=${this.links.href(this.href)} @click=${this.links.click} aria-labelledby=${name}
            target=${ifDefined(this.target)} rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : void 0))}
            download=${ifDefined(this.download)}></a>` : html`<button class="row interactive" type="button" aria-expanded=${expandable ? String(this.open) : nothing}
            aria-controls=${expandable ? "content" : nothing} aria-labelledby=${name} @click=${this.activate}></button>`;
      const classes = ["line", operable && "operable", linked && "linked", this.slots.has("start") && "with-media", this.slots.has("actions") && "with-actions"];
      row = html`<div class=${classes.filter(Boolean).join(" ")} part="row">
        ${operable ? html`<div class="cover" role=${this.level ? "heading" : nothing} aria-level=${level}>${control}</div>` : nothing}
        ${symbol}${media}
        <div class="main">
          <div class="text">
            <span class="title" part="title" id="title" aria-hidden=${hidden} role=${this.level && !operable ? "heading" : nothing}
              aria-level=${operable ? nothing : level}>${title}</span>
            <span class="description" part="description" id="description" aria-hidden=${hidden} ?hidden=${!hasDescription}>${description}</span>
            ${progress}
          </div>
          <span class="end" part="end" id="end" aria-hidden=${hidden} ?hidden=${!this.slots.has("end")}>${end}</span>
          ${actions}
        </div>
        ${linked && expandable ? html`<button class="toggle interactive" part="toggle" type="button" aria-label=${this.heading} aria-expanded=${String(this.open)}
              aria-controls="content" @click=${() => this.toggle()}>${chevron}</button>` : chevron}
      </div>`;
    } else {
      const inner = html`${symbol}${media}
        <span class="text">
          <span class="title" part="title">${title}</span>
          <span class="description" part="description" ?hidden=${!hasDescription}>${description}</span>
        </span>
        <span class="end" part="end" ?hidden=${!this.slots.has("end")}>${end}</span>${chevron}`;
      row = expandable || opens ? html`<button class="row interactive" part="row" type="button" aria-expanded=${expandable ? String(this.open) : nothing}
            aria-controls=${expandable ? "content" : nothing} @click=${this.activate}>${inner}</button>` : html`<div class="row" part="row">${inner}</div>`;
      if (this.level)
        row = html`<div class="heading" role="heading" aria-level=${this.level}>${row}</div>`;
      row = html`${row}${progress}${actions}`;
    }
    return html`${row}
      <div class="content" part="content" id="content" role=${expandable ? "region" : nothing} aria-label=${expandable ? this.heading : nothing}
        ?hidden=${!expandable || !this.open}><slot></slot></div>`;
  }
}
define("bk-tasks-item", BkTasksItem);
export {
  BkTasksItem
};
//# sourceMappingURL=bk-tasks-item.js.map
