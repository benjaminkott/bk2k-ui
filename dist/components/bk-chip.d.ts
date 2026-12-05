import { LitElement } from "lit";
import "./bk-icon.js";
export type { CopyFailedDetail } from "./bk-button-copy.js";
export type { NavigateDetail } from "../internal/link.js";
import "../icons/set/check.js";
import "../icons/set/close.js";
import "../icons/set/error.js";
import "../icons/set/info.js";
import "../icons/set/label.js";
import "../icons/set/remove.js";
import "../icons/set/warning.js";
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
 * "Copied". A failed copy shows an error mark, announces "Cannot copy." and fires `copyfailed`. `count` shows a number at the end.
 * `variant="dashed"` marks a suggestion that nobody has accepted yet.
 *
 * ```html
 * <bk-chip copy count="12" variant="dashed">Benchy</bk-chip>
 * ```
 *
 * i18n keys: `copyItem` (name, "Copy {item}"), `copied`, `copyFailed`. `copy-label` overrides the name.
 *
 * @slot - Text.
 * @slot start - Leading content, for example a `<bk-icon>` or `<bk-avatar>`.
 * @csspart base - The chip box.
 * @csspart link - The `<a>` with `href`.
 * @csspart remove - The remove button.
 * @cssprop --bk-chip-accent-fill - Background of a solid accent chip, any background value (default: flat, or a gradient to --bk-accent-2 with the gradient knob).
 * @cssprop --bk-chip-gradient - The gradient knob for chips only (default --bk-gradient).
 * @cssprop --bk-chip-radius - Corner radius (default --bk-radius-chip, else --bk-radius-sm).
 * @cssprop --bk-chip-height - Height at every size (overrides the per-size tokens).
 * @cssprop --bk-chip-height-{sm|md|lg} - Height per size, derived from the control scale (default 20px / 24px / --bk-control-sm at text scale 1).
 * @cssprop --bk-chip-padding-{sm|md|lg} - Inline padding per size (default --bk-space-1-5 / --bk-space-2 / --bk-space-2-5).
 * @cssprop --bk-chip-border - Border colour (default transparent; `outline`: the text colour at 40%).
 * @cssprop --bk-chip-gap - Space between dot, icon, text and remove button (default --bk-space-1).
 * @cssprop --bk-chip-font-size - Text size at every size (default --bk-text-2xs / --bk-text-xs / --bk-text-sm by size).
 * @cssprop --bk-chip-font-weight - Text weight (default --bk-weight-medium).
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
 * @cssprop --bk-chip-count-fg - Colour of the `count` (default: the chip text colour).
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy of a `copy` chip failed. The event bubbles and is composed. `detail.error` is the reason.
 * @fires {Event} remove - The element fires this event when the user clicks the remove button.
 *
 * @fires {CustomEvent<NavigateDetail>} navigate - A plain click on the link (primary button, no modifier key, no other `target`, no `download`); `detail.href` is the resolved address. The event bubbles, is composed and is cancelable: `preventDefault()` stops the browser, and the router of the app handles the navigation.
 * @tag bk-chip
 * @a11y Static text. The remove button of `removable` is a native button whose name includes the chip that it removes. A `copy` chip is a native button named "Copy {text} {count}", and a live region announces the result. A status dot is decoration: the label gives the meaning.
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
        removeLabel: {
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
    /** Weight: `soft` (default, tinted), `solid` (filled), `outline`, `dashed` (outline with a dashed border: a suggestion). */
    variant: "soft" | "solid" | "outline" | "dashed";
    /** `ellipsis`: the chip can become narrower than its text, and the text then ends in an ellipsis. In a `bk-cluster nowrap` the chip shrinks first and the other items keep their width. It has the same name and value as `bk-text`. */
    overflow: "ellipsis" | undefined;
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
    /** Accessible name of a `copy` chip (default: i18n `copyItem`, "Copy {item}" with the chip text and the count). */
    copyLabel: string | undefined;
    /** A number or short text at the end of the chip, for example the uses of a tag. */
    count: string | undefined;
    /** The chip is in a `bk-chip-group`: its remove button is not a Tab stop. */
    protected grouped: boolean;
    /** Makes the chip a link. */
    href: string | undefined;
    /** Link target. The chip passes it to the inner `<a>` when `href` is set. */
    target: string | undefined;
    /** Link `rel`. The chip passes it to the inner `<a>` when `href` is set (default `noopener noreferrer` with `target="_blank"`). */
    rel: string | undefined;
    /** File name for a download. The chip passes it to the inner `<a>` when `href` is set. */
    download: string | undefined;
    /** Accessible name of the remove button (default: i18n `removeItem`, "Remove {item}" with the chip text). */
    removeLabel: string;
    private links;
    private clip;
    constructor();
    connectedCallback(): void;
    static styles: import("lit").CSSResult[];
    private i18n;
    private get removeName();
    private get itemText();
    /** Copies `copy-text`, or the text of the chip. Resolves `true` when the copy succeeds. */
    copyToClipboard(text?: string): Promise<boolean>;
    private renderCopy;
    private renderCount;
    private renderLink;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-chip": BkChip;
    }
}
//# sourceMappingURL=bk-chip.d.ts.map