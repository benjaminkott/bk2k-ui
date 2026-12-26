import { LitElement, css, html, nothing, type PropertyValues } from "lit";
import { define } from "../internal/define.js";
import { LocalizeController } from "../i18n.js";
import { setHostVars } from "../internal/host-vars.js";
import { lightDom } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
import { base, srOnly, srOnlyRules } from "../internal/styles.js";
import type { BkSequence } from "./bk-sequence.js";
import type { BkSequenceClip } from "./bk-sequence-clip.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-sequence-track.js";
import "#bk/i18n/parts/de/components/bk-sequence-track.js";
import "#bk/i18n/parts/load/components/bk-sequence-track.js";
// end of texts

/** What the sequence tells a track: a narrow view, and the place of a pinned track below the ruler (px). */
interface TrackState {
  narrow: boolean;
  top: number | undefined;
}

/**
 * One track of a `<bk-sequence>`: a head with the name and the controls, and a lane with `<bk-sequence-clip>`s.
 *
 * ```html
 * <bk-sequence-track value="words" label="Words">
 *   <bk-button slot="actions" size="sm" variant="ghost" icon="visibility" label="Hide Words"></bk-button>
 *   <bk-sequence-clip value="w1" label="Title" start="0" end="60"></bk-sequence-clip>
 * </bk-sequence-track>
 * ```
 *
 * - **Hide, mute, lock**: the app puts the buttons in `actions`, changes its data and sets `muted` or `locked`. `muted` shows the
 *   clips weak: the app hides them in the picture or makes them silent. `locked` shows that the user cannot change them.
 * - **Pinned**: a `pinned` track stays below the ruler while the other tracks scroll.
 * - **Narrow**: in a sequence narrower than `--bk-breakpoint-sm`, the head shows only the `start` slot (without it, the name).
 *   The app then gives the controls of a track another place, for example a menu.
 *
 * i18n keys: `sequenceLocked`, `sequenceMuted`.
 *
 * @slot - The `<bk-sequence-clip>`s, in any order.
 * @slot start - An icon before the name.
 * @slot heading - Rich content instead of `label`, for example a `<bk-input-inline>` to rename the track.
 * @slot actions - Buttons at the end of the head.
 * @csspart head - The head.
 * @csspart lane - The lane of the clips.
 * @cssprop --bk-sequence-track-height - Height of the track (default --bk-space-12; sm --bk-control-md, lg --bk-space-16).
 * @cssprop --bk-sequence-track-bg - Background of the head and of a pinned track: clips scroll below them (default --bk-layer-sticky-bg).
 * @cssprop --bk-sequence-track-line - Colour of the line between two tracks (default --bk-line).
 * @a11y A `row`. The name is its `rowheader`, with "locked" and "muted". The controls are one cell, and each clip is a cell.
 * @tag bk-sequence-track
 */
export class BkSequenceTrack extends LitElement {
  static properties = {
    value: { reflect: true, useDefault: true },
    label: {},
    size: { reflect: true, useDefault: true },
    muted: { type: Boolean, reflect: true },
    locked: { type: Boolean, reflect: true },
    pinned: { type: Boolean, reflect: true },
  };

  /** Identity of the track in the data of the app. */
  declare value: string;
  /** Name of the track. */
  declare label: string;
  /** Height: `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** The app hides the clips in the picture, or makes them silent. */
  declare muted: boolean;
  /** The user cannot change the clips. */
  declare locked: boolean;
  /** The track stays below the ruler while the others scroll. */
  declare pinned: boolean;

  private i18n = new LocalizeController(this);
  private slots = new SlotController(this);
  private state: TrackState = { narrow: false, top: undefined };

  constructor() {
    super();
    this.value = "";
    this.label = "";
    this.size = "md";
    this.muted = false;
    this.locked = false;
    this.pinned = false;
  }

  static styles = [base, srOnly, css`
    :host { display: block; --_bk-sequence-track-h: var(--bk-sequence-track-height, var(--bk-space-12)); --_bk-sequence-track-surface: var(--bk-sequence-track-bg, var(--bk-layer-sticky-bg)); }
    :host([size="sm"]) { --_bk-sequence-track-h: var(--bk-sequence-track-height, var(--bk-control-md)); }
    :host([size="lg"]) { --_bk-sequence-track-h: var(--bk-sequence-track-height, var(--bk-space-16)); }
    :host([pinned]) { position: sticky; z-index: 2; inset-block-start: calc(var(--_bk-sequence-ruler, 0px) + var(--_bk-sequence-track-top, 0px)); background: var(--_bk-sequence-track-surface); }
    .row { display: flex; block-size: var(--_bk-sequence-track-h); border-block-end: var(--bk-border-width) solid var(--bk-sequence-track-line, var(--bk-line)); }
    .head {
      position: sticky; inset-inline-start: 0; z-index: 1; flex: none; inline-size: var(--_bk-sequence-head, var(--bk-width-sm)); overflow: clip;
      display: flex; align-items: center; gap: var(--bk-space-inline); padding-inline: var(--bk-space-3) var(--bk-space-1-5);
      background: var(--_bk-sequence-track-surface); border-inline-end: var(--bk-border-width) solid var(--bk-sequence-track-line, var(--bk-line));
      font-size: var(--bk-type-small); line-height: var(--bk-line-height-tight); color: var(--bk-text);
    }
    .name { flex: 1; min-inline-size: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-weight: var(--bk-weight-medium); }
    .start { flex: none; display: flex; color: var(--bk-text-muted); }
    .actions { flex: none; display: flex; align-items: center; }
    .narrow { padding-inline: var(--bk-space-1); justify-content: center; }
    .narrow .actions { display: none; }
    .narrow .name { font-size: var(--bk-text-xs); text-align: center; }
    /* The icon stands for the name. The name stays for assistive technology. */
    .icon-only .name { ${srOnlyRules} }
    /* The lane starts at the time 0. The clips place themselves in it. */
    .lane { position: relative; isolation: isolate; flex: none; inline-size: var(--_bk-sequence-length, 0px); margin-inline-start: calc(var(--_bk-sequence-start, 0px) - var(--_bk-sequence-head, 0px)); }
  `];

  /** The clips of the track, in the order of the time. */
  get clips(): BkSequenceClip[] {
    return ([...(lightDom(this)?.children ?? [])] as HTMLElement[]).filter((el): el is BkSequenceClip => el.localName === "bk-sequence-clip").sort((a, b) => a.start - b.start || a.end - b.end);
  }

  /** The sequence gives the track its state. @internal */
  setSequenceState(state: TrackState) {
    if (state.narrow === this.state.narrow && state.top === this.state.top) return;
    this.state = state;
    this.requestUpdate();
  }

  private get sequence() { return this.parentElement?.localName === "bk-sequence" ? this.parentElement as BkSequence : null; }

  protected updated(changed: PropertyValues) {
    setHostVars(this, { "--_bk-sequence-track-top": this.state.top === undefined ? "" : `${this.state.top}px` });
    if (changed.size) this.sequence?.itemChanged?.();
  }

  render() {
    const t = (key: Parameters<LocalizeController["t"]>[0]) => this.i18n.t(key);
    const { narrow } = this.state, icon = this.slots.has("start");
    const notes = [this.locked ? t("sequenceLocked") : "", this.muted ? t("sequenceMuted") : ""].filter(Boolean).join(", ");
    return html`<div class="row" role="row">
      <div class="head ${narrow ? "narrow" : ""} ${narrow && icon ? "icon-only" : ""}" part="head">
        <span class="start" ?hidden=${!icon} aria-hidden="true"><slot name="start"></slot></span>
        <span class="name" role="rowheader" title=${this.label || nothing}><slot name="heading">${this.label}</slot>${notes ? html`<span class="sr-only">, ${notes}</span>` : nothing}</span>
        <span class="actions" role=${this.slots.has("actions") && !narrow ? "gridcell" : nothing} ?hidden=${!this.slots.has("actions")}><slot name="actions"></slot></span>
      </div>
      <div class="lane" part="lane"><slot @slotchange=${() => this.sequence?.itemChanged?.()}></slot></div>
    </div>`;
  }
}

define("bk-sequence-track", BkSequenceTrack);

declare global {
  interface HTMLElementTagNameMap { "bk-sequence-track": BkSequenceTrack; }
}
