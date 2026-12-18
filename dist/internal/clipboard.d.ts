import type { ReactiveController, ReactiveControllerHost } from "lit";
import { copyText, copyTextOrThrow } from "../clipboard.js";
export { copyText, copyTextOrThrow };
/**
 * The "copied" state of a copy control: `copy(text)` writes to the clipboard and sets `copied`
 * for `duration` ms (default 2000), then resets it. Re-renders the host on each change.
 *
 *   private clip = new CopyController(this);
 *   render() { return html`<bk-button variant="ghost" icon=${this.clip.copied ? "check" : "copy"} …>`; }
 *
 * When the browser refuses the copy, the controller calls `onFail`. Unless `onFail` returns `false`, it opens the
 * dialog of `copyByHand()`, so the user can copy the text by hand. Only a copy without that dialog sets `failed`.
 */
export declare class CopyController implements ReactiveController {
    private readonly host;
    private timer?;
    /** True for a short time after a successful copy. */
    copied: boolean;
    /** True for a short time after a failed copy that the user does not copy by hand (`onFail` returned `false`). */
    failed: boolean;
    /** The error of the last failed copy. */
    error: Error | undefined;
    /** Called after a failed copy, with the error and the text. `false` stops the copy by hand (a cancelled `copyfailed`). */
    onFail?: (error: Error, text: string) => boolean | void;
    duration: number;
    constructor(host: ReactiveControllerHost, duration?: number, onFail?: (error: Error, text: string) => boolean | void);
    /** Copies `text`; resolves `true` on success. A failed copy sets `error`, calls `onFail`, then opens the copy by hand or sets `failed`. */
    copy(text: string): Promise<boolean>;
    hostDisconnected(): void;
}
//# sourceMappingURL=clipboard.d.ts.map