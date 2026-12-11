import { isServer } from "lit";
const pending = /* @__PURE__ */ new Set();
let frame = 0;
function flush() {
  frame = 0;
  const jobs = [...pending];
  pending.clear();
  const writes = jobs.map((job) => job.measure());
  for (const write of writes)
    write();
}
class LayoutController {
  host;
  read;
  promise;
  resolve;
  reject;
  constructor(host, read) {
    this.host = host;
    this.read = read;
    host.addController(this);
  }
  get done() {
    return this.promise ?? Promise.resolve();
  }
  request = () => {
    if (isServer || !this.host.isConnected || this.promise)
      return;
    this.promise = new Promise((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
    });
    pending.add(this);
    if (!frame)
      frame = requestAnimationFrame(flush);
  };
  /** Called by the shared queue, never by a component. */
  measure() {
    try {
      const apply = this.host.isConnected ? this.read() : () => {
      };
      return () => {
        try {
          apply();
          this.finish();
        } catch (error) {
          this.finish(error);
        }
      };
    } catch (error) {
      return () => this.finish(error);
    }
  }
  finish(error) {
    const resolve = this.resolve;
    const reject = this.reject;
    this.promise = void 0;
    this.resolve = void 0;
    this.reject = void 0;
    if (error === void 0)
      resolve?.();
    else
      reject?.(error);
  }
  hostDisconnected() {
    if (pending.delete(this))
      this.finish();
  }
}
export {
  LayoutController
};
//# sourceMappingURL=layout.js.map
