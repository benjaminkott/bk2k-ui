/**
 * The modules of one optional feature. `start()` loads them once and returns the promise while the load
 * runs. After the load, and on the server, it returns undefined: the caller can go on at once.
 */
export declare class LateLoad {
    private load;
    /** True when the modules are loaded. The server never loads them: it renders no optional part. */
    loaded: boolean;
    private promise?;
    constructor(load: () => Promise<unknown>);
    start(): Promise<void> | undefined;
}
/** One promise for the loads that run, or undefined when no load runs. */
export declare function lateLoads(...loads: (Promise<void> | undefined | false | null | 0 | "")[]): Promise<unknown> | undefined;
//# sourceMappingURL=late.d.ts.map