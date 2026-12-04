import { LitElement, css, html } from "lit";
import { LocalizeController } from "../i18n.js";
import { setTriggerAria } from "../internal/anchor.js";
import { CopyController } from "../internal/clipboard.js";
import { define } from "../internal/define.js";
import { emitDetail } from "../internal/events.js";
import { base, srOnly } from "../internal/styles.js";
import "./bk-button.js";
import "./bk-icon.js";
import { mutationObserver, lightDom } from "../internal/server.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
/**
 * A button that copies text to the clipboard. The icon turns into a check for two seconds and
 * screen readers hear "Copied".
 *
 * ```html
 * <bk-button-copy value="npm install @bk2k/ui"></bk-button-copy>
 * <bk-button-copy for="api-key"></bk-button-copy>
 * <bk-input-text readonly value="https://example.com/a/b/" aria-label="Link">
 *   <bk-button-copy slot="end" size="sm"></bk-button-copy>
 * </bk-input-text>
 * ```
 *
 * What it copies, in this order: `value`; else the element with the id in `for` (its `value`
 * when it has one, such as an input or a `<bk-input-text>`, else its text); else the `value` of the
 * parent element, so a copy button in the `end` slot of a `<bk-input-text>` copies the field.
 *
 * By default it is an icon button (`variant="ghost"`), named by `label`. With content in the
 * default slot it is a labelled button (`variant="outline"`): the content is the label, and it
 * shows the "copied" text while the check shows. `variant`, `tone` and `size` work as on `<bk-button>`: with
 * `variant="solid" tone="accent"` the copy is the main action of a region.
 *
 * Copying uses the async Clipboard API, with a fallback for insecure contexts. Before it copies, a
 * native `copy` `ClipboardEvent` bubbles from the button, with an empty `clipboardData`. Like the
 * platform's own `copy` event: `preventDefault()` cancels the copy, and a listener that calls
 * `preventDefault()` and `clipboardData.setData("text/plain", …)` copies its own text instead.
 *
 * When the copy fails (the browser refuses it), the icon turns into an error mark in the danger tone for two seconds and a
 * polite live region says "Cannot copy." The element fires `copyfailed` with `detail.error`.
 *
 * i18n keys: `copy` (name of the icon button), `copied` (text and announcement after a copy), `copyFailed` (after a failed copy).
 * `label`, `copied-label` and `failed-label` override them.
 *
 * @slot - Optional label text; makes it a labelled button (shown as text).
 * @csspart button - The inner `<bk-button variant="ghost">` or `<bk-button>`.
 * @cssprop --bk-button-copy-copied-color - Colour of the check after a copy (default --bk-success-text).
 * @cssprop --bk-button-* - Button tokens, see `<bk-button>`.
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. Bubbles, composed. `detail.error` is the reason.
 * @fires {ClipboardEvent} copy - A native `ClipboardEvent` before the copy. Bubbles, composed, cancelable: `preventDefault()` cancels it or, with `clipboardData.setData()`, replaces the text.
 *
 * @tag bk-button-copy
 * @a11y A `<bk-button>` with its keyboard. An icon button takes its name from `label`. After a copy a polite live region says the new state ("Copied").
 */
export class BkButtonCopy extends LitElement {
    static shadowRootOptions = { ...LitElement.shadowRootOptions, delegatesFocus: true };
    static properties = {
        value: {},
        htmlFor: { attribute: "for" },
        label: {},
        copiedLabel: { attribute: "copied-label" },
        failedLabel: { attribute: "failed-label" },
        variant: { reflect: true },
        tone: { reflect: true, useDefault: true },
        size: { reflect: true, useDefault: true },
        disabled: { type: Boolean, reflect: true },
        labelText: { state: true },
    };
    i18n = new LocalizeController(this);
    observer = mutationObserver(() => this.readLabel());
    clip = new CopyController(this, undefined, (error) => emitDetail(this, "copyfailed", { error }));
    forwarded = {};
    constructor() {
        super();
        this.size = "md";
        this.tone = "neutral";
        this.disabled = false;
        this.labelText = "";
    }
    connectedCallback() {
        super.connectedCallback();
        this.observer.observe(this, { childList: true, characterData: true, subtree: true });
        this.readLabel();
    }
    disconnectedCallback() {
        super.disconnectedCallback();
        this.observer.disconnect();
    }
    readLabel() {
        const text = (lightDom(this)?.textContent ?? "").replace(/\s+/g, " ").trim();
        if (text !== this.labelText)
            this.labelText = text;
    }
    static styles = [base, srOnly, css `
    :host { display: inline-flex; vertical-align: middle; }
    /* After a copy the check (and only the check) takes the success colour. */
    bk-button.copied { --bk-button-neutral-text: var(--bk-button-copy-copied-color, var(--bk-success-text)); }
    .copied bk-icon { color: var(--bk-button-copy-copied-color, var(--bk-success-text)); }
    @media (forced-colors: active) { .copied bk-icon { color: ButtonText; } }
  `];
    /** Whether the check shows (a copy succeeded in the last two seconds). */
    get copied() {
        return this.clip.copied;
    }
    /** Whether the error mark shows (a copy failed in the last two seconds). */
    get failed() {
        return this.clip.failed;
    }
    /** The text a click copies now. */
    get text() {
        if (this.value != null)
            return this.value;
        const valueOf = (el) => {
            if (!el)
                return undefined;
            const v = el.value;
            return typeof v === "string" ? v : undefined;
        };
        if (this.htmlFor) {
            const root = this.getRootNode();
            const el = root.getElementById?.(this.htmlFor) ?? null;
            return el ? valueOf(el) ?? (el.textContent ?? "").trim() : "";
        }
        return valueOf(this.parentElement) ?? "";
    }
    /**
     * Copies `text` (or the text a click copies), after a cancelable `copy` event. Resolves `true`
     * when something was copied.
     */
    async copy(text = this.text) {
        const data = new DataTransfer();
        const event = new ClipboardEvent("copy", { bubbles: true, composed: true, cancelable: true, clipboardData: data });
        if (!this.dispatchEvent(event)) {
            text = (event.clipboardData ?? data).getData("text/plain");
            if (!text)
                return false;
        }
        return this.clip.copy(text);
    }
    /** Used by `<bk-tooltip>`, `<bk-popover>` and `<bk-menu>` (see setTriggerAria). */
    forwardAria(aria) {
        this.forwarded = { ...this.forwarded, ...aria };
        this.updateComplete.then(() => {
            const b = this.button;
            if (b)
                setTriggerAria(b, aria);
        });
    }
    get button() {
        return this.renderRoot?.querySelector("[part=button]") ?? null;
    }
    updated() {
        // A re-rendered inner button gets the forwarded trigger ARIA again.
        const b = this.button;
        if (b && Object.keys(this.forwarded).length)
            setTriggerAria(b, this.forwarded);
    }
    onClick() {
        if (!this.disabled)
            this.copy();
    }
    render() {
        const copied = this.clip.copied;
        const failed = this.clip.failed;
        const copiedText = this.copiedLabel || this.i18n.t("copied");
        const failedText = this.failedLabel || this.i18n.t("copyFailed");
        const icon = failed ? "error" : copied ? "check" : "copy";
        const tone = failed ? "danger" : this.tone;
        const cls = failed ? "failed" : copied ? "copied" : "";
        const live = html `<span class="sr-only" aria-live="polite">${failed ? failedText : copied ? copiedText : ""}</span>`;
        if (this.labelText) {
            return html `<bk-button part="button" class=${cls} variant=${this.variant ?? "outline"} tone=${tone} size=${this.size}
          ?disabled=${this.disabled} @click=${this.onClick}>
          <bk-icon slot="start" name=${icon}></bk-icon>
          ${failed ? failedText : copied ? copiedText : this.labelText}
        </bk-button>${live}`;
        }
        return html `<bk-button part="button" class=${cls} variant=${this.variant ?? "ghost"} tone=${tone} size=${this.size}
        icon=${icon} label=${failed ? failedText : copied ? copiedText : this.label || this.i18n.t("copy")} ?disabled=${this.disabled} @click=${this.onClick}></bk-button>${live}`;
    }
}
define("bk-button-copy", BkButtonCopy);
//# sourceMappingURL=bk-button-copy.js.map