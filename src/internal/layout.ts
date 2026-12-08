import { isServer, type ReactiveController, type ReactiveControllerHost } from "lit";

const pending = new Set<LayoutController>();
let frame = 0;

/** Read every queued layout before any component writes its measured state. */
function flush() {
  frame = 0;
  const jobs = [...pending];
  pending.clear();
  const writes = jobs.map((job) => job.measure());
  for (const write of writes) write();
}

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
    if (!frame) frame = requestAnimationFrame(flush);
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
