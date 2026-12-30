import type { ReactiveController, ReactiveElement } from "lit";
/** The zoom levels of a click in an `immersive` picture (factors of the fitted size). After the last one, a click fits the picture. */
export declare const CLICK_STEPS: number[];
/** The zoom of the next click in an `immersive` picture: the next level of `CLICK_STEPS`, else 0 (fit the picture). */
export declare function nextClickZoom(zoom: number): number;
/** The roles and elements that use the keys themselves: the keys of a surrounding dialog skip them. */
export declare const OWN_KEYS = "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role~=textbox], [role~=searchbox], [role~=combobox], [role~=spinbutton], [role~=slider], [role~=listbox], [role~=menu], [role~=menubar], [role~=radiogroup], [role~=tablist], [role~=tree], [role~=grid], [role~=treegrid]";
/** True when an element on `path` before `stop` uses the key itself (a field or a widget with keys). */
export declare function usesKeys(path: EventTarget[], stop: EventTarget | null): boolean;
/**
 * The keys of a surrounding dialog for an `immersive` element. While `active` is true, the controller listens to
 * `keydown` on the nearest dialog around the host (`<dialog>`, `<bk-dialog>` or `role="dialog"`, also across shadow
 * roots) and passes a key to `onKey`. It skips a key inside the host (the host handles it itself), a key that a
 * handler already used (`preventDefault()`) and a key of a field or a widget that uses the key itself.
 */
export declare class DialogKeys implements ReactiveController {
    private scope;
    private readonly host;
    private readonly active;
    private readonly onKey;
    constructor(host: ReactiveElement, active: () => boolean, onKey: (e: KeyboardEvent) => void);
    hostConnected(): void;
    hostDisconnected(): void;
    /** Finds the dialog again. Call it in `updated()` when the condition of `active` changes. */
    bind(): void;
    private unbind;
    private handle;
}
//# sourceMappingURL=immersive.d.ts.map