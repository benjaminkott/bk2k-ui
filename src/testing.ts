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
import { textsLoaded } from "./i18n.js";

type Updating = Element & { updateComplete?: Promise<unknown> };

/** Resolves after `n` animation frames (layout, ResizeObserver and rAF callbacks ran). */
export function frames(n = 2): Promise<void> {
  return new Promise((resolve) => {
    const step = (left: number) => (left <= 0 ? resolve() : requestAnimationFrame(() => step(left - 1)));
    step(n);
  });
}

/** `root` itself when it is an element, and all elements below it, also inside open shadow roots. */
function deepElements(root: ParentNode): Updating[] {
  const out: Updating[] = [];
  const walk = (node: ParentNode) => {
    for (const el of node.querySelectorAll<Updating>("*")) {
      out.push(el);
      if (el.shadowRoot) walk(el.shadowRoot);
    }
  };
  if (root instanceof Element) {
    out.push(root);
    if (root.shadowRoot) walk(root.shadowRoot);
  }
  walk(root);
  return out;
}

/**
 * Resolves when one element has finished its update: its own Lit update, and the ones it started
 * (an update that requests another one resolves `updateComplete` with false).
 */
export async function updated(el: Element): Promise<void> {
  const host = el as Updating;
  for (let round = 0; round < 10; round++) if ((await host.updateComplete) !== false) return;
}

/**
 * Resolves when `root` and every custom element below it (also in shadow roots) is defined and has
 * finished its Lit update, and the next frame ran. Repeats while an update starts new ones.
 */
export async function settled(root: ParentNode = document.body): Promise<void> {
  await document.fonts?.ready;
  for (let round = 0; round < 10; round++) {
    const els = deepElements(root);
    const undefinedTags = [...new Set(els.filter((el) => el.localName.includes("-") && !customElements.get(el.localName)).map((el) => el.localName))];
    // An import can still register the tag; do not block on tags that never register.
    await Promise.race([Promise.all(undefinedTags.map((t) => customElements.whenDefined(t))), frames(1)]);
    const results = await Promise.all(els.map((el) => el.updateComplete));
    // Texts in the language of the page that load now: the elements render again when they are there.
    if (await textsLoaded()) continue;
    await frames(1);
    // updateComplete resolves to false when another update is pending.
    if (results.every((r) => r !== false) && deepElements(root).length === els.length) return;
  }
}

/** Resolves with the event when `event` fires on `target`. */
export function nextEvent<E extends Event = Event>(target: EventTarget, event: string): Promise<E> {
  return new Promise((resolve) => target.addEventListener(event, (e) => resolve(e as E), { once: true }));
}

const text = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").trim();

/** The native control in the shadow root of a field: its `[part=input]`, else the first input or textarea. */
function inputOf(el: Element): HTMLInputElement | HTMLTextAreaElement {
  const root = el.shadowRoot;
  const input = root?.querySelector<HTMLInputElement>("[part~='input']") ?? root?.querySelector<HTMLInputElement>("input, textarea");
  if (!input) throw new Error(`${el.localName} has no text input`);
  return input;
}

/**
 * Opens a `bk-select` or `bk-combobox` and clicks the option whose value or label is `option`.
 * The value comes first: the helper finds the row by its `data-value`, so options from `.options`
 * and light-DOM `<option value>` work the same. Then it compares the label text. The component
 * fires `input` and `change` and closes its list (a `multiple` select keeps it open and toggles
 * the option). Fails when no option matches.
 */
export async function chooseOption(el: Element & { showPicker(): void }, option: string): Promise<void> {
  await updated(el);
  el.showPicker();
  await updated(el);
  const rows = [...(el.shadowRoot?.querySelectorAll<HTMLElement>("[role='option']") ?? [])];
  const label = (r: Element) => text(r.querySelector(".label") ?? r);
  const row = rows.find((r) => r.dataset.value === option) ?? rows.find((r) => label(r) === option) ?? rows.find((r) => text(r).startsWith(option));
  if (!row) throw new Error(`${el.localName} has no option "${option}" (options: ${rows.map(label).join(", ")})`);
  row.click();
  await updated(el);
  await frames(1);
}

/**
 * Types `value` into a text-like field (`bk-input-text`, `bk-input-number`, `bk-input-date`,
 * `bk-input-time`, `bk-combobox`) as a user does: the input gets the text, then fires `input`,
 * then `change` as on blur.
 */
export async function fill(el: Element, value: string): Promise<void> {
  await updated(el);
  const input = inputOf(el);
  input.focus();
  input.value = value;
  input.dispatchEvent(new InputEvent("input", { bubbles: true, composed: true, inputType: "insertText", data: value }));
  await updated(el);
  input.dispatchEvent(new Event("change", { bubbles: true }));
  await updated(el);
}

/**
 * Fills a `bk-input-date` with a date: ISO `yyyy-mm-dd` (always accepted) or the text in the
 * field's locale (`01.11.2026` in German). Resolves when `value` is set.
 */
export function fillDate(el: Element, date: string): Promise<void> {
  return fill(el, date);
}

/**
 * Toggles a `bk-checkbox` or `bk-switch` like a click: `checked` flips, `input` and `change` fire.
 * A disabled control stays as it is, as for a user.
 */
export async function toggle(el: Element): Promise<void> {
  await updated(el);
  const input = el.shadowRoot?.querySelector<HTMLInputElement>("input[type='checkbox']");
  if (!input) throw new Error(`${el.localName} has no checkbox control`);
  input.click();
  await updated(el);
}
