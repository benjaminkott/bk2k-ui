import { nothing, type ReactiveController, type ReactiveControllerHost } from "lit";
import type { LocalizeController } from "../i18n.js";
import "../components/bk-spinner.js";
import "#bk/i18n/parts/en/internal/busy.js";
import "#bk/i18n/parts/de/internal/busy.js";
import "#bk/i18n/parts/load/internal/busy.js";
/** What a component needs for `busy`: the two properties and the host of the controller. */
export type BusyHost = ReactiveControllerHost & HTMLElement & {
    busy: boolean;
    busyLabel: string | undefined;
};
/**
 * `busy` on a region (card, panel, pane): the content stays, but a veil and a spinner cover it and the user cannot use it
 * while it reloads. Shared by `bk-card`, `bk-panel` and `bk-pane`.
 *
 * - `aria-busy` (through the ElementInternals of the host) follows `busy` at once. The host gets no attribute.
 * - The veil, the inert content and the announcement follow after `--bk-loading-delay` and stay
 *   `--bk-loading-min` (see `LoadingController`), so a fast reload does not flash.
 * - Focus inside the region moves to the region itself when the content turns inert.
 * - The component announces the text once, politely, through the shared live region (the content is inert and hidden from assistive technology).
 *
 * The component binds `?inert=${busy.inert}` to each content element and renders `busy.veil()` last.
 */
export declare class BusyController implements ReactiveController {
    private host;
    private i18n;
    private internals;
    private loader;
    private wasVisible;
    private ownTabindex;
    constructor(host: BusyHost, i18n: LocalizeController, internals: ElementInternals);
    /** The content is inert (and the veil shows). */
    get inert(): boolean;
    hostUpdate(): void;
    hostDisconnected(): void;
    private release;
    /** The veil with the spinner; render it as the last child of the positioned box. */
    veil(): typeof nothing | import("lit-html").TemplateResult<1>;
}
/** Styles of the veil. The box that renders it is `position: relative`. */
export declare const busyStyles: import("lit").CSSResult;
//# sourceMappingURL=busy.d.ts.map