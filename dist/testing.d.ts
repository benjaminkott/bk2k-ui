/**
 * Test helpers for apps: drive bk2k components in a browser test as a user does.
 *
 *     import { chooseOption, fillDate, settled, toggle } from "@bk2k/ui/testing.js";
 *
 *     await chooseOption(form.querySelector("bk-select")!, "Germany");
 *     await fillDate(form.querySelector("bk-input-date")!, "2026-11-01");
 *     await toggle(form.querySelector("bk-checkbox")!);
 *
 * Each helper acts on the real controls in the shadow root (a click on an option, text in the
 * input), so the component fires `input` and `change` as it does for a user. Each one resolves
 * when the component has rendered the result. They wait for a known condition, never for a fixed
 * time. They need a real DOM (a browser or a browser-mode test runner); they have no dependencies.
 */
/** Resolves after `n` animation frames (layout, ResizeObserver and rAF callbacks ran). */
export declare function frames(n?: number): Promise<void>;
/**
 * Resolves when one element has finished its update: its own Lit update, and the ones it started
 * (an update that requests another one resolves `updateComplete` with false).
 */
export declare function updated(el: Element): Promise<void>;
/**
 * Resolves when every custom element below `root` (also in shadow roots) is defined and has
 * finished its Lit update, and the next frame ran. Repeats while an update starts new ones.
 */
export declare function settled(root?: ParentNode): Promise<void>;
/** Resolves with the event when `event` fires on `target`. */
export declare function nextEvent<E extends Event = Event>(target: EventTarget, event: string): Promise<E>;
/**
 * Opens a `bk-select` or `bk-combobox` and clicks the option whose value or label is `option`.
 * The value comes first: the helper finds the row by its `data-value`, so options from `.options`
 * and light-DOM `<option value>` work the same. Then it compares the label text. The component
 * fires `input` and `change` and closes its list (a `multiple` select keeps it open and toggles
 * the option). Fails when no option matches.
 */
export declare function chooseOption(el: Element & {
    showPicker(): void;
}, option: string): Promise<void>;
/**
 * Types `value` into a text-like field (`bk-input-text`, `bk-input-number`, `bk-input-date`,
 * `bk-input-time`, `bk-combobox`) as a user does: the input gets the text, then fires `input`,
 * then `change` as on blur.
 */
export declare function fill(el: Element, value: string): Promise<void>;
/**
 * Fills a `bk-input-date` with a date: ISO `yyyy-mm-dd` (always accepted) or the text in the
 * field's locale (`01.11.2026` in German). Resolves when `value` is set.
 */
export declare function fillDate(el: Element, date: string): Promise<void>;
/**
 * Toggles a `bk-checkbox` or `bk-switch` like a click: `checked` flips, `input` and `change` fire.
 * A disabled control stays as it is, as for a user.
 */
export declare function toggle(el: Element): Promise<void>;
//# sourceMappingURL=testing.d.ts.map