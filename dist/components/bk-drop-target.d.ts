import { BkElement } from "../internal/element.js";
export type DropEffect = "move" | "copy" | "link";
/** Where a drop target receives a drag: on its own content, or on the whole page with an overlay. */
export type DropTargetScope = "self" | "page";
/**
 * The name of the custom state that marks a data type over a drop target: `receiving-` and the type in lower case,
 * with each character that is not a letter, a digit or a hyphen replaced by a hyphen.
 * `application/x-card` → `receiving-application-x-card`, `Files` → `receiving-files`.
 */
export declare function receivingState(type: string): string;
/**
 * A place to drop something that the user drags: a card onto a column, an item onto a group, a file
 * onto a page. It is behaviour only. It wraps any content, and while a drag that it accepts is over
 * it, it draws a dashed outline around that content.
 *
 * ```html
 * <bk-drop-target accept="application/x-card" @drop=${(e) => add(e.dataTransfer.getData("application/x-card"))}>
 *   <bk-sortable orientation="grid">…</bk-sortable>
 * </bk-drop-target>
 * ```
 *
 * `accept` lists the data types that it accepts (`DataTransfer.types`, separated by commas or spaces;
 * `Files` for files). The comparison ignores case: a browser gives the types of `setData()` in lower case. Without
 * `accept`, it accepts every drag. A drag of another type passes through: the content under it (a list that sorts
 * its own items) still receives it. For an accepted drag, it allows the drop with `effect` and stops the own handling
 * of the browser (opening a dropped file). The `drop` event is the native event. Read the data from `event.dataTransfer`.
 * A `disabled` target refuses an accepted drag: the pointer shows no drop, and the browser does not open a
 * dropped file in the tab.
 *
 * **Which type.** While an accepted drag is over it, the target has `:state(receiving)`. It also has one state for
 * each accepted type of the drag (`receivingState()` makes the name): `:state(receiving-application-x-card)`,
 * `:state(receiving-files)`. So one target can show an item and a group that the user drags over it in two ways.
 * `receivingTypes` contains the same types. To refuse one type for a moment (a group over itself), remove it from `accept`.
 *
 * ```css
 * bk-drop-target:state(receiving-application-x-group) { --bk-drop-target-color: var(--bk-info-solid); }
 * ```
 *
 * **The whole page.** With `scope="page"` the target receives an accepted drag anywhere on the page. It takes
 * no space. While the drag is over the page, it shows its content in an overlay over the page, and a drop
 * anywhere fires `drop` on the target. Use it to drop files on the page of a document:
 *
 * ```html
 * <bk-drop-target scope="page" accept="Files" @drop=${upload}>Drop the files to upload a new revision.</bk-drop-target>
 * ```
 *
 * The overlay covers the page, also frames and other drop targets. Set `disabled` while a dialog with its own drop
 * zone is open. The overlay goes away when the drag leaves the window, when the user drops or presses Escape,
 * and when the drag ends somewhere else.
 *
 * Dragging needs a pointer. Also give the same action a keyboard path (a menu item, a button).
 *
 * @slot - The content that receives the drop. With `scope="page"`: the content of the overlay.
 * @csspart overlay - With `scope="page"`: the layer over the page.
 * @csspart panel - With `scope="page"`: the frame in the middle of the overlay that contains the content.
 * @cssprop --bk-drop-target-color - Outline while an accepted drag is over it, and the frame of the panel (default --bk-accent-solid).
 * @cssprop --bk-drop-target-width - Thickness of the outline and of the frame of the panel (default 2px).
 * @cssprop --bk-drop-target-offset - Distance of the outline from the content (default --bk-focus-offset).
 * @cssprop --bk-drop-target-radius - Corner radius of the outline (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-drop-target-overlay-bg - Background of the overlay of `scope="page"` (default --bk-scrim).
 * @cssprop --bk-drop-target-overlay-blur - Backdrop filter of the overlay (default --bk-blur-scrim).
 * @cssprop --bk-drop-target-panel-bg - Background of the panel (default --bk-layer-modal-bg).
 * @cssprop --bk-drop-target-panel-fg - Text colour of the panel (default --bk-text).
 * @cssprop --bk-drop-target-panel-padding - Padding of the panel (default --bk-space-8).
 * @cssprop --bk-drop-target-panel-radius - Corner radius of the panel (default --bk-radius-container, else --bk-radius-lg).
 * @cssprop --bk-drop-target-panel-shadow - Shadow of the panel (default --bk-layer-modal-shadow).
 * @cssprop --bk-drop-target-panel-font-size - Text size in the panel (default --bk-text-lg).
 * @fires {DragEvent} drop - The native event. The element fires it when the user drops an accepted drag on it (with `scope="page"`: anywhere on the page).
 * @keyboard Escape - Ends the drag: the outline and the overlay go away.
 * @a11y Behaviour only: it adds no role. Dragging needs a pointer, so the app gives the same action a keyboard path. The overlay of `scope="page"` is a visual hint while the pointer drags.
 *
 * @tag bk-drop-target
 */
export declare class BkDropTarget extends BkElement {
    static properties: {
        accept: {};
        effect: {};
        scope: {
            reflect: boolean;
            useDefault: boolean;
        };
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Data types that it accepts, separated by commas or spaces (`Files` for files). Empty: every drag. */
    accept: string;
    /** The drop effect that it allows. The pointer shows it: `move` (default), `copy` or `link`. */
    effect: DropEffect;
    /** `self` (default): a drag over the content. `page`: a drag anywhere on the page, with the content as an overlay. */
    scope: DropTargetScope;
    /** Accepts no drop. */
    disabled: boolean;
    private internals;
    /** Number of enters minus leaves. `dragenter` and `dragleave` also fire for each element inside. */
    private depth;
    /** The accepted types of the drag that is over the target now. */
    private types;
    /** Ends a drag that sends no more `dragover` (it left through a frame, the user pressed Escape). */
    private stale;
    constructor();
    static styles: import("lit").CSSResult[];
    private get page();
    /** The accepted types of this drag (all its types without `accept`), also while the target is disabled. */
    private matched;
    /** True if this drag has a type that the element accepts, also while it is disabled. */
    private acceptsType;
    /** True if this drag has a type that the element accepts and the element is enabled. */
    private takes;
    /** A disabled target refuses an accepted drag, so the browser does not open a dropped file in the tab. */
    private refuse;
    /** The accepted types of the drag over the target now (empty without a drag). Each one also has a custom state, see `receivingState()`. */
    get receivingTypes(): readonly string[];
    /** Shows the drag of `types` over the target, or no drag (`null`). */
    private receive;
    /** Ends the drag: no state, no overlay. */
    private end;
    private onKey;
    /** While a drag is over the target: it ends with a drop or a `dragend` anywhere, Escape, or no more `dragover`. */
    private session;
    private listening;
    /** A drop somewhere else ends the drag here. The own drop ends it in `onDrop`, after the app has the event. */
    private onAnyDrop;
    private onEnter;
    private onOver;
    private onLeave;
    private onDrop;
    private onPageEnter;
    private onPageOver;
    private onPageLeave;
    /**
     * A drop on the page. The overlay covers the page, so the drop is on the overlay, and the native event reaches the
     * target (`onDrop`). A drop that misses the overlay goes to the target as a new `drop` event with the same data.
     */
    private onPageDrop;
    private pageOn;
    /** Connects the listeners of the page while `scope="page"` and connected. */
    private listenPage;
    connectedCallback(): void;
    disconnectedCallback(): void;
    protected updated(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-drop-target": BkDropTarget;
    }
}
//# sourceMappingURL=bk-drop-target.d.ts.map