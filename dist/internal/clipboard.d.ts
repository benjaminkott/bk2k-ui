import type { ReactiveController, ReactiveControllerHost } from "lit";
import { copyText, copyTextOrThrow } from "../clipboard.js";
export { copyText, copyTextOrThrow };
/**
 * The "copied" state of a copy control: `copy(text)` writes to the clipboard and sets `copied`
 * for `duration` ms (default 2000), then resets it. Re-renders the host on each change.
 *
 *   private clip = new CopyController(this);
 *   render() { return html`<bk-button variant="ghost" icon=${this.clip.copied ? "check" : "copy"} …>`; }
 */
export declare class CopyController implements ReactiveController {
    private readonly host;
    private timer?;
    /** True for a short time after a successful copy. */
    copied: boolean;
    /** True for a short time after a failed copy. */
    failed: boolean;
    /** The error of the last failed copy. */
    error: Error | undefined;
    /** Called after a failed copy, with the error. */
    onFail?: (error: Error) => void;
    duration: number;
    constructor(host: ReactiveControllerHost, duration?: number, onFail?: (error: Error) => void);
    /** Copies `text`; resolves `true` on success. A failed copy sets `failed` and `error`, and calls `onFail`. */
    copy(text: string): Promise<boolean>;
    hostDisconnected(): void;
}
//# sourceMappingURL=clipboard.d.ts.map