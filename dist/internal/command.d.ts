/**
 * Invoker commands (`<button commandfor="id" command="show-modal">`) for the overlay elements.
 *
 * Browsers with the Invoker Commands API fire a `command` event at the element named by
 * `commandfor`. Elsewhere a small fallback listens to `click` on `[commandfor]` and fires the same
 * event (`command`, `source`). An overlay element listens to `command` on itself and calls
 * `commandOf()` to read it.
 */
/** The shape of a `CommandEvent`, which older type libraries lack. */
export interface CommandLike extends Event {
    readonly command: string;
    readonly source: Element | null;
}
/**
 * Installs the click fallback once. Browsers fire `command` for `--custom` commands themselves, but
 * not for the built-in ones (`show-modal`, `close`, …) at a custom element, and older browsers fire
 * nothing. So the fallback turns the click on a `[commandfor]` button into the event when the browser
 * does not: every command without native support, and the built-in commands at a `bk-*` element.
 * Called by the overlay components when they load.
 */
export declare function installCommandFallback(): void;
/**
 * The command name and its source button of a `command` event. A native event that repeats one the
 * fallback delivered a moment ago gets the empty command.
 */
export declare function commandOf(e: Event): {
    command: string;
    source: HTMLElement | null;
};
//# sourceMappingURL=command.d.ts.map