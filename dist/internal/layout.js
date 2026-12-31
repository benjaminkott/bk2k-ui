import { isServer } from "lit";
const pending = /* @__PURE__ */ new Set();
let queued = false;
function queueFlush() {
  queued = true;
  const changesPage = CSS.supports("selector(:active-view-transition)") && document.documentElement.matches(":active-view-transition");
  if (changesPage)
    setTimeout(flush);
  else
    requestAnimationFrame(flush);
}
function flush() {
  queued = false;
  const jobs = [...pending];
  pending.clear();
  const writes = jobs.map((job) => job.measure());
  for (const write of writes)
    write();
}
function readSoon(read) {
  if (isServer)
    return () => {
    };
  const job = {
    measure() {
      try {
        return guarded(read());
      } catch (error) {
        reportError(error);
        return () => {
        };
      }
    }
  };
  pending.add(job);
  if (!queued)
    queueFlush();
  return () => {
    pending.delete(job);
  };
}
const guarded = (write) => () => {
  try {
    write();
  } catch (error) {
    reportError(error);
  }
};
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
    if (!queued)
      queueFlush();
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
const readers = /* @__PURE__ */ new WeakMap();
let sizes;
function watchSize(el, read) {
  if (isServer)
    return;
  sizes ??= new ResizeObserver((entries) => {
    const jobs = /* @__PURE__ */ new Set();
    for (const { target } of entries)
      for (const job of readers.get(target) ?? [])
        jobs.add(job);
    const writes = [...jobs].map((job) => job());
    for (const write of writes)
      write();
  });
  const known = readers.get(el);
  if (known)
    known.add(read);
  else
    readers.set(el, /* @__PURE__ */ new Set([read]));
  sizes.observe(el);
}
function unwatchSize(el, read) {
  const known = readers.get(el);
  if (!known?.delete(read) || known.size)
    return;
  readers.delete(el);
  sizes?.unobserve(el);
}
export {
  LayoutController,
  readSoon,
  unwatchSize,
  watchSize
};
//# sourceMappingURL=layout.js.map
