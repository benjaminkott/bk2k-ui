import { LitElement, css, html, nothing } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { emitToggle } from "../internal/events.js";
import { SlotController } from "../internal/slots.js";
import { StateController } from "../internal/state.js";
import { base, interactive, srOnly } from "../internal/styles.js";
import "./bk-icon.js";
import "./bk-scroll.js";
import "./bk-surface.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/chevron-down.js";
// end of icons

/**
 * The jobs of an app that run while the user works: renders, uploads, exports. A small box in the corner of the page says how far
 * the whole is. A click opens the list of the jobs above it, a second click folds it again. The box itself stays in its place.
 *
 * ```html
 * <bk-float>
 *   <bk-tasks-tray heading="Rendering 13 scenes" summary="Scene 4 · 2 failed" persist-key="renders">
 *     <bk-progress slot="progress" size="sm" hide-label label="All scenes" value="420" max="1300" running></bk-progress>
 *     <bk-tasks label="Scenes" divided>…</bk-tasks>
 *   </bk-tasks-tray>
 * </bk-float>
 * ```
 *
 * - `heading` and `summary` always show, and so does the `progress` slot: put one bar for the whole there. Write in the summary what
 *   the user must know with the list closed: how many wait, how many failed.
 * - The list scrolls in its box (`--bk-tasks-tray-max-height`). Put the job that runs first and the finished jobs last.
 * - `tone="danger"` or `tone="attention"` marks a tray with a job that needs the user.
 * - The element does not place itself: put it in a `<bk-float>`. Toasts come in the same corner, so give the
 *   `<bk-toast-group>` another `position` in an app with a tray. A modal dialog covers the tray.
 * - When all is ready, set `tone="success"` and put a button "Open" in `actions`. Remove the element when the user has seen it.
 *
 * - `variant="pill"` is a pill while it is closed: put a `<bk-progress variant="ring" hide-label>` in `start` and a few words in `summary`.
 *
 * With `persist-key` the element saves the open state that the user chose in the app state (entry `tasks-tray:<persist-key>`, see
 * `<bk-app-state>`).
 *
 * @tag bk-tasks-tray
 * @slot - The jobs: one `<bk-tasks>`, or several under small headings. Without jobs the tray has nothing to open and shows no button.
 * @slot progress - The progress of the whole along the bottom edge: a `<bk-progress size="sm" hide-label>`.
 * @slot start - Before the heading: an `<img>` of the job that runs, an icon or a `<bk-status-dot>`.
 * @slot actions - Buttons at the end of the header, for example "Cancel all".
 * @slot footer - A row under the list, for example a link to all jobs.
 * @csspart base - The surface.
 * @csspart button - The button with the heading that opens the list.
 * @csspart summary - The text under the heading.
 * @csspart list - The scrolling list.
 * @cssprop --bk-tasks-tray-width - Width (default --bk-popup-width-md, at most the width of the page).
 * @cssprop --bk-tasks-tray-max-height - Height of the list before it scrolls (default 50dvh).
 * @cssprop --bk-tasks-tray-padding - Padding of the header and the list (default --bk-space-3).
 * @fires {ToggleEvent} toggle - The user opens or closes the list (`oldState` / `newState`: "open" | "closed"). It does not bubble.
 * @keyboard Enter, Space - Opens or closes the list.
 * @a11y The heading and the summary are a button with `aria-expanded` that controls the list. Without jobs and without a footer they are plain text. The element is no live region: each `<bk-tasks-item>` announces the end of its job.
 */
export class BkTasksTray extends BkElement {
  static shadowRootOptions: ShadowRootInit = { ...LitElement.shadowRootOptions, delegatesFocus: true };

  static properties = {
    heading: {},
    summary: {},
    open: { type: Boolean, reflect: true },
    tone: { reflect: true, useDefault: true },
    variant: { reflect: true, useDefault: true },
    persistKey: { attribute: "persist-key" },
  };

  /** What the jobs are, with their number: "Rendering 13 scenes". It is the start of the name of the button. */
  declare heading: string;
  /** The state of the whole in a few words: "Scene 4 · 2 failed". */
  declare summary: string;
  /** Shows the list. */
  declare open: boolean;
  /** `neutral` (default), `success` when all jobs are ready, or a tone for a tray that needs the user. */
  declare tone: "neutral" | "success" | "warning" | "danger" | "attention";
  /** `box` (default), or `pill`: closed, it is a pill with the `start` slot and the `summary`; open, its rows are flatter. */
  declare variant: "box" | "pill";
  /** Remembers `open` in the app state (entry `tasks-tray:<persist-key>`). */
  declare persistKey: string | undefined;

  private slots = new SlotController(this);
  /** `open` as the markup sets it. The element returns to this value when the app removes the stored entry. */
  private authored?: boolean;
  private stored = new StateController<boolean>(this, () => this.persistKey && `tasks-tray:${this.persistKey}`, {
    onChange: (v) => {
      this.authored ??= this.open;
      this.open = typeof v === "boolean" ? v : this.authored;
    },
  });

  constructor() {
    super();
    this.heading = "";
    this.summary = "";
    this.open = false;
    this.tone = "neutral";
    this.variant = "box";
  }

  static styles = [base, srOnly, interactive, css`
    :host { display: block; inline-size: var(--bk-tasks-tray-width, var(--bk-popup-width-md)); max-inline-size: 100%; --_bk-tasks-tray-pad: var(--bk-tasks-tray-padding, var(--bk-space-3)); }
    .surface { display: block; overflow: clip; --bk-surface-padding: 0; --bk-surface-tone-bg: var(--bk-layer-overlay-bg); }
    .head { display: flex; align-items: center; gap: var(--bk-space-1); padding-inline-end: var(--bk-space-1-5); }
    .head.alone { padding-inline-end: 0; }
    .button {
      display: flex; align-items: center; gap: var(--bk-space-2); flex: 1; min-inline-size: 0; min-block-size: var(--bk-control-lg);
      margin: 0; padding: var(--bk-space-2) var(--_bk-tasks-tray-pad); border: 0; background: none; color: var(--bk-text); font: inherit; text-align: start;
      --_bk-interactive-focus-offset: var(--bk-focus-offset-inset);
    }
    .start { display: inline-flex; flex: none; --bk-icon-size: var(--bk-icon-md); }
    .start { --bk-progress-accent: var(--bk-accent-text); }
    :host([tone="success"]) .start { color: var(--bk-success-text); }
    /* A picture of the job that runs. */
    .start ::slotted(:is(img, bk-picture)) { --bk-picture-ratio: 1; inline-size: var(--bk-control-md); block-size: var(--bk-control-md); object-fit: cover; border-radius: var(--bk-radius-md); }
    .text { display: grid; flex: 1; min-inline-size: 0; }
    .heading, .summary { overflow-wrap: anywhere; hyphens: auto; hyphenate-limit-chars: 14 5 5; }
    .heading { font-size: var(--bk-type-small); line-height: var(--bk-line-height-body); font-weight: var(--bk-weight-semibold); }
    .summary { font-size: var(--bk-text-xs); color: var(--bk-text-muted); font-variant-numeric: tabular-nums; }
    :host([tone="success"]) .summary { color: var(--bk-success-text); }
    :host([tone="warning"]) .summary { color: var(--bk-warning-text); }
    :host([tone="danger"]) .summary { color: var(--bk-danger-text); }
    :host([tone="attention"]) .summary { color: var(--bk-attention-text); }
    /* The list opens above the header, where the tray has its room: the chevron points there. */
    .caret { flex: none; --bk-icon-size: var(--bk-icon-md); color: var(--bk-text-faint); rotate: 180deg; transition: rotate var(--bk-duration-fast) var(--bk-ease); }
    :host([open]) .caret { rotate: 0deg; }
    .actions { display: flex; align-items: center; gap: var(--bk-space-1); flex: none; }
    /* The bar is the bottom edge of the tray. */
    .progress { --bk-progress-radius: 0px; --bk-progress-height: var(--bk-space-1); --bk-progress-segment-gap: var(--bk-space-0); }
    /* The list grows out of the header. */
    .body {
      border-block-end: var(--bk-border-width) solid var(--bk-line); overflow: clip; interpolate-size: allow-keywords;
      transition: block-size var(--bk-duration) var(--bk-ease), opacity var(--bk-duration) var(--bk-ease), display var(--bk-duration) allow-discrete;
      @starting-style { block-size: 0; opacity: 0; }
    }
    .body[hidden] { block-size: 0; opacity: 0; }
    @media (prefers-reduced-motion: reduce) { .body { transition: none; } }
    .list { max-block-size: var(--bk-tasks-tray-max-height, 50dvh); }
    /* The text of the rows is in line with the heading. The tint of a row goes over the padding, so it keeps off the symbol. A long line does not widen the list. */
    .jobs {
      --_bk-tasks-tray-tint: min(var(--_bk-tasks-tray-pad), var(--bk-space-2)); --bk-tasks-item-padding-inline: var(--_bk-tasks-tray-tint);
      display: grid; grid-template-columns: minmax(0, 1fr); gap: var(--bk-space-3); padding: var(--bk-space-1) var(--_bk-tasks-tray-pad);
    }
    .jobs ::slotted(bk-tasks) { margin-inline: calc(-1 * var(--_bk-tasks-tray-tint)); }
    /* Pill: a small button while it is closed. The heading stays in its name. */
    :host([variant="pill"]) { --_bk-tasks-tray-pad: var(--bk-tasks-tray-padding, var(--bk-space-2-5)); --bk-tasks-item-media-size: var(--bk-control-sm); --bk-tasks-item-padding-block: var(--bk-space-1-5); }
    :host([variant="pill"]) .button { min-block-size: var(--bk-control-md); padding-block: var(--bk-space-1-5); }
    :host([variant="pill"]) .start ::slotted(:is(img, bk-picture)) { inline-size: var(--bk-control-sm); block-size: var(--bk-control-sm); }
    :host([variant="pill"]) .start { --bk-progress-ring-size: var(--bk-icon-lg); }
    :host([variant="pill"]:not([open])) { inline-size: fit-content; }
    :host([variant="pill"]:not([open])) .surface { --bk-surface-radius: var(--bk-radius-full); }
    :host([variant="pill"]:not([open])) .summary { font-size: var(--bk-type-small); font-weight: var(--bk-weight-medium); }
    :host([variant="pill"][tone="neutral"]:not([open])) .summary, :host([variant="pill"]:not([open], [tone])) .summary { color: var(--bk-text); }
    :host([variant="pill"]:not([open])) .progress { display: none; }
    .footer { font-size: var(--bk-type-small); padding: var(--bk-space-2) var(--_bk-tasks-tray-pad); border-block-start: var(--bk-border-width) solid var(--bk-line); }
  `];

  /** Opens or closes the list (default: toggles) as the user does. It saves the state and fires `toggle`. */
  toggle(open = !this.open) {
    if (open === this.open) return;
    this.open = open;
    this.stored.set(open);
    emitToggle(this, open);
  }

  render() {
    const actions = this.slots.has("actions"), footer = this.slots.has("footer");
    // A tray without content has nothing to open: it is a plain row.
    const list = this.slots.has() || footer;
    const label = html`<span class="start" ?hidden=${!this.slots.has("start")}><slot name="start"></slot></span>
          <span class="text"><span class="heading ${this.variant === "pill" && !this.open ? "sr-only" : ""}">${this.heading}</span> ${this.summary ? html`<span class="summary" part="summary">${this.summary}</span>` : nothing}</span>`;
    return html`<bk-surface class="surface" part="base" layer="overlay" padding="none" tone=${this.tone === "neutral" ? nothing : this.tone}>
      <div class="body" id="list" ?hidden=${!this.open || !list}>
        <bk-scroll class="list" part="list" axis="block" label=${this.heading}><div class="jobs"><slot></slot></div></bk-scroll>
        <div class="footer" ?hidden=${!footer}><slot name="footer"></slot></div>
      </div>
      <div class="head ${actions ? "" : "alone"}">
        ${list ? html`<button class="button interactive" part="button" type="button" aria-expanded=${String(this.open)} aria-controls="list" @click=${() => this.toggle()}>
          ${label}
          <bk-icon class="caret" name="chevron-down"></bk-icon>
        </button>` : html`<div class="button">${label}</div>`}
        <span class="actions" ?hidden=${!actions}><slot name="actions"></slot></span>
      </div>
      <div class="progress" ?hidden=${!this.slots.has("progress")}><slot name="progress"></slot></div>
    </bk-surface>`;
  }
}

define("bk-tasks-tray", BkTasksTray);

declare global {
  interface HTMLElementTagNameMap { "bk-tasks-tray": BkTasksTray; }
}
