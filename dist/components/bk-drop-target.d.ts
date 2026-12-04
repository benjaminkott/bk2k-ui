import { LitElement } from "lit";
export type DropEffect = "move" | "copy" | "link";
/**
 * A place to drop something dragged in: a card onto a column, an item onto a group, a file
 * onto a page. Behaviour only: it wraps any content, and while a drag that it accepts is over
 * it, it draws a dashed outline around that content.
 *
 * ```html
 * <bk-drop-target accept="application/x-card" @drop=${(e) => add(e.dataTransfer.getData("application/x-card"))}>
 *   <bk-sortable orientation="grid">…</bk-sortable>
 * </bk-drop-target>
 * ```
 *
 * `accept` lists the data types it takes (`DataTransfer.types`, separated by commas or spaces;
 * `Files` for files). Without `accept` it takes every drag. A drag of another type passes
 * through: the content under it (a list that sorts its own items) still gets it. For an accepted
 * drag it allows the drop with `effect` and stops the browser's own handling (opening a dropped
 * file). The `drop` event is the native one: read the data from `event.dataTransfer`.
 *
 * Dragging needs a pointer. Give the same action a keyboard path too (a menu item, a button).
 *
 * The component sets the state `:state(receiving)` while an accepted drag is over it.
 *
 * @slot - The content that takes the drop.
 * @cssprop --bk-drop-target-color - Outline while an accepted drag is over it (default --bk-accent-solid).
 * @cssprop --bk-drop-target-width - Thickness of the outline (default 2px).
 * @cssprop --bk-drop-target-offset - Distance of the outline from the content (default --bk-focus-offset).
 * @cssprop --bk-drop-target-radius - Corner radius of the outline (default --bk-radius-container, else --bk-radius-lg).
 * @fires {DragEvent} drop - The native event, when an accepted drag is dropped on it.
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
    /** Data types it takes, separated by commas or spaces (`Files` for files). Empty: every drag. */
    accept: string;
    /** The drop effect it allows, shown by the pointer: `move` (default), `copy` or `link`. */
    effect: DropEffect;
    /** Takes no drop. */
    disabled: boolean;
    private internals;
    /** Enters minus leaves: dragenter and dragleave also fire for each element inside. */
    private depth;
    constructor();
    static styles: import("lit").CSSResult[];
    /** True if this drag carries a type it takes. */
    private takes;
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