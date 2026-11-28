import { afterEach, describe, expect, it } from "vitest";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";
import { confirmDialog } from "./confirm.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkDialog> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-dialog")!;
  await el.updateComplete;
  return el;
}
const native = (el: BkDialog) => el.shadowRoot!.querySelector("dialog")!;

afterEach(() => {
  document.body.innerHTML = "";
});

const alertMarkup = `<bk-dialog role="alert" heading="Delete?">This cannot be undone.
  <button slot="footer" data-close value="cancel">Cancel</button>
  <button slot="footer" data-close value="delete">Delete</button></bk-dialog>`;

describe("bk-dialog alert", () => {
  it("role=alert renders an alertdialog, leaves no role on the host and describes it by the body", async () => {
    const el = await mount(alertMarkup);
    expect(el.alert).toBe(true);
    expect(el.hasAttribute("role")).toBe(false);
    expect(native(el).getAttribute("role")).toBe("alertdialog");
    expect(native(el).getAttribute("aria-describedby")).toBe("body");
    const plain = await mount(`<bk-dialog heading="Hi"></bk-dialog>`);
    expect(native(plain).hasAttribute("role")).toBe(false);
  });

  it("first focus goes to the cancel button, not the last one", async () => {
    const el = await mount(alertMarkup);
    el.show();
    await el.updateComplete;
    expect(document.activeElement).toBe(el.querySelector('[value="cancel"]'));
  });

  it("an autofocus element wins", async () => {
    const el = await mount(alertMarkup.replace('value="delete"', 'value="delete" autofocus'));
    el.show();
    await el.updateComplete;
    expect(document.activeElement).toBe(el.querySelector('[value="delete"]'));
  });

  it("a click on the backdrop does not close an alert, but does close a normal dialog", async () => {
    const el = await mount(alertMarkup);
    el.show();
    await el.updateComplete;
    native(el).dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
    expect(el.open).toBe(true);
    const normal = await mount(`<bk-dialog heading="Hi"></bk-dialog>`);
    normal.show();
    await normal.updateComplete;
    native(normal).dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
    expect(normal.open).toBe(false);
  });

  it("confirmDialog({ danger }) opens an alert dialog with focus on Cancel", async () => {
    void confirmDialog({ heading: "Delete project?", message: "No undo.", danger: true });
    await settle();
    const el = document.querySelector("bk-dialog")!;
    await el.updateComplete;
    await settle();
    expect(el.alert).toBe(true);
    await new Promise((r) => requestAnimationFrame(r));
    await settle();
    expect(document.activeElement).toBe(el.querySelector('[value="cancel"]'));
  });
});

describe("bk-dialog scroll", () => {
  it("locks the page while it is open and lets go on close", async () => {
    const a = await mount(`<bk-dialog heading="A"></bk-dialog>`);
    const b = await mount(`<bk-dialog heading="B"></bk-dialog>`);
    a.show();
    await a.updateComplete;
    expect(document.documentElement.hasAttribute("data-bk-scroll-locked")).toBe(true);
    expect(getComputedStyle(document.documentElement).overflow).toBe("hidden");
    expect(getComputedStyle(document.documentElement).scrollbarGutter).toContain("stable");
    b.show();
    await b.updateComplete;
    a.close();
    await a.updateComplete;
    expect(document.documentElement.hasAttribute("data-bk-scroll-locked")).toBe(true); // b is still open
    b.close();
    await b.updateComplete;
    expect(document.documentElement.hasAttribute("data-bk-scroll-locked")).toBe(false);
  });

  it("the body does not chain its scroll to the page", async () => {
    const el = await mount(`<bk-dialog heading="A">text</bk-dialog>`);
    expect(getComputedStyle(el.shadowRoot!.querySelector(".body")!).overscrollBehaviorY).toBe("contain");
  });
});
