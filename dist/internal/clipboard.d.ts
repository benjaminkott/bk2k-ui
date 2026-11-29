import type { ReactiveController, ReactiveControllerHost } from "lit";
/**
 * Writes `text` to the clipboard. Uses the async Clipboard API; where it is missing or refused
 * (an insecure context, an old browser), it falls back to a hidden `<textarea>` and
 * `document.execCommand("copy")`. Resolves `true` when the text was copied.
 */
export declare function copyText(text: string): Promise<boolean>;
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
    duration: number;
    constructor(host: ReactiveControllerHost, duration?: number);
    /** Copies `text`; resolves `true` on success. A failed copy leaves `copied` unchanged. */
    copy(text: string): Promise<boolean>;
    hostDisconnected(): void;
}
//# sourceMappingURL=clipboard.d.ts.map