import { css, html, nothing, type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import { define } from "../internal/define.js";
import { LinkController } from "../internal/link.js";
import { LocalizeController } from "../i18n.js";
import { emit, emitDetail } from "../internal/events.js";
import { CopyController } from "../internal/clipboard.js";
import { ifDefined } from "lit/directives/if-defined.js";
import { base, focusRing, srOnly, hueStyles, hueSelector } from "../internal/styles.js";
import "./bk-icon.js";
// texts: the texts that this module uses (scripts/text-parts.mjs, `make texts`)
import "#bk/i18n/parts/en/components/bk-chip.js";
import "#bk/i18n/parts/de/components/bk-chip.js";
import "#bk/i18n/parts/load/components/bk-chip.js";
// end of texts
export type { CopyFailedDetail } from "../clipboard.js";
import type { CopyFailedDetail } from "../clipboard.js";
import { unwatchSize, watchSize } from "../internal/layout.js";
import { lightDom } from "../internal/server.js";
import { SlotController } from "../internal/slots.js";
export type { NavigateDetail } from "../internal/link.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/close.js";
import "../icons/set/error.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
import "../icons/set/undo.js";
// end of icons

export type ChipTone = "neutral" | "accent" | "success" | "warning" | "danger" | "attention" | "info";

/**
 * A small label for status, tags, counts and filters. Combine `tone` (meaning) with `variant`
 * (weight). `removable` adds a remove button that fires `remove`.
 *
 * A chip in a `bk-chip-group` is one Tab stop of the group. Its remove button is not in the tab order (Backspace or Delete removes the chip).
 * `selected` marks a chosen chip (a filter) with the accent tint, the accent border and a check mark.
 *
 * With `href` the chip is a link. The text is a real `<a>` and its hit area covers the whole chip, so middle click
 * and "open in a new tab" work. The chip passes `target`, `rel` and `download` to the `<a>`. A `removable` chip with `href`
 * has two Tab stops: the link and the remove button.
 *
 * ```html
 * <bk-chip href="https://example.com/spec.pdf" icon="description">Spec.pdf</bk-chip>
 * ```
 *
 * With `copy` the chip is a copy button. A click, Enter or Space copies `copy-text` (default: the text of the chip) to the
 * clipboard, with the fallback of `bk-button-copy`. The icon changes to a check for two seconds, and screen readers announce
 * "Copied". A failed copy fires `copyfailed` and opens a dialog for a copy by hand, as `bk-button-copy` does. `count` shows a number after the text.
 * `variant="dashed"` marks a suggestion that nobody has accepted yet.
 *
 * ```html
 * <bk-chip copy count="12" variant="dashed">Bracket</bk-chip>
 * ```
 *
 * `removed` marks a chip that the user took out but the page still shows, for example in a diff of tags. The text is struck
 * through in a muted look, and a screen reader hears "Removed". With `removable`, the button then restores the chip: it shows the `undo`
 * icon, is named "Restore {item}" and fires `restore` instead of `remove`. The app clears `removed`. It works with every variant.
 *
 * ```html
 * <bk-chip removable removed>design</bk-chip>
 * ```
 *
 * `variant="text"` is a plain status label: no fill, no border and no inline padding, only the tone colour as text.
 * The dot, `count`, the `end` slot, the remove button and `copy` work as in the other variants. A `copy` chip, a chip with
 * `href` and a removable chip keep a hit area of at least `--bk-target-min` and the visible focus ring.
 *
 * `variant="media"` is for a chip that lies on a picture or a video. It has the dark fill and the light text of the media
 * viewer in both themes, so the text stays readable on a light and on a dark picture. `tone` and `hue` colour the `dot`
 * only: put the meaning in the text too. A `selected` chip keeps the fill and takes the accent border and the check mark.
 *
 * ```html
 * <bk-chip variant="media" tone="danger" dot>Live</bk-chip>
 * ```
 *
 * `overflow="wrap"` is for a label that can be a sentence. The text breaks into lines and the chip grows in height, not past
 * the width of its container. One line has the height of a chip without it, and the corners never get rounder than on one line.
 *
 * ```html
 * <bk-chip overflow="wrap">Draft of 1200 words, ready for review on Friday</bk-chip>
 * ```
 *
 * `inline` puts the chip in a line of text: after a title, in the label of a radio. The chip uses the height of the line and is on its
 * middle, so a line with a chip is as high as a line without one. The chip itself keeps its size.
 *
 * ```html
 * <bk-item>Release 2 <bk-chip inline size="sm">New</bk-chip></bk-item>
 * ```
 *
 * `count` and the `end` slot both come after the text, and `count` comes first. Use `count` for a number or a short text.
 * Use the `end` slot for rich content, for example a coloured `<span>` with a rank. A `copy` chip includes the text of
 * the `end` slot in its accessible name, after the text and the count, and does not copy it.
 *
 * ```html
 * <bk-chip tone="success" variant="text" dot>Online</bk-chip>
 * <bk-chip>Bracket <span slot="end">#3</span></bk-chip>
 * ```
 *
 * i18n keys: `copyItem` (name, "Copy {item}"), `copyItemLabel` (a `copy-label` with the text of the chip), `copied`, `copyFailed`, `removed`, `restoreItem`. `copy-label` overrides the name of a copy chip, `restore-label` the name of the restore button.
 *
 * @slot - Text.
 * @slot start - Leading content, for example a `<bk-icon>` or `<bk-avatar>`.
 * @slot end - Trailing content after the text and the `count`, before the remove button, for example a coloured rank. An empty slot uses no space.
 * @csspart base - The chip box.
 * @csspart link - The `<a>` with `href`.
 * @csspart end - The wrapper of the `end` slot.
 * @csspart remove - The remove button, or the restore button of a `removed` chip.
 * @cssprop --bk-chip-accent-fill - Background of a solid accent chip, any background value (default: flat, or a gradient to --bk-accent-2 with the gradient knob).
 * @cssprop --bk-chip-gradient - The gradient knob for chips only (default --bk-gradient).
 * @cssprop --bk-chip-radius - Corner radius (default --bk-radius-chip, else --bk-radius-sm).
 * @cssprop --bk-chip-height - Height at every size (overrides the per-size tokens).
 * @cssprop --bk-chip-height-{sm|md|lg} - Height per size, derived from the control scale (default 20px / 24px / --bk-control-sm at text scale 1).
 * @cssprop --bk-chip-padding-{sm|md|lg} - Inline padding per size (default --bk-space-1-5 / --bk-space-2 / --bk-space-2-5).
 * @cssprop --bk-chip-text-padding-inline - Inline padding of variant `text` at every size (default 0).
 * @cssprop --bk-chip-border - Border colour (default transparent; `outline`: the text colour at 40%).
 * @cssprop --bk-chip-gap - Space between dot, icon, text and remove button (default --bk-space-1).
 * @cssprop --bk-chip-font-size - Text size at every size (default --bk-text-2xs / --bk-text-xs / --bk-text-sm by size).
 * @cssprop --bk-chip-transform - Text transform (default none).
 * @cssprop --bk-chip-tracking - Letter spacing, a length (default 0em; for uppercase use --bk-tracking-label). The chip takes the space after the last letter back, so the text stays centred.
 * @cssprop --bk-chip-transform-{sm|md|lg} - Text transform of a chip of this size (default --bk-chip-transform).
 * @cssprop --bk-chip-tracking-{sm|md|lg} - Letter spacing of a chip of this size (default --bk-chip-tracking).
 * @cssprop --bk-chip-font-weight - Text weight (default --bk-weight-medium).
 * @cssprop --bk-chip-font-family - Font of the text and the count (default --bk-font). For a revision number, a hash or a key use `var(--bk-font-mono)`.
 * @cssprop --bk-chip-dot-size - Diameter of the `dot` (default --bk-space-1-5).
 * @cssprop --bk-chip-remove-size - Visible size of the remove button; its target is at least --bk-target-min (default --bk-icon-sm).
 * @cssprop --bk-chip-remove-fg - Colour of the remove button (default: the chip text colour, at least 3:1).
 * @cssprop --bk-chip-{tone}-bg - Background per tone for variant soft (neutral, accent, success, warning, danger, attention, info).
 * @cssprop --bk-chip-{tone}-fg - Text colour per tone for variant soft/outline.
 * @cssprop --bk-chip-{tone}-solid - Background per tone for variant solid.
 * @cssprop --bk-chip-selected-bg - Background of a `selected` chip (default --bk-accent-soft).
 * @cssprop --bk-chip-selected-fg - Text colour of a `selected` chip (default --bk-accent-text).
 * @cssprop --bk-chip-selected-border - Border of a `selected` chip (default --bk-accent-solid).
 * @cssprop --bk-chip-hover-bg - Hover tint of a chip with `href` (default --bk-hover).
 * @cssprop --bk-chip-pressed-bg - Pressed tint of a chip with `href` (default --bk-pressed).
 * @cssprop --bk-chip-on - Text colour on solid chips (default --bk-on-solid; warning: --bk-chip-warning-on / --bk-on-warning; accent: --bk-chip-accent-on / --bk-on-accent).
 * @cssprop --bk-chip-{accent|warning}-on - Text colour on a solid accent or warning chip (default --bk-on-accent, --bk-on-warning).
 * @cssprop --bk-chip-removed-fg - Text colour of a `removed` chip (default --bk-text-muted).
 * @cssprop --bk-chip-removed-bg - Background of a `removed` chip (default transparent).
 * @cssprop --bk-chip-removed-decoration - Text decoration of a `removed` chip (default line-through).
 * @cssprop --bk-chip-media-bg - Background of variant `media` (default --bk-media-backdrop, dark in both themes).
 * @cssprop --bk-chip-media-fg - Text and icon colour of variant `media` (default --bk-on-media).
 * @cssprop --bk-chip-count-fg - Colour of the `count` (default: the chip text colour).
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy of a `copy` chip failed. The event bubbles, is composed and is cancelable. Unless a listener cancels it, a dialog shows the text for a copy by hand. A cancelled copy shows an error mark and announces "Cannot copy." `detail.error` is the reason, `detail.text` the text.
 * @fires {Event} remove - The element fires this event when the user clicks the remove button.
 * @fires {Event} restore - The element fires this event when the user clicks the restore button of a `removed` chip. The event bubbles and is composed. The app clears `removed`.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. The event bubbles, is composed and is cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-chip
 * @a11y Static text. The remove button of `removable` is a native button whose name includes the chip that it removes. A `copy` chip is a native button named "Copy {text} {count} {end text}", and a live region announces the result. A status dot is decoration: the label gives the meaning.
 */
export class BkChip extends BkElement {
  static properties = {
    tone: { reflect: true, useDefault: true },
    hue: { reflect: true },
    variant: { reflect: true, useDefault: true },
    size: { reflect: true, useDefault: true },
    icon: {},
    dot: { type: Boolean, reflect: true },
    removable: { type: Boolean, reflect: true },
    overflow: { reflect: true },
    inline: { type: Boolean, reflect: true },
    selected: { type: Boolean, reflect: true },
    copy: { type: Boolean, reflect: true },
    copyText: { attribute: "copy-text" },
    copyLabel: { attribute: "copy-label" },
    count: {},
    grouped: { state: true },
    lines: { state: true },
    removeLabel: { attribute: "remove-label" },
    removed: { type: Boolean, reflect: true },
    restoreLabel: { attribute: "restore-label" },
    href: {},
    target: {},
    rel: {},
    download: {},
  };

  /** Meaning: `neutral` (default), `accent`, `success`, `warning`, `danger`, `attention`, `info`. */
  declare tone: ChipTone;
  /** Category colour `1` to `8` (identity: a label, a project, a person), from `--bk-hue-N-*`. It has priority over `tone` for the colour. */
  declare hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
  /** Weight: `soft` (default, tinted), `solid` (filled), `outline`, `dashed` (outline with a dashed border: a suggestion), `text` (no fill, no border, no inline padding: the tone colour as text), `media` (dark fill and light text in both themes, for a chip on a picture). */
  declare variant: "soft" | "solid" | "outline" | "dashed" | "text" | "media";
  /** `ellipsis`: the chip can become narrower than its text, and the text then ends in an ellipsis. In a `bk-cluster nowrap` the chip shrinks first and the other items keep their width. It has the same name and value as `bk-text`. `wrap`: the text breaks into lines and the chip grows in height. */
  declare overflow: "ellipsis" | "wrap" | undefined;
  /** In a line of text: the chip is centred on the line and does not make it higher. */
  declare inline: boolean;
  /** `sm`, `md` (default) or `lg`. */
  declare size: "sm" | "md" | "lg";
  /** Leading icon name. */
  declare icon: string | undefined;
  /** Shows a status dot before the text. */
  declare dot: boolean;
  /** Shows a remove button that fires `remove`. */
  declare removable: boolean;
  /** Marks a chosen chip: accent tint, accent border and a check mark. A `bk-chip-group` with `selection` sets it. */
  declare selected: boolean;
  /** Makes the chip a copy button. */
  declare copy: boolean;
  /** The text that a `copy` chip copies (default: the text of the chip). */
  declare copyText: string | undefined;
  /** Accessible name of a `copy` chip (default: i18n `copyItem`, "Copy {item}" with the chip text and the count). A label without the text of the chip gets the text after it (i18n `copyItemLabel`), so the name contains the visible text. */
  declare copyLabel: string | undefined;
  /** A number or short text after the text of the chip, for example the uses of a tag. It comes before the `end` slot. */
  declare count: string | undefined;
  /** The chip is in a `bk-chip-group`: its remove button is not a Tab stop. */
  protected declare grouped: boolean;
  /** The label with `overflow="wrap"` has more than one line. */
  private declare lines: boolean;
  /** Makes the chip a link. */
  declare href: string | undefined;
  /** Link target. The chip passes it to the inner `<a>` when `href` is set. */
  declare target: string | undefined;
  /** Link `rel`. The chip passes it to the inner `<a>` when `href` is set (default `noopener noreferrer` with `target="_blank"`). */
  declare rel: string | undefined;
  /** File name for a download. The chip passes it to the inner `<a>` when `href` is set. */
  declare download: string | undefined;
  /** Shows the chip as taken out: struck-through, muted text and a hidden "Removed". With `removable`, the button restores the chip and fires `restore`. */
  declare removed: boolean;
  /** Accessible name of the restore button of a `removed` chip (default: i18n `restoreItem`, "Restore {item}" with the chip text). */
  declare restoreLabel: string;
  /** Accessible name of the remove button (default: i18n `removeItem`, "Remove {item}" with the chip text). */
  declare removeLabel: string;

  private slots = new SlotController(this);
  private links = new LinkController(this);
  private clip = new CopyController(this, undefined, (error, text) => emitDetail<CopyFailedDetail>(this, "copyfailed", { error, text }, true));

  constructor() {
    super();
    this.tone = "neutral";
    this.variant = "soft";
    this.size = "md";
    this.dot = false;
    this.removable = false;
    this.inline = false;
    this.selected = false;
    this.copy = false;
    this.grouped = false;
    this.lines = false;
    this.removeLabel = "";
    this.removed = false;
    this.restoreLabel = "";
  }

  connectedCallback() {
    super.connectedCallback();
    this.grouped = !!this.closest("bk-chip-group");
    if (this.overflow === "wrap") watchSize(this, this.readLines);
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    unwatchSize(this, this.readLines);
  }

  /** The padding of `lines` does not change the width, so the number of lines stays the same. */
  private readLines = () => {
    const label = this.renderRoot?.querySelector<HTMLElement>(".label");
    const lines = !!label && label.offsetHeight > 1.5 * parseFloat(getComputedStyle(label).lineHeight);
    return () => { this.lines = lines; };
  };

  protected updated(changed: PropertyValues) {
    if (!changed.has("overflow")) return;
    if (this.overflow === "wrap") watchSize(this, this.readLines);
    else {
      unwatchSize(this, this.readLines);
      this.lines = false;
    }
  }

  static styles = [base, focusRing, srOnly, hueStyles, css`
    :host {
      --_bk-chip-fill: initial;
      display: inline-flex; vertical-align: middle; max-width: 100%;
      --_bk-chip-bg: var(--bk-chip-neutral-bg, var(--bk-surface-3)); --_bk-chip-fg: var(--bk-chip-neutral-fg, var(--bk-text-muted));
      --_bk-chip-solid: var(--bk-chip-neutral-solid, var(--bk-text-muted));
      --_bk-chip-on: var(--bk-chip-on, var(--bk-on-solid));
      --_bk-chip-h: var(--bk-chip-height-md, calc(var(--bk-control-md) - var(--bk-space-3)));
      --_bk-chip-px: var(--bk-chip-padding-md, var(--bk-space-2));
      --_bk-chip-fs: var(--bk-text-xs);
      --_bk-chip-tt: var(--bk-chip-transform-md, var(--bk-chip-transform, none));
      --_bk-chip-ls: var(--bk-chip-tracking-md, var(--bk-chip-tracking, 0em));
    }
    :host([size="sm"]) {
      --_bk-chip-h: var(--bk-chip-height-sm, calc(var(--bk-control-sm) - var(--bk-space-2)));
      --_bk-chip-px: var(--bk-chip-padding-sm, var(--bk-space-1-5));
      --_bk-chip-fs: var(--bk-text-2xs);
      --_bk-chip-tt: var(--bk-chip-transform-sm, var(--bk-chip-transform, none));
      --_bk-chip-ls: var(--bk-chip-tracking-sm, var(--bk-chip-tracking, 0em));
    }
    :host([size="lg"]) {
      --_bk-chip-h: var(--bk-chip-height-lg, var(--bk-control-sm));
      --_bk-chip-px: var(--bk-chip-padding-lg, var(--bk-space-2-5));
      --_bk-chip-fs: var(--bk-text-sm);
      --_bk-chip-tt: var(--bk-chip-transform-lg, var(--bk-chip-transform, none));
      --_bk-chip-ls: var(--bk-chip-tracking-lg, var(--bk-chip-tracking, 0em));
    }
    :host([tone="accent"]) { --_bk-chip-bg: var(--bk-chip-accent-bg, var(--bk-accent-soft)); --_bk-chip-fg: var(--bk-chip-accent-fg, var(--bk-accent-text)); --_bk-chip-solid: var(--bk-chip-accent-solid, var(--bk-accent-solid)); --_bk-chip-on: var(--bk-chip-accent-on, var(--bk-on-accent));
      --_bk-chip-fill: var(--bk-chip-accent-fill, linear-gradient(var(--bk-gradient-angle), var(--_bk-chip-solid), color-mix(in oklch, var(--_bk-chip-solid), var(--bk-accent-2-solid) calc(var(--bk-chip-gradient, var(--bk-gradient)) * 100%)))); }
    :host([tone="success"]) { --_bk-chip-bg: var(--bk-chip-success-bg, var(--bk-success-soft)); --_bk-chip-fg: var(--bk-chip-success-fg, var(--bk-success-text)); --_bk-chip-solid: var(--bk-chip-success-solid, var(--bk-success-solid)); }
    :host([tone="warning"]) { --_bk-chip-bg: var(--bk-chip-warning-bg, var(--bk-warning-soft)); --_bk-chip-fg: var(--bk-chip-warning-fg, var(--bk-warning-text)); --_bk-chip-solid: var(--bk-chip-warning-solid, var(--bk-warning-solid)); --_bk-chip-on: var(--bk-chip-warning-on, var(--bk-on-warning)); }
    :host([tone="danger"]) { --_bk-chip-bg: var(--bk-chip-danger-bg, var(--bk-danger-soft)); --_bk-chip-fg: var(--bk-chip-danger-fg, var(--bk-danger-text)); --_bk-chip-solid: var(--bk-chip-danger-solid, var(--bk-danger-solid)); }
    :host([tone="info"]) { --_bk-chip-bg: var(--bk-chip-info-bg, var(--bk-info-soft)); --_bk-chip-fg: var(--bk-chip-info-fg, var(--bk-info-text)); --_bk-chip-solid: var(--bk-chip-info-solid, var(--bk-info-solid)); }
    :host([tone="attention"]) { --_bk-chip-bg: var(--bk-chip-attention-bg, var(--bk-attention-soft)); --_bk-chip-fg: var(--bk-chip-attention-fg, var(--bk-attention-text)); --_bk-chip-solid: var(--bk-chip-attention-solid, var(--bk-attention-solid)); }

    ${hueSelector} { --_bk-chip-bg: var(--_bk-hue-soft); --_bk-chip-fg: var(--_bk-hue-text); --_bk-chip-solid: var(--_bk-hue-solid); --_bk-chip-on: var(--_bk-hue-on); --_bk-chip-fill: initial; }

    /* In a line of text: the host is as high as the line, the box is centred on it and does not make the line higher. */
    :host([inline]) { align-items: center; block-size: 1lh; vertical-align: top; }
    .chip {
      display: inline-flex; align-items: center; gap: var(--bk-chip-gap, var(--bk-space-1)); min-width: 0;
      height: var(--bk-chip-height, var(--_bk-chip-h)); padding: 0 var(--_bk-chip-px);
      border-radius: var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))); border: var(--bk-border-width) solid var(--bk-chip-border, transparent);
      background: var(--_bk-chip-bg); color: var(--_bk-chip-fg);
      font-family: var(--bk-chip-font-family, var(--bk-font));
      font-size: var(--bk-chip-font-size, var(--_bk-chip-fs)); font-weight: var(--bk-chip-font-weight, var(--bk-control-weight, var(--bk-weight-medium)));
      text-transform: var(--_bk-chip-tt); letter-spacing: var(--_bk-chip-ls);
      line-height: 1; white-space: nowrap;
    }
    :host([variant="solid"]) .chip { background: var(--_bk-chip-fill, var(--_bk-chip-solid)); background-origin: border-box; color: var(--_bk-chip-on); }
    :host([variant="outline"]) .chip { background: transparent; border-color: var(--bk-chip-border, color-mix(in oklab, var(--_bk-chip-fg) 40%, transparent)); }
    :host([variant="dashed"]) .chip { background: transparent; border-style: dashed; border-color: var(--bk-chip-border, color-mix(in oklab, var(--_bk-chip-fg) 60%, transparent)); }
    :host([variant="text"]) .chip { background: transparent; border-color: transparent; padding-inline: var(--bk-chip-text-padding-inline, 0); }
    :host([variant="text"][selected]) .chip { background: transparent; border-color: transparent; }
    :host([variant="text"]) .remove { margin-inline-end: 0; }
    /* Without padding the visible chip can be narrower than --bk-target-min: the hit area of a link or copy chip grows. */
    :host([variant="text"]) .link::after {
      inset-block: min(calc(-1 * var(--bk-border-width)), calc((100% - var(--bk-target-min)) / 2));
      inset-inline: min(calc(-1 * var(--bk-border-width)), calc((100% - var(--bk-target-min)) / 2));
    }
    .end { display: inline-flex; align-items: center; gap: inherit; min-width: 0; }
    .end[hidden] { display: none; }
    .count { color: var(--bk-chip-count-fg, inherit); font-variant-numeric: tabular-nums; }
    button.link { padding: 0; border: 0; background: none; font: inherit; cursor: pointer; }
    :host([selected]) .chip {
      background: var(--bk-chip-selected-bg, var(--bk-accent-soft)); color: var(--bk-chip-selected-fg, var(--bk-accent-text));
      border-color: var(--bk-chip-selected-border, var(--bk-accent-solid));
    }
    /* removed: a muted chip without fill, text struck through. It comes after the variants, so it wins for all of them. */
    :host([removed]) .chip { background: var(--bk-chip-removed-bg, transparent); color: var(--bk-chip-removed-fg, var(--bk-text-muted)); }
    :host([removed][variant="dashed"]) .chip, :host([removed][variant="outline"]) .chip { border-color: var(--bk-chip-border, color-mix(in oklab, var(--bk-chip-removed-fg, var(--bk-text-muted)) 40%, transparent)); }
    :host([removed][selected]) .chip { border-color: var(--bk-chip-border, transparent); }
    :host([removed]) .label, :host([removed]) .count { text-decoration: var(--bk-chip-removed-decoration, line-through); }
    :host([overflow="ellipsis"]), :host([overflow="wrap"]) { min-width: 0; }
    /* href: the link covers the chip; the remove button sits above it. */
    .chip { position: relative; }
    .link { display: inline-flex; align-items: center; gap: inherit; min-width: 0; color: inherit; text-decoration: none; outline: none; }
    .link::after { content: ""; position: absolute; inset: calc(-1 * var(--bk-border-width)); border-radius: inherit; transition: background-color var(--bk-duration-fast); }
    @media (hover: hover) { .link:hover::after { background: var(--bk-chip-hover-bg, var(--bk-hover)); } }
    .link:active::after { background: var(--bk-chip-pressed-bg, var(--bk-pressed)); }
    .chip:has(.link:focus-visible) { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
    .remove { z-index: 1; }
    @media (forced-colors: active) { .chip:has(.link:focus-visible) { outline-color: Highlight; } }
    /* The clip of the ellipsis reaches past the line box (line-height 1), so ascenders and descenders (g, y, É) stay whole. */
    /* Letter spacing also follows the last letter: the label gives it back, so the text stays centred. */
    .label { overflow: hidden; text-overflow: ellipsis; padding-block: 0.25em; margin-block: -0.25em; margin-inline-end: calc(-1 * var(--_bk-chip-ls)); }
    .dot { width: var(--bk-chip-dot-size, var(--bk-space-1-5)); height: var(--bk-chip-dot-size, var(--bk-space-1-5)); border-radius: 50%; background: currentColor; flex: none; }
    bk-icon, ::slotted(bk-icon) { --bk-icon-size: 1.15em; }
    .remove {
      position: relative; display: grid; place-items: center; width: var(--bk-chip-remove-size, var(--bk-icon-sm)); height: var(--bk-chip-remove-size, var(--bk-icon-sm)); margin: 0; margin-inline-end: calc(-1 * var(--bk-space-1)); padding: 0; border: 0;
      border-radius: 50%; background: none; color: inherit; cursor: pointer; color: var(--bk-chip-remove-fg, inherit);
    }
    /* The visible button stays small. The hit area is at least --bk-target-min (WCAG 2.5.8). */
    .remove::before { content: ""; position: absolute; inset: min(calc(-1 * var(--bk-space-1)), calc((100% - var(--bk-target-min)) / 2)); }
    /* wrap: one line is as high as a chip without it. The line is an even number of pixels, so the text stays on whole pixels
       in the even height. The radius stops at half that height: a pill keeps its ends and does not become an oval. The host has
       the same radius for the focus ring of a bk-chip-group. */
    :host([overflow="wrap"]) { border-radius: min(var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))), var(--bk-chip-height, var(--_bk-chip-h)) / 2) !important; }
    :host([overflow="wrap"]) .chip {
      height: auto; min-height: var(--bk-chip-height, var(--_bk-chip-h)); padding-block: calc(var(--bk-space-1) / 2);
      border-radius: min(var(--bk-chip-radius, var(--bk-radius-chip, var(--bk-radius-sm))), var(--bk-chip-height, var(--_bk-chip-h)) / 2);
      white-space: normal; line-height: round(up, var(--bk-line-height-tight), 2px); text-align: start;
    }
    /* More than one line is a small surface: its text keeps the distance of a surface from the edges. */
    :host([overflow="wrap"]) .lines { padding-block: var(--bk-space-1-5); }
    :host([overflow="wrap"]) .label { overflow: visible; overflow-wrap: anywhere; min-width: 0; padding-block: 0; margin-block: 0; }
    :host([overflow="wrap"]) button.link { text-align: inherit; }
    :host([overflow="wrap"][inline]) { block-size: auto; }

    /* media: on a picture. The fill and the text of the media viewer, the same in both themes. It comes after selected and
       removed, so it keeps its fill for them. The tone shows in the dot, mixed towards the light text. */
    :host([variant="media"]) .chip, :host([variant="media"][removed]) .chip {
      background: var(--bk-chip-media-bg, var(--bk-media-backdrop)); color: var(--bk-chip-media-fg, var(--bk-on-media));
      border-color: var(--bk-chip-border, var(--bk-media-line));
    }
    :host([variant="media"][selected]) .chip { border-color: var(--bk-chip-selected-border, var(--bk-accent-solid)); }
    :host([variant="media"][removed]) .chip { color: var(--bk-chip-removed-fg, var(--bk-on-media-muted)); }
    :host([variant="media"]:is([hue], [tone]:not([tone="neutral"]))) .dot { background: color-mix(in oklab, var(--_bk-chip-solid) 70%, var(--bk-on-media)); }
    @media (hover: hover) { :host([variant="media"]) .link:hover::after { background: var(--bk-chip-hover-bg, color-mix(in oklab, var(--bk-on-media) 12%, transparent)); } }
    :host([variant="media"]) .link:active::after { background: var(--bk-chip-pressed-bg, color-mix(in oklab, var(--bk-on-media) 18%, transparent)); }
    /* The focus ring can lie on any picture: a light ring with a dark halo around it. */
    :host([variant="media"]) .chip:has(.link:focus-visible), :host([variant="media"]) .remove:focus-visible { outline-color: var(--bk-on-media); }
    :host([variant="media"]) .chip:has(.link:focus-visible) { box-shadow: 0 0 0 calc(var(--bk-focus-offset) + 2 * var(--bk-focus-width)) var(--bk-media-backdrop); }
    :host([variant="media"]) .remove:focus-visible { outline-offset: 0; }
    :host([variant="media"]:focus-visible) { outline-color: var(--bk-on-media) !important; box-shadow: 0 0 0 calc(var(--bk-focus-offset) + 2 * var(--bk-focus-width)) var(--bk-media-backdrop); }
    @media (forced-colors: active) {
      .chip { border-color: CanvasText; } :host([selected]) .chip { border-color: Highlight; }
      /* The forced colours paint a background as Canvas: without this the dot is gone. */
      .dot, :host([variant="media"]:is([hue], [tone])) .dot { forced-color-adjust: none; background: CanvasText; }
      :host([variant="media"]) .chip:has(.link:focus-visible), :host([variant="media"]) .remove:focus-visible { outline-color: Highlight; }
      :host([variant="media"]:focus-visible) { outline-color: Highlight !important; }
    }
    @media (hover: hover) { .remove:hover { background: color-mix(in oklab, currentColor 15%, transparent); } }
    .remove:active { background: color-mix(in oklab, currentColor 25%, transparent); }
    .remove:focus { outline: none; }
    .remove:focus-visible { outline: var(--bk-focus-ring); outline-offset: var(--bk-focus-offset); }
  `];

  private i18n = new LocalizeController(this);

  private get restoreName() {
    const item = this.itemText;
    return this.restoreLabel || (item ? this.i18n.t("restoreItem", { item }) : this.i18n.t("restore"));
  }

  private get removeName() {
    const item = this.itemText;
    return this.removeLabel || (item ? this.i18n.t("removeItem", { item }) : this.i18n.t("remove"));
  }

  /** The text of the chip: the default slot, without the `start` and `end` slots. */
  private slotText(inEnd: boolean) {
    // Text and elements only: a comment (the markers of a Lit template) is no text of the chip.
    const nodes = [...(lightDom(this)?.childNodes ?? [])].filter((n) => (n instanceof Element || n instanceof Text)).filter((n) => (n instanceof Element && n.getAttribute("slot") === "end") === inEnd && !(!inEnd && n instanceof Element && n.hasAttribute("slot")));
    return nodes.map((n) => n.textContent ?? "").join(" ").replace(/\s+/g, " ").trim();
  }

  private get itemText() {
    return this.slotText(false);
  }

  /** Copies `copy-text`, or the text of the chip. Resolves `true` when the copy succeeds. */
  async copyToClipboard(text = this.copyText ?? this.itemText) {
    return this.clip.copy(text);
  }

  private renderCopy() {
    // The name holds the visible text, the chip text, the count and the text of the end slot, in order (WCAG 2.5.3).
    const item = [this.itemText, this.count, this.slotText(true)].filter(Boolean).join(" ");
    // A `copy-label` that does not contain the visible text gets it after the label ("Copy the page ID: ID 42").
    const plain = (text: string) => text.replace(/\s+/g, " ").trim().toLowerCase();
    const label = this.copyLabel;
    const name = !label ? this.i18n.t("copyItem", { item })
      : plain(label).includes(plain(this.itemText)) ? label : this.i18n.t("copyItemLabel", { label, item: this.itemText });
    const state = this.clip.failed ? this.i18n.t("copyFailed") : this.clip.copied ? this.i18n.t("copied") : "";
    return html`<button class="link" part="copy" type="button" aria-label=${name}
      @click=${() => this.copyToClipboard()}><span class="label"><slot></slot></span></button>${this.count
      // The count and the end slot stand beside the button, not in it: the visible text of the button is the chip text, and its name
      // ("Copy PLA 12") holds them, so a screen reader does not read them twice. A click on them copies too.
      ? html`<span class="count" part="count" aria-hidden="true" @click=${() => this.copyToClipboard()}>${this.count}</span>` : nothing}${this.renderEnd(true)}<span class="sr-only" aria-live="polite">${state}</span>`;
  }

  private renderCount() {
    return this.count ? html`<span class="count" part="count">${this.count}</span>` : nothing;
  }

  private renderEnd(copy = false) {
    return html`<span class="end" part="end" ?hidden=${!this.slots.has("end")} aria-hidden=${ifDefined(copy ? "true" : undefined)} @click=${copy ? () => this.copyToClipboard() : nothing}><slot name="end"></slot></span>`;
  }

  private renderLink() {
    return html`<a class="link" part="link" href=${this.links.href(this.href!)} @click=${this.links.click} target=${ifDefined(this.target)}
      rel=${ifDefined(this.rel ?? (this.target === "_blank" ? "noopener noreferrer" : undefined))} download=${ifDefined(this.download)}><span class="label"><slot></slot></span>${this.target === "_blank" ? html`<span class="sr-only">${this.i18n.t("opensInNewTab")}</span>` : nothing}</a>`;
  }

  render() {
    return html`<span class="chip ${this.lines ? "lines" : ""}" part="base">
      ${this.dot ? html`<span class="dot"></span>` : nothing}
      ${this.selected ? html`<bk-icon class="check" name="check"></bk-icon>` : nothing}
      <slot name="start">${this.copy && this.clip.failed ? html`<bk-icon name="error"></bk-icon>` : this.copy && this.clip.copied ? html`<bk-icon name="check"></bk-icon>` : this.icon ? html`<bk-icon name=${this.icon}></bk-icon>` : nothing}</slot>
      ${this.copy ? this.renderCopy() : this.href ? html`${this.renderLink()}${this.renderCount()}${this.renderEnd()}` : html`<span class="label"><slot></slot></span>${this.renderCount()}${this.renderEnd()}`}
      ${this.removed ? html`<span class="sr-only">${this.i18n.t("removed")}</span>` : nothing}
      ${this.removable ? this.removed
        ? html`<button class="remove focusable" part="remove" type="button" tabindex=${this.grouped ? "-1" : nothing} aria-label=${this.restoreName} title=${this.restoreName}
          @click=${() => emit(this, "restore")}><bk-icon name="undo"></bk-icon></button>`
        : html`<button class="remove focusable" part="remove" type="button" tabindex=${this.grouped ? "-1" : nothing} aria-label=${this.removeName} title=${this.removeName}
          @click=${() => emit(this, "remove")}><bk-icon name="close"></bk-icon></button>` : nothing}
    </span>`;
  }
}

define("bk-chip", BkChip);

declare global {
  interface HTMLElementTagNameMap { "bk-chip": BkChip; }
}
