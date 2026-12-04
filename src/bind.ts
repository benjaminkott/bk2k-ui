/**
 * Sets properties and adds event listeners on an element through a callback ref.
 *
 * React 19 does not set the properties and the `on<event>` listeners of a custom element when it
 * hydrates a page from the server. A later render sets only the props whose value changed. `bind()`
 * gives them to the element in the ref, which React calls after hydration and after a client render.
 *
 *   <bk-combobox ref={bind<BkCombobox>({ search, filter }, { change: onPick })} />
 *
 * Without a framework, call the result with the element:
 *
 *   const off = bind<BkTable>({ rows }, { sort: onSort })(table);
 *   off?.();
 *
 * The module has no dependencies and does not touch the DOM when it loads.
 */

/**
 * A listener for an event of the element. The handler can take the type of the event
 * (`(event: CustomEvent<TableSortDetail>) => void`).
 */
// A method type is bivariant in its parameter, so a handler for a CustomEvent fits.
export type BindListener = { handle(event: Event): void }["handle"];

/**
 * Returns a callback ref. The ref assigns each entry of `values` to the element and adds a listener
 * for each entry of `on` (the exact name of the event: `change`, `sort`). It returns a cleanup that
 * removes the listeners. React 19 calls the cleanup before it calls a new ref and when it removes the
 * element. The cleanup does not reset the properties.
 */
export function bind<T extends HTMLElement>(values: Partial<T>, on?: Record<string, BindListener>): (el: T | null) => (() => void) | void {
  return (el) => {
    if (!el) return;
    Object.assign(el, values);
    if (!on) return;
    const entries = Object.entries(on);
    for (const [type, listener] of entries) el.addEventListener(type, listener);
    return () => {
      for (const [type, listener] of entries) el.removeEventListener(type, listener);
    };
  };
}
