import { copyByHand, copyText, copyTextOrThrow } from "../clipboard.js";
import { localeOf } from "../i18n.js";
class CopyController {
  host;
  timer;
  /** True for a short time after a successful copy. */
  copied = false;
  /** True for a short time after a failed copy that the user does not copy by hand (`onFail` returned `false`). */
  failed = false;
  /** The error of the last failed copy. */
  error;
  /** Called after a failed copy, with the error and the text. `false` stops the copy by hand (a cancelled `copyfailed`). */
  onFail;
  duration;
  constructor(host, duration = 2e3, onFail) {
    this.host = host;
    this.duration = duration;
    this.onFail = onFail;
    host.addController(this);
  }
  /** Copies `text`; resolves `true` on success. A failed copy sets `error`, calls `onFail`, then opens the copy by hand or sets `failed`. */
  async copy(text) {
    let error;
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
    if (byHand)
      void copyByHand(text, { locale: this.host instanceof Element ? localeOf(this.host) : void 0 });
    return !error;
  }
  hostDisconnected() {
    clearTimeout(this.timer);
    this.copied = false;
    this.failed = false;
  }
}
export {
  CopyController,
  copyText,
  copyTextOrThrow
};
//# sourceMappingURL=clipboard.js.map
