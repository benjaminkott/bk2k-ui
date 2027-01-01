import type { ReactiveController, ReactiveControllerHost } from "lit";
/**
 * Turns a state that can be short (a button waits for a save, a region reloads) into a visual that
 * does not flicker: the visual shows only after `--bk-loading-delay` and, once shown, stays for
 * `--bk-loading-min`. A request that ends before the delay never shows anything. Set both tokens to 0
 * to turn this off.
 *
 * The real state stays the owner's: `aria-busy`, `disabled` and the like follow `active`, never `visible`.
 *
 * ```ts
 * private loader = new LoadingController(this);
 * protected willUpdate(changed) { if (changed.has("loading")) this.loader.set(this.loading); }
 * render() { return this.loader.visible ? spinner : nothing; }
 * ```
 */
export declare class LoadingController implements ReactiveController {
    private host;
    /** The real state (what the owner asked for). */
    active: boolean;
    /** Whether the visual shows now. */
    visible: boolean;
    private shownAt;
    private timer;
    private times;
    /** Takes this element out of the queue of the next frame. */
    private leave?;
    constructor(host: ReactiveControllerHost & HTMLElement);
    /** Sets the real state; the visual follows with the delay and the minimum time. Call it from `willUpdate()`. */
    set(active: boolean): void;
    private stop;
    hostDisconnected(): void;
    hostConnected(): void;
    private show;
}
type Times = {
    delay: number;
    min: number;
};
/** `--bk-loading-delay` and `--bk-loading-min` of an element, in milliseconds (200 and 400 when the tokens are missing). */
export declare function readLoadingTimes(el: HTMLElement): Times;
export {};
//# sourceMappingURL=loading.d.ts.map