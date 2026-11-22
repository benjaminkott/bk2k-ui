import { LitElement } from "lit";
import type { ToastTone } from "./bk-toast.js";
import "./bk-button.js";
import "./bk-toast.js";
export type { ToastTone } from "./bk-toast.js";
export interface ToastOptions {
    /** Colour and icon; default `neutral`. */
    tone?: ToastTone;
    /** Optional bold first line. */
    heading?: string;
    /** Milliseconds until it hides; 0 keeps it until dismissed. Default 5000 (8000 for danger). */
    duration?: number;
    /** One action button, e.g. Undo. Clicking it runs `onClick` and hides the toast. */
    action?: {
        label: string;
        onClick: () => void;
    };
    /** Custom icon name; `false` for none. */
    icon?: string | false;
}
interface ToastItem extends ToastOptions {
    id: number;
    message: string;
    leaving?: boolean;
}
/**
 * Shows toasts. Usually you never write this element: `toast()` creates one on first use.
 * Place your own `<bk-toaster>` to pick the position; `toast()` then uses it.
 *
 * The toaster is the behaviour: a live region in the top layer (popover, so toasts stay visible
 * above open dialogs), timers that pause while the pointer or focus is on the toasts, and one
 * overlay surface per toast. The content of each is a `<bk-toast>`, which can also be used inline.
 *
 * i18n keys: `notifications` (region name), plus `dismiss` of `<bk-toast>`.
 *
 * @csspart toast - Each toast's surface (around its `<bk-toast>`).
 * @cssprop --bk-toast-bg - Background (default --bk-layer-overlay-bg).
 * @cssprop --bk-toast-fg - Text colour (default --bk-text).
 * @cssprop --bk-toast-border - Border colour (default --bk-layer-overlay-border).
 * @cssprop --bk-toast-radius - Corner radius (default --bk-radius-lg).
 * @cssprop --bk-toast-shadow - Shadow (default --bk-layer-overlay-shadow).
 * @cssprop --bk-toast-padding - Padding of a toast's surface (default --bk-space-3, --bk-space-4 at the start).
 * @cssprop --bk-toaster-gap - Space between toasts (default --bk-space-2).
 * @cssprop --bk-toast-width - Width (default --bk-popup-width-lg).
 * @cssprop --bk-toaster-offset - Distance from the viewport edge (default --bk-space-4).
 * @cssprop --bk-toast-* - Content tokens of each `<bk-toast>` (fg, icon colour, inner gap).
 *
 * @tag bk-toaster
 */
export declare class BkToaster extends LitElement {
    static properties: {
        position: {
            reflect: boolean;
        };
        items: {
            state: boolean;
        };
    };
    /** `bottom-end` (default), `bottom-start`, `bottom-center`, `top-end`, `top-start`, `top-center`. */
    position: string;
    items: ToastItem[];
    /** Remaining time per toast; timers pause while the pointer or focus is on the toasts (WCAG 2.2.1). */
    private timers;
    private paused;
    private i18n;
    constructor();
    connectedCallback(): void;
    private pause;
    private resume;
    private arm;
    static styles: import("lit").CSSResult[];
    /** Shows a toast and returns a function that hides it. */
    show(message: string, options?: ToastOptions): () => void;
    /**
     * Screen readers only announce changes inside live regions that already exist, so the two
     * regions are rendered permanently and receive the text; the visible toasts are not live.
     */
    private announce;
    /** Hides one toast. */
    hide(id: number): void;
    render(): import("lit-html").TemplateResult<1>;
    private renderToasts;
}
/**
 * Shows a toast. Creates a `<bk-toaster>` on first use unless the page has one.
 * Returns a function that hides the toast early.
 *
 *   toast("Saved");
 *   toast("Could not save", { tone: "danger", action: { label: "Retry", onClick: save } });
 */
export declare function toast(message: string, options?: ToastOptions): () => void;
declare global {
    interface HTMLElementTagNameMap {
        "bk-toaster": BkToaster;
    }
}
//# sourceMappingURL=bk-toaster.d.ts.map