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

let installed = false;

/** Whether the browser fires `command` events itself. */
const nativeCommands = () => typeof window !== "undefined" && "CommandEvent" in window;

/** Buttons whose click the fallback turned into a command event a moment ago (the native event that can follow is a duplicate). */
const synthesised = new WeakMap<Element, number>();

/**
 * Installs the click fallback once. Browsers fire `command` for `--custom` commands themselves, but
 * not for the built-in ones (`show-modal`, `close`, …) at a custom element, and older browsers fire
 * nothing. So the fallback turns the click on a `[commandfor]` button into the event when the browser
 * does not: every command without native support, and the built-in commands at a `bk-*` element.
 * Called by the overlay components when they load.
 */
export function installCommandFallback() {
  if (installed || typeof document === "undefined") return;
  installed = true;
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented) return;
    const source = e.composedPath().find((n): n is HTMLElement => n instanceof HTMLElement && !!n.getAttribute("commandfor"));
    // A `bk-button` sets `commandForElement` on its inner button, which reflects an empty `commandfor`: the host carries the id.
    if (!source || (source as HTMLButtonElement).disabled) return;
    const target = (source.getRootNode() as Document | ShadowRoot).getElementById?.(source.getAttribute("commandfor") ?? "");
    const command = source.getAttribute("command");
    if (!target || !command) return;
    if (nativeCommands() && (command.startsWith("--") || !target.localName.includes("-"))) return;
    const event = new Event("command", { cancelable: true });
    Object.defineProperties(event, { command: { value: command }, source: { value: source } });
    synthesised.set(source, performance.now());
    target.dispatchEvent(event);
  });
}

/**
 * The command name and its source button of a `command` event. A native event that repeats one the
 * fallback delivered a moment ago gets the empty command.
 */
export function commandOf(e: Event): { command: string; source: HTMLElement | null } {
  const { command, source } = e as CommandLike;
  const button = source instanceof HTMLElement ? source : null;
  const at = button && e.isTrusted ? synthesised.get(button) : undefined;
  if (at !== undefined && performance.now() - at < 100) return { command: "", source: button };
  return { command: String(command ?? ""), source: button };
}
