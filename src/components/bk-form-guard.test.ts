import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-form-guard.js";
import "./bk-input-text.js";
import "./bk-dialog.js";
import { formIsDirty, guardUnsaved, type BkFormGuard } from "./bk-form-guard.js";
import type { BkDialog } from "./bk-dialog.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete;
  return host;
}
const later = () => new Promise((r) => setTimeout(r, 20));
const unload = () => {
  const e = new Event("beforeunload", { cancelable: true });
  window.dispatchEvent(e);
  return e.defaultPrevented;
};
/** Esc: the native `cancel` of the inner dialog. */
const esc = (d: Element) => d.shadowRoot!.querySelector("dialog")!.dispatchEvent(new Event("cancel", { cancelable: true }));
const form = `<form><bk-input-text name="a" label="Name" value="Alex"></bk-input-text><input name="b" value="x"><button type="reset">r</button></form>`;
afterEach(() => (document.body.innerHTML = ""));

describe("bk-form-guard", () => {
  it("a clean form does not block beforeunload; a dirty one does; reset clears it", async () => {
    const h = await mount(`<bk-form-guard>${form}</bk-form-guard>`);
    const g = h.querySelector("bk-form-guard") as BkFormGuard;
    expect(unload()).toBe(false);
    const field = h.querySelector("bk-input-text")!.shadowRoot!.querySelector("input")!;
    await userEvent.fill(field, "Sam");
    await later();
    expect(g.dirty).toBe(true);
    expect(g.hasAttribute("dirty")).toBe(true);
    expect(unload()).toBe(true);
    h.querySelector("form")!.reset();
    await later();
    expect(g.dirty).toBe(false);
    expect(unload()).toBe(false);
  });

  it("sees native controls, and submit clears the state until the next change", async () => {
    const h = await mount(`<bk-form-guard>${form}</bk-form-guard>`);
    const f = h.querySelector("form")!;
    f.addEventListener("submit", (e) => e.preventDefault());
    const native = f.querySelector<HTMLInputElement>("input[name=b]")!;
    native.value = "changed";
    native.dispatchEvent(new Event("input", { bubbles: true }));
    expect(formIsDirty(f)).toBe(true);
    await later();
    expect(unload()).toBe(true);
    f.requestSubmit();
    await later();
    expect(unload()).toBe(false);
    native.dispatchEvent(new Event("input", { bubbles: true }));
    await later();
    expect(unload()).toBe(true);
  });

  it("guards a dialog: Esc asks while dirty; keep leaves it open, discard resets and closes", async () => {
    const h = await mount(`<bk-dialog heading="Profile" open>${form}</bk-dialog>`);
    const dialog = h.querySelector("bk-dialog") as BkDialog;
    const f = h.querySelector("form")!;
    let answer = false;
    const guard = guardUnsaved(f, { confirm: async () => answer });
    expect(guard.dirty).toBe(false);
    // clean: closes without a question
    const field = h.querySelector("bk-input-text")!.shadowRoot!.querySelector("input")!;
    await userEvent.fill(field, "Sam");
    await later();
    let cancelled = 0;
    dialog.addEventListener("cancel", () => cancelled++);
    esc(dialog);
    await later();
    expect(cancelled).toBe(1);
    expect(dialog.open).toBe(true);
    answer = true;
    esc(dialog);
    await later();
    expect(dialog.open).toBe(false);
    expect(h.querySelector<HTMLInputElement>("bk-input-text")!.value).toBe("Alex");
    guard.destroy();
  });

  it("a clean dialog closes without a question", async () => {
    const h = await mount(`<bk-dialog heading="Profile" open>${form}</bk-dialog>`);
    const dialog = h.querySelector("bk-dialog") as BkDialog;
    let asked = 0;
    const guard = guardUnsaved(h.querySelector("form")!, { confirm: async () => { asked++; return true; } });
    esc(dialog);
    await later();
    expect([asked, dialog.open]).toEqual([0, false]);
    guard.destroy();
  });

  it("asks before an in-app navigation (Navigation API) and removes its listeners on destroy", async () => {
    const h = await mount(form);
    const nav = (window as unknown as { navigation?: EventTarget }).navigation;
    if (!nav) return;
    let asked = 0;
    const guard = guardUnsaved(h.querySelector("form")!, { confirm: async () => { asked++; return false; } });
    const field = h.querySelector("bk-input-text")!.shadowRoot!.querySelector("input")!;
    await userEvent.fill(field, "Sam");
    await later();
    const event = new Event("navigate", { cancelable: true }) as Event & Record<string, unknown>;
    Object.assign(event, { hashChange: false, downloadRequest: null, navigationType: "push", destination: { url: location.href } });
    nav.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    await later();
    expect(asked).toBe(1);
    guard.destroy();
    expect(unload()).toBe(false);
  });
});
