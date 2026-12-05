import { isServer } from "lit";
import { lateTags, warnedTags } from "./define.js";

// Late loading of optional parts.
//
// A component that uses other elements only for an optional feature (a filter popover, a selection
// checkbox, the drawer of a phone) loads them with a dynamic `import()` when the feature is in use.
// An app that does not use the feature does not load their code. Icons stay static imports: an element
// of the library draws its icons in the first paint and on the server.
//
// The `import()` calls are in a module of their own in internal/late/. The component imports it as
// `#bk/internal/late/<name>.js`. With the condition `bk-static` (a bundle without code splitting, USAGE.md), the
// package resolves that name to internal/late/static.js, which loads nothing. Then the app imports the elements
// of the features that it uses. A feature whose element no code defines shows a warning.

/** The loader of each element that a component loads late, by tag. */
export type LateParts = Readonly<Record<string, () => Promise<unknown>>>;

/**
 * The elements of one optional feature. `start()` loads them once and returns the promise while the load
 * runs. After the load, and on the server, it returns undefined: the caller can go on at once.
 * An element that is defined already does not load again.
 */
export class LateLoad {
  /** True when the modules are loaded. The server never loads them: it renders no optional part. */
  loaded = isServer;
  private promise?: Promise<void>;
  private readonly tags: string[];

  constructor(private parts: LateParts, ...tags: string[]) {
    this.tags = tags;
    // The check of define() shows no warning for an element that this load can supply. With `bk-static` no loader exists.
    for (const tag of tags) if (parts[tag]) lateTags.add(tag);
  }

  start(): Promise<void> | undefined {
    if (this.loaded) return undefined;
    this.promise ??= Promise.all(this.tags.map((tag) => this.load(tag))).then(
      () => { this.loaded = true; },
      (error: unknown) => { this.loaded = true; console.error(error); },
    );
    return this.promise;
  }

  private load(tag: string): Promise<unknown> | undefined {
    if (customElements.get(tag)) return undefined;
    const load = this.parts[tag];
    if (load) return load();
    // A bundle with the condition `bk-static` loads no element late: the app imports it.
    // The check of define() shows no second warning for the same tag.
    if (!warnedTags.has(tag)) {
      warnedTags.add(tag);
      console.warn(`@bk2k/ui: a feature needs <${tag}>, but no code defines it. Add: import "@bk2k/ui/${tag}.js";`);
    }
    return undefined;
  }
}

/** One promise for the loads that run, or undefined when no load runs. */
export function lateLoads(...loads: (Promise<void> | undefined | false | null | 0 | "")[]): Promise<unknown> | undefined {
  const running = loads.filter((l): l is Promise<void> => !!l);
  return running.length ? Promise.all(running) : undefined;
}
