/** The loader of each element that a component loads late, by tag. */
export type LateParts = Readonly<Record<string, () => Promise<unknown>>>;
/**
 * The elements of one optional feature. `start()` loads them once and returns the promise while the load
 * runs. After the load, and on the server, it returns undefined: the caller can go on at once.
 * An element that is defined already does not load again.
 */
export declare class LateLoad {
    private parts;
    /** True when the modules are loaded. The server never loads them: it renders no optional part. */
    loaded: boolean;
    private promise?;
    private readonly tags;
    constructor(parts: LateParts, ...tags: string[]);
    start(): Promise<void> | undefined;
    private load;
}
/** One promise for the loads that run, or undefined when no load runs. */
export declare function lateLoads(...loads: (Promise<void> | undefined | false | null | 0 | "")[]): Promise<unknown> | undefined;
//# sourceMappingURL=late.d.ts.map