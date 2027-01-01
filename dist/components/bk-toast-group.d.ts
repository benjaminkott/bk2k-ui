import { type PropertyValues } from "lit";
import { BkElement } from "../internal/element.js";
import type { ButtonVariant } from "./bk-button.js";
import type { ToastTone } from "./bk-toast.js";
import "./bk-button.js";
import "./bk-spinner.js";
import "./bk-toast.js";
import "../icons/set/notifications.js";
import "#bk/i18n/parts/en/components/bk-toast-group.js";
import "#bk/i18n/parts/de/components/bk-toast-group.js";
export type { ToastTone } from "./bk-toast.js";
export interface ToastAction {
    /** Text of the button. */
    label: string;
    /** Runs on click; the toast then hides. */
    onClick: () => void;
    /** Visual weight of the button, as `variant` of `<bk-button>`; default `ghost`. */
    variant?: ButtonVariant;
}
export interface ToastOptions {
    /** Colour and icon; default `neutral`. */
    tone?: ToastTone;
    /** Optional bold first line. */
    heading?: string;
    /** Milliseconds until it hides; 0 keeps it until dismissed. Default 5000 (8000 for danger); 0 for a toast with actions or `loading`, so keyboard users have time to reach it (WCAG 2.2.1). */
    duration?: number;
    /** One action button, for example Undo. Clicking it runs `onClick` and hides the toast. */
    action?: ToastAction;
    /**
     * Several action buttons, for example "Restart now" and "Do not restart". Each runs its `onClick` and hides the toast.
     * With `action`, the button of `action` is first.
     */
    actions?: ToastAction[];
    /**
     * `false`: no close button, and a swipe does not dismiss the toast. Use it only for a toast with actions, or for one
     * that the app closes itself: the user has no other way to hide it. Default true.
     */
    dismissible?: boolean;
    /** Custom icon name; `false` for none. */
    icon?: string | false;
    /** Shows a spinner in place of the icon and keeps the toast until the app updates or closes it (`duration` defaults to 0). */
    loading?: boolean;
    /**
     * The progress of a task, 0 to 1, as a bar along the bottom edge, with a spinner as the icon. `null` shows a bar whose length is not known yet. The toast stays
     * until the app updates or closes it, as with `loading`. Move the bar with `progress()` of the handle.
     */
    progress?: number | null;
    /**
     * Shows a new toast also when an equal toast shows. By default (false), a toast with the message, the tone, the
     * heading and the action labels of a toast that shows replaces that toast: its timer starts again, and the group
     * announces it again. A toast with `loading` or `progress` is never equal to another toast.
     */
    duplicate?: boolean;
}
/** The options of `update()`. */
export interface ToastUpdateOptions extends ToastOptions {
    /**
     * Changes the toast without an announcement, for example a countdown in the text. The timer of the toast does not
     * start again; only `duration` sets a new one. The focus and the buttons stay.
     */
    silent?: boolean;
}
/**
 * What `toast()` returns. Call it to hide the toast (as before); `update()` changes it in place;
 * `close()` hides it like the call. `id` is the number for `toaster.hide(id)`.
 */
export interface ToastHandle {
    (): void;
    readonly id: number;
    /**
     * Changes the message and merges `options` into the toast. The component announces the new text once, unless
     * `silent` is set. An omitted `duration` restarts the default for the new tone (not with `silent`). `action`, `actions`,
     * `loading` and `progress` end with an update that does not set them again.
     */
    update(message: string, options?: ToastUpdateOptions): void;
    /**
     * Moves the bar of the toast (0 to 1, `null`: not known) and, with `message`, changes its text. Everything else stays: the buttons,
     * the focus, the timer. The group does not announce it. Do nothing else for each report of a server.
     */
    progress(value: number | null, message?: string): void;
    /** Hides the toast. */
    close(): void;
}
export interface ToastPromiseMessages<T> {
    /** Shown while the promise is pending (with a spinner). */
    loading: string;
    /** Shown when it resolves. A function receives the result. */
    success: string | ((result: T) => string);
    /** Shown when it rejects. A function receives the error. */
    error: string | ((error: unknown) => string);
}
/**
 * Shows toasts. Usually you do not write this element: `toast()` creates one on first use.
 * Add your own `<bk-toast-group>` to choose the position. `toast()` then uses it.
 *
 * The toaster is the behaviour: a live region in the top layer (popover, so toasts stay visible
 * above open dialogs), timers that pause while the pointer or the focus is on the toasts, and one
 * overlay surface per toast. While a modal dialog is open, everything outside it is inert. The
 * toaster then moves into the dialog and returns to its place when the dialog closes, so toasts stay
 * operable and announced. This also applies to a `<bk-dialog>` or `<bk-drawer>` in a shadow root (the navigation
 * drawer of `<bk-shell-app>`), and to toasts that show already when the dialog opens. The content of each toast is a `<bk-toast>`, which you can also use inline.
 *
 * A toast can change after it shows: `toast()` returns a handle whose `update()` replaces the message, the tone
 * and the heading in place (a pending save turns into "Saved"). The toaster announces each update once, politely
 * (danger: assertively). `toast.promise()` handles a promise in this way.
 *
 * A task that takes long shows its progress: `toast("Exporting", { progress: 0 })`, then `handle.progress(0.4)` for each report. The bar
 * moves evenly between the reports. End it with `update()`: "Exported", with the tone `success`. For several tasks at once, show
 * one toast for the whole or a `<bk-tasks-tray>`, not one toast for each task.
 *
 * `stacked` folds several toasts into a deck: the newest is in front, and older toasts show a little behind it. The deck opens
 * while the pointer or the focus is on it (so each toast is reachable and the timers wait). On a touch screen a swipe
 * toward the edge dismisses a toast; the close button stays as the alternative. Timers also wait while the tab is hidden.
 * Each toast that closes fires `close` on its `<bk-toast>` (does not bubble).
 *
 * The group avoids the screen edge, the notch and the on-screen keyboard (`--bk-safe-*`, `--bk-keyboard-inset`).
 *
 * A toast can have several actions (`actions`), for example an announcement with "Restart now" and "Do not restart".
 * It stays until the user decides. For a countdown in the text, call `update()` with `silent: true` and the same
 * `actions`: the group does not announce each second, and the buttons stay. Announce an important step with an update
 * without `silent`.
 *
 * An announcement that the user must answer has no close button with `dismissible: false`. A press on a button of a
 * toast does not take the focus from the field where the user types.
 *
 * When a toast hides or loses its buttons while one of them has the focus, the group gives the focus back to the element
 * that had it before the toasts.
 *
 * A toast that is equal to a toast that shows (the same message, tone, heading and action labels) does not show a second
 * time. It replaces the toast that shows, whose timer starts again. So a repeated "Saved" or a repeated error stays
 * longer instead of a stack of copies. `toast()` returns the handle of that toast. The group announces the repeat
 * again, at most once in each second: a quick series of the same toast makes one more announcement, not one
 * for each toast. Set `duplicate: true` to show a toast as a new toast in all cases. A `loading` toast is never equal
 * to another toast.
 *
 * `max` (default 5) limits the toasts that show at the same time. When a new toast exceeds the limit, the group
 * dismisses the oldest toasts that hide on a timer. A toast that waits for the user (actions, `loading`,
 * `duration` 0) is not dismissed: the oldest of them wait behind a line "N more notifications", and each appears
 * when a toast before it closes.
 *
 * i18n keys: `notifications` (region name), `toastsMore` (the line of the toasts that wait), plus `dismiss` of `<bk-toast>`.
 *
 * @csspart toast - Each toast's surface (around its `<bk-toast>`).
 * @cssprop --bk-toast-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-toast-fg - Text colour (default --bk-text).
 * @cssprop --bk-toast-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-toast-radius - Corner radius (default --bk-radius-lg).
 * @cssprop --bk-toast-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-toast-padding - Padding of a toast's surface (default --bk-space-3, --bk-space-4 at the start).
 * @cssprop --bk-toast-group-gap - Space between toasts (default --bk-space-2).
 * @cssprop --bk-toast-width - Width (default --bk-popup-width-lg).
 * @cssprop --bk-toast-group-offset - Distance from the viewport edge (default --bk-space-4).
 * @cssprop --bk-toast-group-bottom - Height at the bottom edge that a fixed control of the app uses, for example a shutter button on a phone (default 0px). Toasts at the bottom stand above it. Set it on `:root`: the group of `toast()` is in the body.
 * @cssprop --bk-toast-stack-offset - With `stacked`: how far each older toast peeks out behind the one in front (default --bk-space-2).
 * @cssprop --bk-toast-stack-scale - With `stacked`: how much smaller each older toast is than the one in front (a number, default 0.05).
 * @cssprop --bk-toast-swipe-distance - Distance of a swipe that dismisses a toast (default --bk-space-16).
 * @cssprop --bk-toast-more-fg - Text colour of the line of the toasts that wait over `max` (default --bk-text-muted).
 * @csspart progress - The bar of a toast with `progress`.
 * @csspart more - The line of the toasts that wait over `max`.
 * @cssprop --bk-toast-* - Content tokens of each `<bk-toast>` (fg, icon colour, inner gap).
 *
 * @tag bk-toast-group
 * @a11y A polite live region (`status`) and an assertive one (`alert`) announce each toast once; a danger toast is assertive. The timers wait while the pointer or the focus is on the toasts, so each toast is reachable by keyboard. When a toast hides or loses its buttons while one of them has the focus, the focus goes back to the element that had it before. A `silent` update is not announced.
 */
export declare class BkToastGroup extends BkElement {
    static properties: {
        position: {
            reflect: boolean;
            useDefault: boolean;
        };
        stacked: {
            type: BooleanConstructor;
            reflect: boolean;
        };
        max: {
            type: NumberConstructor;
        };
        items: {
            state: boolean;
        };
    };
    /** `bottom-end` (default), `bottom-start`, `bottom-center`, `top-end`, `top-start`, `top-center`. */
    position: string;
    /** Folds several toasts into a deck (newest in front); it opens on hover and focus. */
    stacked: boolean;
    /** The most toasts that show at the same time (default 5). A new toast over it dismisses the oldest toasts with a timer; toasts without a timer wait. */
    max: number;
    /** The toasts that show now (not public: use `toast()` or `show()` to add one). */
    private items;
    /** Remaining time per toast; timers pause while the pointer or focus is on the toasts (WCAG 2.2.1). */
    private timers;
    /** Why the timers wait: the `pointer` or the `focus` is on the toasts, the user drags a toast (`swipe`), the tab is `hidden` (WCAG 2.2.1). */
    private holds;
    private stopKeyboard?;
    private stopModals?;
    /** Where the toaster sits while it is in a modal dialog: the way back. */
    private home?;
    private i18n;
    /** The last element outside the toasts that lost the focus. */
    private lastOutside?;
    /** The element that had the focus before it came to the toasts. */
    private returnTo?;
    /** The region name that the group set (not the app): it follows the language. */
    /** The role and the name of the region: an `aria-label` of the app has priority over it. */
    private internals;
    constructor();
    protected willUpdate(changed: PropertyValues): void;
    connectedCallback(): void;
    disconnectedCallback(): void;
    /** A modal opened or closed: the toasts go to the modal that is on top now, else back. */
    private followModals;
    /** Moves the toaster into the open modal dialog (inert outside it); moves it back when none is open. */
    private relocate;
    private restore;
    private hold;
    private release;
    private onPointerEnter;
    private onPointerLeave;
    private onFocusIn;
    /** The path has the element in a shadow root, which `relatedTarget` does not show. */
    private onDocumentFocusOut;
    private onFocusOut;
    private onVisibility;
    private arm;
    static styles: import("lit").CSSResult[];
    private defaultDuration;
    /**
     * Shows a toast and returns its handle: call it to hide the toast, or use `update()` and `close()`. A toast that is
     * equal to a toast that shows replaces it and returns its handle (see `duplicate`).
     */
    show(message: string, options?: ToastOptions): ToastHandle;
    /** Whether a toast that shows has the message, the tone, the heading and the action labels of a new toast. */
    private equal;
    /** All buttons of a toast: `action`, then `actions`. */
    private actionsOf;
    /** A repeat of a toast that shows: the new options, a new timer and one more announcement (see `duplicate`). */
    private repeatToast;
    private handle;
    private get cap();
    /** Over `max`: dismisses the oldest toasts that hide on a timer (not the new one). Toasts without a timer wait. */
    private limit;
    /** Changes a toast that shows: new message, merged options. Does nothing once it is hiding. */
    updateToast(id: number, message: string, options?: ToastUpdateOptions): void;
    private barEnded;
    private hasFocus;
    private giveBackFocus;
    /** A press on a button of a toast does not take the focus or the caret from the field where the user types. */
    private keepFocus;
    /** A click on an action. A toast that is hiding does not run it a second time. */
    private act;
    /**
     * Screen readers only announce changes inside live regions that already exist, so the two
     * regions always exist and receive the text; the visible toasts are not live.
     */
    private announce;
    /** The text of the last announcement and its time: a repeat of it waits for `REPEAT_GAP`. */
    private lastAnnounced;
    /** The announcements of repeats that wait for the end of `REPEAT_GAP`, by text. */
    private repeatTimers;
    /**
     * Announces a repeated toast again: a repeated error is news. A repeat in `REPEAT_GAP` after the same announcement
     * waits for the end of the gap, and all repeats in the gap make one announcement.
     */
    private announceRepeat;
    /** Hides one toast. */
    hide(id: number): void;
    protected renderParts(): Promise<void> | undefined;
    render(): import("lit-html").TemplateResult<1>;
    private renderToasts;
    private swipe?;
    /** The direction that dismisses: toward the edge the group sits at (+1 inline-end, -1 inline-start); 0 = both ways (centre). */
    private get swipeSide();
    private swipeStart;
    private swipeMove;
    private swipeEnd;
}
/**
 * Shows a toast. Creates a `<bk-toast-group>` on first use unless the page has one.
 * Returns a handle: call it (or `close()`) to hide the toast early, `update()` to change it.
 *
 *   toast("Saved");
 *   toast("Could not save", { tone: "danger", action: { label: "Retry", onClick: save } });
 *   const t = toast("Uploading", { loading: true });
 *   t.update("Uploaded", { tone: "success" });
 */
export declare function toast(message: string, options?: ToastOptions): ToastHandle;
export declare namespace toast {
    var promise: <T>(promise: Promise<T>, messages: ToastPromiseMessages<T>, options?: ToastOptions) => Promise<T>;
}
declare global {
    interface HTMLElementTagNameMap {
        "bk-toast-group": BkToastGroup;
    }
}
//# sourceMappingURL=bk-toast-group.d.ts.map