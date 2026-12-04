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
export class CopyController implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private timer?: ReturnType<typeof setTimeout>;
  /** True for a short time after a successful copy. */
  copied = false;
  /** True for a short time after a failed copy. */
  failed = false;
  /** The error of the last failed copy. */
  error: Error | undefined;
  /** Called after a failed copy, with the error. */
  onFail?: (error: Error) => void;
  duration: number;

  constructor(host: ReactiveControllerHost, duration = 2000, onFail?: (error: Error) => void) {
    this.host = host;
    this.duration = duration;
    this.onFail = onFail;
    host.addController(this);
  }

  /** Copies `text`; resolves `true` on success. A failed copy sets `failed` and `error`, and calls `onFail`. */
  async copy(text: string) {
    let error: Error | undefined;
    try {
      await copyTextOrThrow(text);
    } catch (e) {
      error = e instanceof Error ? e : new Error(String(e));
    }
    clearTimeout(this.timer);
    this.copied = !error;
    this.failed = !!error;
    this.error = error;
    this.timer = setTimeout(() => {
      this.copied = false;
      this.failed = false;
      this.host.requestUpdate();
    }, this.duration);
    this.host.requestUpdate();
    if (error) this.onFail?.(error);
    return !error;
  }

  hostDisconnected() {
    clearTimeout(this.timer);
    this.copied = false;
    this.failed = false;
  }
}
