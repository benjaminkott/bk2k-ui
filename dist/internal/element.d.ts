import { LitElement } from "lit";
/**
 * The base of each element of the library. It has the two things that depend on the time of an update, so no element
 * writes them itself: which parts must load before the element renders, and when `updateComplete` is complete.
 */
export declare class BkElement extends LitElement {
    /**
     * The load of the optional parts that the next render needs (`LateLoad.start()`, `lateLoads()`). The element renders
     * after it. Use it for a part that takes room or gets the focus. A part that can appear later loads in `willUpdate`.
     */
    protected renderParts?(): Promise<unknown> | undefined;
    /**
     * What `updateComplete` waits for after the render: a late part, a measurement (`LayoutController.done`), a nested
     * element. When this work asks for another update, `updateComplete` waits for that update too.
     */
    protected settling?(): unknown;
    /** The load of the texts in the language of the element. `LocalizeController` sets it. */
    languageLoad?: () => Promise<unknown> | undefined;
    protected scheduleUpdate(): void | Promise<unknown>;
    protected getUpdateComplete(): Promise<boolean>;
    /** The end of the render alone, for work that is itself a part of `settling`. */
    protected renderDone(): Promise<boolean>;
    private settled;
}
//# sourceMappingURL=element.d.ts.map