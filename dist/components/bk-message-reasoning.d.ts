import { LitElement, type PropertyValues } from "lit";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-text.js";
import "../icons/set/label.js";
import "../icons/set/neurology.js";
import "#bk/i18n/parts/en/components/bk-message-reasoning.js";
import "#bk/i18n/parts/de/components/bk-message-reasoning.js";
import "#bk/i18n/parts/load/components/bk-message-reasoning.js";
/**
 * The thoughts of a model before it answers: a quiet line that opens to show the thought text.
 *
 * ```html
 * <bk-message author="Assistant" status="streaming">
 *   <bk-message-reasoning busy>First I list the tables …
 *     <bk-button slot="actions" size="sm" variant="ghost">Answer now</bk-button>
 *   </bk-message-reasoning>
 * </bk-message>
 * ```
 *
 * - `busy`: the model thinks. The line reads "Thinking…" with a shimmer (the `shimmer` of `bk-text`;
 *   i18n `reasoningBusy`; it does not move with reduced motion). The element opens, so the thoughts show as they arrive.
 * - When `busy` ends, the line reads "Thought for 12 s" (`duration` in seconds, formatted with
 *   `Intl` in the page locale; i18n `reasoningDone`) or "Thoughts" without a duration (i18n
 *   `reasoningDoneNoTime`), and the element closes by itself. If the user opened or closed it, the
 *   choice of the user has priority. `label` replaces the text.
 * - It is a disclosure (WAI-ARIA APG) of `variant="thread"`: a line over the full width with a
 *   chevron at its end, as `bk-message-tool` has, so thoughts and steps align. When the element is open, the thoughts
 *   are on a guide line.
 * - Plain text keeps its line breaks. Elements (a `bk-prose` with the thought as markdown) lay out
 *   their own text. The white space around them adds no empty lines.
 * - The thought text is not live: screen readers do not read each chunk. The component announces the change of the line
 *   ("Thinking…", "Thought for 12 s") politely.
 * - The `actions` slot accepts buttons under the line ("Answer now" skips the rest of the thought).
 *
 * Content, no surface.
 *
 * @slot - The thought text.
 * @slot actions - Buttons under the line, for example "Answer now".
 * @csspart disclosure - The `bk-disclosure`.
 * @csspart label - The text of the line.
 * @csspart actions - The row of the actions.
 * @cssprop --bk-message-reasoning-fg - Colour of the line (default --bk-text-faint; the text of the thoughts: --bk-text-muted).
 * @cssprop --bk-message-reasoning-text-fg - Colour of the thought text (default --bk-text-muted).
 * @cssprop --bk-message-reasoning-font-size - Size of the thought text (default --bk-type-small).
 * @fires {ToggleEvent} toggle - A `ToggleEvent` that fires when the user opens or closes the element. Does not bubble.
 *
 * @tag bk-message-reasoning
 * @a11y A `<bk-disclosure>`: the summary is a button with `aria-expanded`. When `busy` starts or ends, a screen reader announces the label ("Thinking…", "Thought for 5 s").
 */
export declare class BkMessageReasoning extends LitElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        busy: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        duration: {
            type: NumberConstructor;
        };
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        label: {};
    };
    /** The model thinks now: "Thinking…", open. */
    busy: boolean;
    /** How long the model thought, in seconds ("Thought for 12 s"). */
    duration: number | undefined;
    /** Shows the thoughts. It follows `busy` until the user opens or closes the element. */
    open: boolean;
    /** Text of the line instead of the built-in one. */
    label: string | undefined;
    /** The choice of the user has priority over `busy`. */
    private chosen;
    /** The thought is elements (markdown), not plain text. */
    private rich;
    private i18n;
    private slots;
    constructor();
    static styles: import("lit").CSSResult[];
    private get text();
    protected willUpdate(changed: PropertyValues<this>): void;
    protected updated(changed: PropertyValues<this>): void;
    private onToggle;
    private onSlot;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-message-reasoning": BkMessageReasoning;
    }
}
//# sourceMappingURL=bk-message-reasoning.d.ts.map