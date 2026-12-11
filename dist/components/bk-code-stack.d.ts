import { LitElement, type PropertyValues } from "lit";
export type { CopyFailedDetail } from "../clipboard.js";
import "./bk-button.js";
import "./bk-disclosure.js";
import "../icons/set/check.js";
import "../icons/set/copy.js";
import "../icons/set/error.js";
import "#bk/i18n/parts/en/components/bk-code-stack.js";
import "#bk/i18n/parts/de/components/bk-code-stack.js";
import "#bk/i18n/parts/load/components/bk-code-stack.js";
/** One frame of a stack trace. */
export interface StackFrame {
    /** The line of the frame as it is in the trace ("at save (src/app.ts:12:5)"). */
    text: string;
    /** A frame of a library or the runtime, not of the own code of the app. Default: `internal` decides. */
    internal?: boolean;
}
export interface ParsedStack {
    /** The lines before the first frame: the error and its message. */
    error: string;
    frames: StackFrame[];
}
/** The default pattern of frames that are not the own code of the app: dependencies and the runtime. */
export declare const INTERNAL_FRAMES: string;
/**
 * Splits a stack trace into the error lines and the frames. An indented line under a frame that is not a frame (the Python
 * code line) belongs to that frame. A line that is not indented is part of the error.
 */
export declare function parseStack(trace: string): ParsedStack;
/**
 * A stack trace: the error, the frames of the own code of the app, and the frames of libraries and the
 * runtime. The frames of libraries and the runtime are folded, so the important line is in view.
 *
 * ```html
 * <bk-message-tool name="run_tests" state="error">
 *   <bk-code-stack slot="output" copyable .trace=${error.stack}></bk-code-stack>
 * </bk-message-tool>
 * ```
 *
 * - `trace` is the trace as text (`error.stack`, the output of a test run). The lines before the
 *   first frame are the error. They use the danger text colour. Or set `error` and `frames`
 *   (`{ text, internal? }`) yourself.
 * - `internal` is a regular expression for frames that are not the own code of the app (default:
 *   `node_modules`, `node:internal`, …). A run of such frames folds into one line "6 internal
 *   frames" (i18n `stackInternalFrames`). The line opens on Enter, Space or a click (a disclosure).
 * - The location of a frame (`file:line:column`) has a different colour from the function name.
 * - `copyable` adds a button that copies the whole trace and announces "Copied", as in `bk-code`.
 *
 * The frames are a list. It is content in a code box like `bk-code`, on the sunken layer.
 *
 * @csspart base - The box.
 * @csspart error - The error lines.
 * @csspart frames - The list of frames.
 * @csspart frame - One frame.
 * @csspart internal - The disclosure of a run of internal frames.
 * @csspart copy - The copy button.
 * @cssprop --bk-code-stack-bg - Background (default --bk-code-bg, else --bk-layer-sunken-bg).
 * @cssprop --bk-code-stack-fg - Text colour of the frames (default --bk-code-fg, else --bk-text).
 * @cssprop --bk-code-stack-border - Border colour (default --bk-code-border, else --bk-line).
 * @cssprop --bk-code-stack-radius - Corner radius (default --bk-code-radius, else --bk-radius-md).
 * @cssprop --bk-code-stack-padding-block - Space above and below (default --bk-code-padding-block, else --bk-space-3).
 * @cssprop --bk-code-stack-padding-inline - Space before and after (default --bk-code-padding-inline, else --bk-space-4).
 * @cssprop --bk-code-stack-font-size - Text size (default --bk-code-font-size, else --bk-text-sm).
 * @cssprop --bk-code-stack-error-fg - Colour of the error lines (default --bk-danger-text).
 * @cssprop --bk-code-stack-internal-fg - Colour of internal frames (default --bk-text-faint).
 * @cssprop --bk-code-stack-location-fg - Colour of the location of an own frame (default --bk-text).
 * @cssprop --bk-code-stack-indent - Indentation of the frames under the error (default --bk-space-4).
 *
 * @tag bk-code-stack
 * @fires {CustomEvent<CopyFailedDetail>} copyfailed - The copy failed. The event bubbles, is composed and is cancelable. Unless a listener cancels it, a dialog shows the trace for a copy by hand (`copyByHand()`). `detail.error` is the reason, `detail.text` the trace.
 * @a11y After a copy, a polite live region announces "Copied".
 */
export declare class BkCodeStack extends LitElement {
    static properties: {
        trace: {};
        error: {};
        frames: {
            attribute: boolean;
        };
        internal: {};
        copyable: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        copyLabel: {
            attribute: string;
        };
        copiedLabel: {
            attribute: string;
        };
    };
    /** The stack trace as text. Sets `error` and `frames`. */
    trace: string | undefined;
    /** The error lines before the frames. */
    error: string;
    /** The frames, in order. */
    frames: StackFrame[];
    /** Regular expression (source text) for frames of libraries and the runtime (default: `INTERNAL_FRAMES`). */
    internal: string | undefined;
    /** Shows a button that copies the whole trace. */
    copyable: boolean;
    /** Name of the copy button (default: i18n `copy`). */
    copyLabel: string | undefined;
    /** Text of the button and the announcement after a copy (default: i18n `copied`). */
    copiedLabel: string | undefined;
    private i18n;
    private clip;
    private pattern;
    constructor();
    /** The whole trace as text: `trace` without changes, otherwise the error and every frame. */
    get text(): string;
    /** Copies the whole trace and announces it. */
    copy(): Promise<void>;
    protected willUpdate(changed: PropertyValues<this>): void;
    static styles: import("lit").CSSResult[];
    private isInternal;
    /** A frame: the function name, then its location in a stronger colour. */
    private renderFrame;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-code-stack": BkCodeStack;
    }
}
//# sourceMappingURL=bk-code-stack.d.ts.map