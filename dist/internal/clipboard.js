import { copyText, copyTextOrThrow } from "../clipboard.js";
class CopyController {
  host;
  timer;
  /** True for a short time after a successful copy. */
  copied = false;
  /** True for a short time after a failed copy. */
  failed = false;
  /** The error of the last failed copy. */
  error;
  /** Called after a failed copy, with the error. */
  onFail;
  duration;
  constructor(host, duration = 2e3, onFail) {
    this.host = host;
    this.duration = duration;
    this.onFail = onFail;
    host.addController(this);
  }
  /** Copies `text`; resolves `true` on success. A failed copy sets `failed` and `error`, and calls `onFail`. */
  async copy(text) {
    let error;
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
    if (error)
      this.onFail?.(error);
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
