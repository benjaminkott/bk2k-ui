import { LitElement } from "lit";
export type DropEffect = "move" | "copy" | "link";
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
 * `Files` for files). Without `accept`, it accepts every drag. A drag of another type passes
 * through: the content under it (a list that sorts its own items) still receives it. For an accepted
 * drag, it allows the drop with `effect` and stops the own handling of the browser (opening a dropped
 * file). The `drop` event is the native event. Read the data from `event.dataTransfer`.
 * A `disabled` target refuses an accepted drag: the pointer shows no drop, and the browser does not open a
 * dropped file in the tab.
 *
 * Dragging needs a pointer. Also give the same action a keyboard path (a menu item, a button).
 *
 * The component sets the state `:state(receiving)` while an accepted drag is over it.
 *
 * @slot - The content that receives the drop.
 * @cssprop --bk-drop-target-color - Outline while an accepted drag is over it (default --bk-accent-solid).
 * @cssprop --bk-drop-target-width - Thickness of the outline (default 2px).
 * @cssprop --bk-drop-target-offset - Distance of the outline from the content (default --bk-focus-offset).
 * @cssprop --bk-drop-target-radius - Corner radius of the outline (default --bk-radius-container, else --bk-radius-lg).
 * @fires {DragEvent} drop - The native event. The element fires it when the user drops an accepted drag on it.
 *
 * @tag bk-drop-target
 */
export declare class BkDropTarget extends LitElement {
    static properties: {
        accept: {};
        effect: {};
        disabled: {
            type: BooleanConstructor;
            reflect: boolean;
        };
    };
    /** Data types that it accepts, separated by commas or spaces (`Files` for files). Empty: every drag. */
    accept: string;
    /** The drop effect that it allows. The pointer shows it: `move` (default), `copy` or `link`. */
    effect: DropEffect;
    /** Accepts no drop. */
    disabled: boolean;
    private internals;
    /** Number of enters minus leaves. `dragenter` and `dragleave` also fire for each element inside. */
    private depth;
    constructor();
    static styles: import("lit").CSSResult[];
    /** True if this drag has a type that the element accepts, also while it is disabled. */
    private acceptsType;
    /** True if this drag has a type that the element accepts and the element is enabled. */
    private takes;
    /** A disabled target refuses an accepted drag, so the browser does not open a dropped file in the tab. */
    private refuse;
    private set receiving(value);
    private onEnter;
    private onOver;
    private onLeave;
    private onDrop;
    protected updated(): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-drop-target": BkDropTarget;
    }
}
//# sourceMappingURL=bk-drop-target.d.ts.map