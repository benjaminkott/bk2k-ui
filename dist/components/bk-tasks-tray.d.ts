import { BkElement } from "../internal/element.js";
import "./bk-icon.js";
import "./bk-scroll.js";
import "./bk-surface.js";
import "../icons/set/chevron-down.js";
/**
 * The jobs of an app that run while the user works: renders, uploads, exports. A small box in the corner of the page says how far
 * the whole is. A click opens the list of the jobs above it, a second click folds it again. The box itself stays in its place.
 *
 * ```html
 * <bk-float>
 *   <bk-tasks-tray heading="Rendering 13 scenes" summary="Scene 4 · 2 failed" persist-key="renders">
 *     <bk-progress slot="progress" size="sm" hide-label label="All scenes" value="420" max="1300" running></bk-progress>
 *     <bk-tasks label="Scenes" divided>…</bk-tasks>
 *   </bk-tasks-tray>
 * </bk-float>
 * ```
 *
 * - `heading` and `summary` always show, and so does the `progress` slot: put one bar for the whole there. Write in the summary what
 *   the user must know with the list closed: how many wait, how many failed.
 * - The list scrolls in its box (`--bk-tasks-tray-max-height`). Put the job that runs first and the finished jobs last.
 * - `tone="danger"` or `tone="attention"` marks a tray with a job that needs the user.
 * - The element does not place itself: put it in a `<bk-float>`. Toasts come in the same corner, so give the
 *   `<bk-toast-group>` another `position` in an app with a tray. A modal dialog covers the tray.
 * - When all is ready, set `tone="success"` and put a button "Open" in `actions`. Remove the element when the user has seen it.
 *
 * - `variant="pill"` is a pill while it is closed: put a `<bk-progress variant="ring" hide-label>` in `start` and a few words in `summary`.
 *
 * With `persist-key` the element saves the open state that the user chose in the app state (entry `tasks-tray:<persist-key>`, see
 * `<bk-app-state>`).
 *
 * @tag bk-tasks-tray
 * @slot - The jobs: one `<bk-tasks>`, or several under small headings. Without jobs the tray has nothing to open and shows no button.
 * @slot progress - The progress of the whole along the bottom edge: a `<bk-progress size="sm" hide-label>`.
 * @slot start - Before the heading: an `<img>` of the job that runs, an icon or a `<bk-status-dot>`.
 * @slot actions - Buttons at the end of the header, for example "Cancel all".
 * @slot footer - A row under the list, for example a link to all jobs.
 * @csspart base - The surface.
 * @csspart button - The button with the heading that opens the list.
 * @csspart summary - The text under the heading.
 * @csspart list - The scrolling list.
 * @cssprop --bk-tasks-tray-width - Width (default --bk-popup-width-md, at most the width of the page).
 * @cssprop --bk-tasks-tray-max-height - Height of the list before it scrolls (default 50dvh).
 * @cssprop --bk-tasks-tray-padding - Padding of the header and the list (default --bk-space-3).
 * @fires {ToggleEvent} toggle - The user opens or closes the list (`oldState` / `newState`: "open" | "closed"). It does not bubble.
 * @keyboard Enter, Space - Opens or closes the list.
 * @a11y The heading and the summary are a button with `aria-expanded` that controls the list. Without jobs and without a footer they are plain text. The element is no live region: each `<bk-tasks-item>` announces the end of its job.
 */
export declare class BkTasksTray extends BkElement {
    static shadowRootOptions: ShadowRootInit;
    static properties: {
        heading: {};
        summary: {};
        open: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        tone: {
            reflect: boolean;
            useDefault: boolean;
        };
        variant: {
            reflect: boolean;
            useDefault: boolean;
        };
        persistKey: {
            attribute: string;
        };
    };
    /** What the jobs are, with their number: "Rendering 13 scenes". It is the start of the name of the button. */
    heading: string;
    /** The state of the whole in a few words: "Scene 4 · 2 failed". */
    summary: string;
    /** Shows the list. */
    open: boolean;
    /** `neutral` (default), `success` when all jobs are ready, or a tone for a tray that needs the user. */
    tone: "neutral" | "success" | "warning" | "danger" | "attention";
    /** `box` (default), or `pill`: closed, it is a pill with the `start` slot and the `summary`; open, its rows are flatter. */
    variant: "box" | "pill";
    /** Remembers `open` in the app state (entry `tasks-tray:<persist-key>`). */
    persistKey: string | undefined;
    private slots;
    /** `open` as the markup sets it. The element returns to this value when the app removes the stored entry. */
    private authored?;
    private stored;
    constructor();
    static styles: import("lit").CSSResult[];
    /** Opens or closes the list (default: toggles) as the user does. It saves the state and fires `toggle`. */
    toggle(open?: boolean): void;
    render(): import("lit-html").TemplateResult<1>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-tasks-tray": BkTasksTray;
    }
}
//# sourceMappingURL=bk-tasks-tray.d.ts.map