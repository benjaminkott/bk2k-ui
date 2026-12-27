import { LitElement, type PropertyValues } from "lit";
import "./bk-icon.js";
import "#bk/i18n/parts/en/components/bk-chip.js";
import "#bk/i18n/parts/de/components/bk-chip.js";
import "#bk/i18n/parts/load/components/bk-chip.js";
export type { CopyFailedDetail } from "../clipboard.js";
export type { NavigateDetail } from "../internal/link.js";
import "../icons/set/check.js";
import "../icons/set/close.js";
import "../icons/set/error.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
import "../icons/set/undo.js";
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
export declare class BkChip extends LitElement {
    static properties: {
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        hue: {
            reflect: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        size: {
            reflect: boolean;
            useDefault: boolean;
        };
        icon: {};
        dot: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        removable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        overflow: {
            reflect: boolean;
        };
        inline: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        selected: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        copy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        copyText: {
            attribute: string;
        };
        copyLabel: {
            attribute: string;
        };
        count: {};
        grouped: {
            state: boolean;
        };
        lines: {
            state: boolean;
        };
        removeLabel: {
            attribute: string;
        };
        removed: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        restoreLabel: {
            attribute: string;
        };
        href: {};
        target: {};
        rel: {};
        download: {};
    };
    /** Meaning: `neutral` (default), `accent`, `success`, `warning`, `danger`, `attention`, `info`. */
    tone: ChipTone;
    /** Category colour `1` to `8` (identity: a label, a project, a person), from `--bk-hue-N-*`. It has priority over `tone` for the colour. */
    hue: "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | undefined;
    /** Weight: `soft` (default, tinted), `solid` (filled), `outline`, `dashed` (outline with a dashed border: a suggestion), `text` (no fill, no border, no inline padding: the tone colour as text), `media` (dark fill and light text in both themes, for a chip on a picture). */
    variant: "soft" | "solid" | "outline" | "dashed" | "text" | "media";
    /** `ellipsis`: the chip can become narrower than its text, and the text then ends in an ellipsis. In a `bk-cluster nowrap` the chip shrinks first and the other items keep their width. It has the same name and value as `bk-text`. `wrap`: the text breaks into lines and the chip grows in height. */
    overflow: "ellipsis" | "wrap" | undefined;
    /** In a line of text: the chip is centred on the line and does not make it higher. */
    inline: boolean;
    /** `sm`, `md` (default) or `lg`. */
    size: "sm" | "md" | "lg";
    /** Leading icon name. */
    icon: string | undefined;
    /** Shows a status dot before the text. */
    dot: boolean;
    /** Shows a remove button that fires `remove`. */
    removable: boolean;
    /** Marks a chosen chip: accent tint, accent border and a check mark. A `bk-chip-group` with `selection` sets it. */
    selected: boolean;
    /** Makes the chip a copy button. */
    copy: boolean;
    /** The text that a `copy` chip copies (default: the text of the chip). */
    copyText: string | undefined;
    /** Accessible name of a `copy` chip (default: i18n `copyItem`, "Copy {item}" with the chip text and the count). A label without the text of the chip gets the text after it (i18n `copyItemLabel`), so the name contains the visible text. */
    copyLabel: string | undefined;
    /** A number or short text after the text of the chip, for example the uses of a tag. It comes before the `end` slot. */
    count: string | undefined;
    /** The chip is in a `bk-chip-group`: its remove button is not a Tab stop. */
    protected grouped: boolean;
    /** The label with `overflow="wrap"` has more than one line. */
    private lines;
    /** Makes the chip a link. */
    href: string | undefined;
    /** Link target. The chip passes it to the inner `<a>` when `href` is set. */
    target: string | undefined;
    /** Link `rel`. The chip passes it to the inner `<a>` when `href` is set (default `noopener noreferrer` with `target="_blank"`). */
    rel: string | undefined;
    /** File name for a download. The chip passes it to the inner `<a>` when `href` is set. */
    download: string | undefined;
    /** Shows the chip as taken out: struck-through, muted text and a hidden "Removed". With `removable`, the button restores the chip and fires `restore`. */
    removed: boolean;
    /** Accessible name of the restore button of a `removed` chip (default: i18n `restoreItem`, "Restore {item}" with the chip text). */
    restoreLabel: string;
    /** Accessible name of the remove button (default: i18n `removeItem`, "Remove {item}" with the chip text). */
    removeLabel: string;
    private slots;
    private links;
    private clip;
    constructor();
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** The padding of `lines` does not change the width, so the number of lines stays the same. */
    private readLines;
    protected updated(changed: PropertyValues): void;
    static styles: import("lit").CSSResult[];
    private i18n;
    private get restoreName();
    private get removeName();
    /** The text of the chip: the default slot, without the `start` and `end` slots. */
    private slotText;
    private get itemText();
    /** Copies `copy-text`, or the text of the chip. Resolves `true` when the copy succeeds. */
    copyToClipboard(text?: string): Promise<boolean>;
    private renderCopy;
    private renderCount;
    private renderEnd;
    private renderLink;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chip": BkChip;
    }
}
//# sourceMappingURL=bk-chip.d.ts.map