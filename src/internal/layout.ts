import { isServer, type ReactiveController, type ReactiveControllerHost } from "lit";

const pending = new Set<{ measure(): () => void }>();
let queued = false;

/**
 * Runs the flush before the next paint. While a view transition waits for the new page, the browser runs no frames. An
 * update that waits for `updateComplete` there would stop until the browser cancels the transition, so a task runs the flush.
 */
function queueFlush() {
  queued = true;
  const changesPage = CSS.supports("selector(:active-view-transition)") && document.documentElement.matches(":active-view-transition");
  if (changesPage) setTimeout(flush);
  else requestAnimationFrame(flush);
}

/** Read every queued layout before any component writes its measured state. */
function flush() {
  queued = false;
  const jobs = [...pending];
  pending.clear();
  const writes = jobs.map((job) => job.measure());
  for (const write of writes) write();
}

/**
 * Runs `read` once before the next paint, together with all other measurements of the frame, and then the function that
 * it returns. A read of the layout or of a style in `willUpdate`, `firstUpdated` or `updated` makes the browser calculate
 * the page once for each element. Returns the function that cancels the read.
 */
export function readSoon(read: LayoutRead): () => void {
  if (isServer) return () => {};
  const job = {
    measure() {
      try { return guarded(read()); } catch (error) { reportError(error); return () => {}; }
    },
  };
  pending.add(job);
  if (!queued) queueFlush();
  return () => { pending.delete(job); };
}

/** An error of one component does not stop the measurements of the others. */
const guarded = (write: () => void) => () => {
  try { write(); } catch (error) { reportError(error); }
};

/** Coalesces measurements before paint, with one read phase followed by one write phase. */
export class LayoutController implements ReactiveController {
  private promise?: Promise<void>;
  private resolve?: () => void;
  private reject?: (error: unknown) => void;

  constructor(private host: ReactiveControllerHost & { isConnected: boolean }, private read: () => () => void) {
    host.addController(this);
  }

  get done(): Promise<void> {
    return this.promise ?? Promise.resolve();
  }

  request = () => {
    if (isServer || !this.host.isConnected || this.promise) return;
    this.promise = new Promise((resolve, reject) => {
      this.resolve = resolve;
      this.reject = reject;
    });
    pending.add(this);
    if (!queued) queueFlush();
  };

  /** Called by the shared queue, never by a component. */
  measure(): () => void {
    try {
      const apply = this.host.isConnected ? this.read() : () => {};
      return () => {
        try { apply(); this.finish(); } catch (error) { this.finish(error); }
      };
    } catch (error) {
      return () => this.finish(error);
    }
  }

  private finish(error?: unknown) {
    const resolve = this.resolve;
    const reject = this.reject;
    this.promise = undefined;
    this.resolve = undefined;
    this.reject = undefined;
    if (error === undefined) resolve?.();
    else reject?.(error);
  }

  hostDisconnected() {
    if (pending.delete(this)) this.finish();
  }
}

/** Reads the layout and returns what to write. */
export type LayoutRead = () => () => void;

const readers = new WeakMap<Element, Set<LayoutRead>>();
let sizes: ResizeObserver | undefined;

/**
 * Runs `read` after each change of the size of an element, before paint. All elements share one observer: it reads for
 * all elements that changed in a frame and then writes. With an observer for each element, each write makes the next
 * read calculate the layout again. Call `unwatchSize()` when the component disconnects.
 */
export function watchSize(el: Element, read: LayoutRead) {
  if (isServer) return;
  sizes ??= new ResizeObserver((entries) => {
    const jobs = new Set<LayoutRead>();
    for (const { target } of entries) for (const job of readers.get(target) ?? []) jobs.add(job);
    const writes = [...jobs].map((job) => job());
    for (const write of writes) write();
  });
  const known = readers.get(el);
  if (known) known.add(read);
  else readers.set(el, new Set([read]));
  sizes.observe(el);
}

export function unwatchSize(el: Element, read: LayoutRead) {
  const known = readers.get(el);
  if (!known?.delete(read) || known.size) return;
  readers.delete(el);
  sizes?.unobserve(el);
}
