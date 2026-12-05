import { isServer } from "lit";

// Late loading of optional parts.
//
// A component that uses other elements only for an optional feature (a filter popover, a selection
// checkbox, the drawer of a phone) loads them with a dynamic `import()` when the feature is in use.
// An app that does not use the feature does not load their code. Icons stay static imports: an element
// of the library draws its icons in the first paint and on the server.

/**
 * The modules of one optional feature. `start()` loads them once and returns the promise while the load
 * runs. After the load, and on the server, it returns undefined: the caller can go on at once.
 */
export class LateLoad {
  /** True when the modules are loaded. The server never loads them: it renders no optional part. */
  loaded = isServer;
  private promise?: Promise<void>;

  constructor(private load: () => Promise<unknown>) {}

  start(): Promise<void> | undefined {
    if (this.loaded) return undefined;
    this.promise ??= this.load().then(
      () => { this.loaded = true; },
      (error: unknown) => { this.loaded = true; console.error(error); },
    );
    return this.promise;
  }
}

/** One promise for the loads that run, or undefined when no load runs. */
export function lateLoads(...loads: (Promise<void> | undefined | false | null | 0 | "")[]): Promise<unknown> | undefined {
  const running = loads.filter((l): l is Promise<void> => !!l);
  return running.length ? Promise.all(running) : undefined;
}
