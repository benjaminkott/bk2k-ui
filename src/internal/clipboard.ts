import type { ReactiveController, ReactiveControllerHost } from "lit";
import { copyByHand, copyText, copyTextOrThrow } from "../clipboard.js";
import { localeOf } from "../i18n.js";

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
export class CopyController implements ReactiveController {
  private readonly host: ReactiveControllerHost;
  private timer?: ReturnType<typeof setTimeout>;
  /** True for a short time after a successful copy. */
  copied = false;
  /** True for a short time after a failed copy that the user does not copy by hand (`onFail` returned `false`). */
  failed = false;
  /** The error of the last failed copy. */
  error: Error | undefined;
  /** Called after a failed copy, with the error and the text. `false` stops the copy by hand (a cancelled `copyfailed`). */
  onFail?: (error: Error, text: string) => boolean | void;
  duration: number;

  constructor(host: ReactiveControllerHost, duration = 2000, onFail?: (error: Error, text: string) => boolean | void) {
    this.host = host;
    this.duration = duration;
    this.onFail = onFail;
    host.addController(this);
  }

  /** Copies `text`; resolves `true` on success. A failed copy sets `error`, calls `onFail`, then opens the copy by hand or sets `failed`. */
  async copy(text: string) {
    let error: Error | undefined;
    try {
      await copyTextOrThrow(text);
    } catch (e) {
      error = e instanceof Error ? e : new Error(String(e));
    }
    const byHand = !!error && this.onFail?.(error, text) !== false;
    clearTimeout(this.timer);
    this.copied = !error;
    this.failed = !!error && !byHand;
    this.error = error;
    this.timer = setTimeout(() => {
      this.copied = false;
      this.failed = false;
      this.host.requestUpdate();
    }, this.duration);
    this.host.requestUpdate();
    if (byHand) void copyByHand(text, { locale: this.host instanceof Element ? localeOf(this.host) : undefined });
    return !error;
  }

  hostDisconnected() {
    clearTimeout(this.timer);
    this.copied = false;
    this.failed = false;
  }
}
