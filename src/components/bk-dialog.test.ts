import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import { LitElement, html } from "lit";
import "./bk-dialog.js";
import "./bk-drawer.js";
import "./bk-input-text.js";
import "./bk-button.js";
import "./bk-card.js";
import "./bk-surface.js";
import type { BkDialog } from "./bk-dialog.js";
import { chooseDialog, confirmDialog, promptDialog } from "./confirm.js";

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
/** A press and a click on the backdrop (the corner of the viewport, outside the panel). */
function clickBackdrop(el: BkDialog) {
  native(el).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 0, clientY: 0 }));
  native(el).dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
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

  it("alert renders an alertdialog and changes no attribute of the host (server rendering)", async () => {
    const el = await mount(`<bk-dialog alert heading="Delete?">This cannot be undone.</bk-dialog>`);
    expect(native(el).getAttribute("role")).toBe("alertdialog");
    expect(el.getAttributeNames()).toEqual(["alert", "heading"]);
  });

  it("first focus goes to the cancel button, not the last one", async () => {
    const el = await mount(alertMarkup);
    el.show();
    await el.updateComplete;
    expect(document.activeElement).toBe(el.querySelector('[value="cancel"]'));
  });

  it("stays open when it opens again directly after a close (the native close event comes a task later)", async () => {
    const el = await mount(`<bk-dialog heading="Filters"><p>Body</p></bk-dialog>`);
    el.show();
    await el.updateComplete;
    el.close();
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 50));
    expect(el.open).toBe(true);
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
    clickBackdrop(el);
    expect(el.open).toBe(true);
    const normal = await mount(`<bk-dialog heading="Hi"></bk-dialog>`);
    normal.show();
    await normal.updateComplete;
    clickBackdrop(normal);
    expect(normal.open).toBe(false);
  });

  it("closedby=closerequest keeps the dialog open on the backdrop, and Esc still closes it", async () => {
    const el = await mount(`<bk-dialog heading="Hi" closedby="closerequest"></bk-dialog>`);
    el.show();
    await el.updateComplete;
    clickBackdrop(el);
    expect(el.open).toBe(true);
    native(el).dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, composed: true, cancelable: true }));
    expect(el.open).toBe(false);
  });

  it("light dismiss needs the press and the click on the backdrop", async () => {
    const el = await mount(`<bk-dialog heading="Hi"><p>Body</p></bk-dialog>`);
    const body = el.querySelector("p")!;
    const reopen = async () => { el.show(); await el.updateComplete; };
    // press inside, release outside: the click lands on the dialog outside the panel
    await reopen();
    body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, clientX: 0, clientY: 0 }));
    native(el).dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: 0, clientY: 0 }));
    expect(el.open).toBe(true);
    // press outside, release outside: closes
    clickBackdrop(el);
    expect(el.open).toBe(false);
    // press outside, release inside: stays open
    await reopen();
    native(el).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, clientX: 0, clientY: 0 }));
    const r = native(el).getBoundingClientRect();
    native(el).dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }));
    expect(el.open).toBe(true);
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

  it("promptDialog asks for one line: Enter confirms with the text, an empty required field does not, Cancel gives null", async () => {
    const answer = promptDialog({ heading: "Rename the project", label: "Name", value: "Atlas", confirmLabel: "Rename" });
    await settle();
    const el = document.querySelector("bk-dialog")!;
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    await settle();
    const field = el.querySelector<HTMLElement & { value: string }>("bk-input-text")!;
    expect(field.value).toBe("Atlas");
    expect(document.activeElement).toBe(field);
    // An empty required field keeps the dialog open.
    await userEvent.keyboard("{Control>}a{/Control}{Backspace}{Enter}");
    expect(el.open).toBe(true);
    await userEvent.keyboard("Atlas 2{Enter}");
    expect(await answer).toBe("Atlas 2");
    const cancelled = promptDialog({ heading: "Rename", label: "Name" });
    await settle();
    const next = [...document.querySelectorAll("bk-dialog")].at(-1)!;
    await next.updateComplete;
    next.querySelector<HTMLElement>('[value="cancel"]')!.click();
    expect(await cancelled).toBeNull();
  });

  it("promptDialog trims the answer, refuses only spaces and shows the message of validate in the field", async () => {
    document.documentElement.lang = "de";
    try {
      const answer = promptDialog({ heading: "Umbenennen", label: "Name", validate: (v) => (v === "Atlas" ? "Der Name ist vergeben." : null) });
      await settle();
      const el = document.querySelector("bk-dialog")!;
      await el.updateComplete;
      await new Promise((r) => requestAnimationFrame(r));
      await settle();
      const field = el.querySelector<HTMLElement & { value: string; updateComplete: Promise<boolean> }>("bk-input-text")!;
      const error = async () => {
        await field.updateComplete;
        return field.shadowRoot!.querySelector("[part=error]")?.textContent?.trim();
      };
      await userEvent.keyboard("{Enter}");
      expect(el.open).toBe(true);
      expect(await error()).toBe("Geben Sie einen Wert ein.");
      await userEvent.keyboard("   {Enter}");
      expect(el.open).toBe(true);
      expect(await error()).toBe("Geben Sie einen Wert ein.");
      await userEvent.keyboard("Atlas  {Enter}");
      expect(el.open).toBe(true);
      expect(await error()).toBe("Der Name ist vergeben.");
      await userEvent.keyboard(" 2{Enter}");
      expect(await answer).toBe("Atlas   2");
    } finally {
      document.documentElement.removeAttribute("lang");
    }
  });
});

describe("bk-dialog scroll", () => {
  it("locks the page while it is open and lets go on close", async () => {
    const a = await mount(`<bk-dialog heading="A"></bk-dialog>`);
    const b = await mount(`<bk-dialog heading="B"></bk-dialog>`);
    const bar = window.innerWidth - document.documentElement.clientWidth > 0;
    a.show();
    await a.updateComplete;
    expect(document.documentElement.hasAttribute("data-bk-scroll-locked")).toBe(true);
    expect(getComputedStyle(document.documentElement).overflow).toBe("hidden");
    // The gutter stays only where a scroll bar was; scroll anchoring is off.
    expect(document.documentElement.getAttribute("data-bk-scroll-locked")).toBe(bar ? "gutter" : "");
    expect(getComputedStyle(document.documentElement).scrollbarGutter.includes("stable")).toBe(bar);
    expect(getComputedStyle(document.documentElement).overflowAnchor).toBe("none");
    b.show();
    await b.updateComplete;
    a.close();
    await a.updateComplete;
    expect(document.documentElement.hasAttribute("data-bk-scroll-locked")).toBe(true); // b is still open
    b.close();
    await b.updateComplete;
    expect(document.documentElement.hasAttribute("data-bk-scroll-locked")).toBe(false);
  });

  it("a page with a scroll bar keeps its width and its position while a modal is open", async () => {
    const above = document.createElement("div");
    const page = document.createElement("div");
    page.style.cssText = "height: 5000px";
    page.innerHTML = Array.from({ length: 100 }, (_, i) => `<p>Line ${i}</p>`).join("");
    document.body.prepend(above, page);
    try {
      const el = await mount(`<bk-dialog heading="A"></bk-dialog>`);
      window.scrollTo(0, 1500);
      const width = page.getBoundingClientRect().width;
      el.show();
      await el.updateComplete;
      // Content above the position changes behind the modal: scroll anchoring does not move the page.
      above.style.height = "40px";
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      expect(page.getBoundingClientRect().width).toBe(width);
      expect(window.scrollY).toBe(1500);
      above.style.height = "";
      el.close();
      await el.updateComplete;
      expect(window.scrollY).toBe(1500);
    } finally {
      above.remove();
      page.remove();
      window.scrollTo(0, 0);
    }
  });

  it("the body does not chain its scroll to the page", async () => {
    const el = await mount(`<bk-dialog heading="A">text</bk-dialog>`);
    expect(getComputedStyle(el.shadowRoot!.querySelector(".body")!).overscrollBehaviorY).toBe("contain");
  });
});

describe("bk-dialog header start", () => {
  it("an empty start slot takes no space: the heading starts on the edge of the body", async () => {
    for (const desc of ["", ` description="Details"`]) {
      const el = await mount(`<bk-dialog heading="Edit"${desc}><p>Body text</p></bk-dialog>`);
      el.show();
      await el.updateComplete;
      const left = (sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!.offsetLeft;
      const header = el.shadowRoot!.querySelector<HTMLElement>(".header")!;
      const pad = parseFloat(getComputedStyle(header).paddingInlineStart);
      expect(left(".titles") - left(".header"), desc || "single").toBeCloseTo(pad, 0);
      el.close();
      document.body.innerHTML = "";
    }
  });
});

describe("bk-dialog size full", () => {
  // The test reads the layout boxes (offset and client sizes): the dialog scales in when it opens, and a transform does not change them.
  const body = (el: BkDialog) => el.shadowRoot!.querySelector<HTMLElement>(".body")!;
  const region = (el: BkDialog, name: string) => el.shadowRoot!.querySelector<HTMLElement>(`[part='${name}']`)!;
  /** The height of the content box of the body. */
  const inner = (el: BkDialog) => {
    const cs = getComputedStyle(body(el));
    return body(el).clientHeight - parseFloat(cs.paddingBlockStart) - parseFloat(cs.paddingBlockEnd);
  };

  it("gives the body the remaining height: content with block-size 100% fills it, a longer heading makes it lower", async () => {
    const el = await mount(`<bk-dialog size="full" heading="Model"><div id="fill" style="block-size: 100%"></div>
      <button slot="footer" data-close>Close</button></bk-dialog>`);
    el.show();
    await el.updateComplete;
    const [header, main, footer] = ["header", "body", "footer"].map((p) => region(el, p));
    // The header, the body and the footer fill the dialog: no gap, no overflow.
    expect(main.offsetTop).toBe(header.offsetTop + header.offsetHeight);
    expect(footer.offsetTop).toBe(main.offsetTop + main.offsetHeight);
    expect(footer.offsetTop + footer.offsetHeight).toBe(native(el).clientHeight);
    const fill = el.querySelector<HTMLElement>("#fill")!;
    expect(fill.offsetHeight).toBeGreaterThan(100);
    expect(fill.offsetHeight).toBeCloseTo(inner(el), 0);
    expect(body(el).scrollHeight).toBeLessThanOrEqual(body(el).clientHeight);
    const before = fill.offsetHeight;
    el.heading = "A long heading that wraps onto more lines in the header of the dialog. ".repeat(8);
    await el.updateComplete;
    expect(fill.offsetHeight).toBeLessThan(before - 20);
    expect(fill.offsetHeight).toBeCloseTo(inner(el), 0);
    expect(body(el).scrollHeight).toBeLessThanOrEqual(body(el).clientHeight);
  });

  it("content that is taller than the body scrolls in the body", async () => {
    const el = await mount(`<bk-dialog size="full" heading="Long"><div style="block-size: 300vh"></div></bk-dialog>`);
    el.show();
    await el.updateComplete;
    expect(native(el).offsetHeight).toBeLessThan(innerHeight);
    expect(body(el).scrollHeight).toBeGreaterThan(body(el).clientHeight);
  });
});

describe("bk-dialog floating", () => {
  const floating = `<bk-dialog floating heading="Notes" persist-key="notes-test"><p>Body</p></bk-dialog>`;
  const header = (el: BkDialog) => el.shadowRoot!.querySelector<HTMLElement>(".header")!;
  const moveButton = (el: BkDialog) => el.shadowRoot!.querySelector<HTMLElement>("[part=move]")!;
  const innerButton = (b: HTMLElement) => b.shadowRoot!.querySelector("button")!;
  const frames2 = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

  afterEach(() => localStorage.clear());

  it("opens non-modal: the page stays interactive, no scrim, Esc closes and focus goes back", async () => {
    const opener = document.createElement("button");
    document.body.append(opener);
    opener.focus();
    const el = await mount(floating);
    el.show();
    await el.updateComplete;
    expect(native(el).open).toBe(true);
    expect(native(el).matches(":modal")).toBe(false);
    expect(getComputedStyle(native(el)).position).toBe("fixed");
    await userEvent.keyboard("{Escape}");
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(document.activeElement).toBe(opener);
  });

  it("the header drags the window and keeps it inside the viewport; the position persists", async () => {
    const el = await mount(floating);
    el.show();
    await el.updateComplete;
    const before = native(el).getBoundingClientRect();
    const h = header(el).getBoundingClientRect();
    const x = h.left + h.width / 2;
    const y = h.top + h.height / 2;
    header(el).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0, clientX: x, clientY: y, pointerId: 1 }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: x - 10, clientY: y - 10, pointerId: 1 }));
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: x - 10, clientY: y - 10, pointerId: 1 }));
    const after = native(el).getBoundingClientRect();
    expect(Math.round(after.left)).toBe(Math.round(before.left - 10));
    expect(Math.round(after.top)).toBe(Math.round(before.top - 10));
    // far outside: clamped
    header(el).dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0, clientX: x, clientY: y, pointerId: 2 }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: -5000, clientY: -5000, pointerId: 2 }));
    window.dispatchEvent(new PointerEvent("pointerup", { clientX: -5000, clientY: -5000, pointerId: 2 }));
    const clamped = native(el).getBoundingClientRect();
    expect(clamped.left).toBe(0);
    expect(clamped.top).toBe(0);
    // a fresh element with the same key restores it
    el.close();
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    await frames2();
    expect(native(el).getBoundingClientRect().left).toBe(0);
  });

  it("the move button moves it with the arrow keys, and a click then a click on the page places it (single pointer)", async () => {
    const el = await mount(`<bk-dialog floating heading="Notes"><p>Body</p></bk-dialog>`);
    el.show();
    await el.updateComplete;
    const btn = moveButton(el);
    expect(btn.getAttribute("label")).toBe("Move window");
    const before = native(el).getBoundingClientRect();
    innerButton(btn).focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowUp}");
    const moved = native(el).getBoundingClientRect();
    expect(moved.left).toBeLessThan(before.left);
    expect(moved.top).toBeLessThan(before.top);
    // click, then click on the page
    const mid = document.documentElement.clientWidth / 2;
    btn.click();
    await el.updateComplete;
    expect(btn.getAttribute("aria-pressed")).toBe("true");
    document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, composed: true, button: 0, clientX: mid, clientY: 200 }));
    await el.updateComplete;
    const placed = native(el).getBoundingClientRect();
    expect(Math.abs(placed.left + placed.width / 2 - mid)).toBeLessThan(2);
    expect(btn.getAttribute("aria-pressed")).toBe("false");
    await new Promise((r) => setTimeout(r, 150));
  });

  it("resizable adds a handle that resizes with the arrow keys", async () => {
    const el = await mount(`<bk-dialog floating resizable heading="Notes"><p>Body</p></bk-dialog>`);
    el.show();
    await el.updateComplete;
    const handle = el.shadowRoot!.querySelector<HTMLElement>("[part=resize]")!;
    const before = native(el).getBoundingClientRect();
    handle.focus();
    await userEvent.keyboard("{ArrowLeft}{ArrowUp}");
    const after = native(el).getBoundingClientRect();
    expect(after.width).toBeLessThan(before.width);
    expect(after.height).toBeLessThan(before.height);
  });
});

describe("bk-dialog invoker commands", () => {
  it("show-modal, close and request-close work from a button with commandfor, and the trigger gets its aria", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<button id="o" commandfor="d1" command="show-modal">Open</button>
      <bk-dialog id="d1" heading="Filters" dismissible="true"><button id="c" commandfor="d1" command="close" value="done">Close</button>
      <button id="r" commandfor="d1" command="request-close">Ask</button></bk-dialog>`;
    document.body.append(host);
    const el = host.querySelector<BkDialog>("bk-dialog")!;
    await el.updateComplete;
    const o = host.querySelector<HTMLElement>("#o")!;
    o.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(native(el).matches(":modal")).toBe(true);
    expect(o.getAttribute("aria-expanded")).toBe("true");
    expect(o.getAttribute("aria-haspopup")).toBe("dialog");
    let cancels = 0;
    el.addEventListener("cancel", (e) => {
      cancels++;
      e.preventDefault();
    });
    host.querySelector<HTMLElement>("#r")!.click();
    await el.updateComplete;
    expect(cancels).toBe(1);
    expect(el.open).toBe(true);
    host.querySelector<HTMLElement>("#c")!.click();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.returnValue).toBe("done");
    expect(o.getAttribute("aria-expanded")).toBe("false");
  });
});

describe("bk-dialog data-close cancel", () => {
  it("fires a cancelable cancel for a data-close button with value cancel, and keeps the dialog open when it is prevented", async () => {
    const el = await mount(alertMarkup);
    el.show();
    await el.updateComplete;
    let keep = true;
    let count = 0;
    el.addEventListener("cancel", (e) => { count++; if (keep) e.preventDefault(); });
    el.querySelector<HTMLElement>('[value="cancel"]')!.click();
    await el.updateComplete;
    expect(count).toBe(1);
    expect(el.open).toBe(true);
    keep = false;
    el.querySelector<HTMLElement>('[value="cancel"]')!.click();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.returnValue).toBe("cancel");
  });
});


describe("bk-dialog form method=dialog", () => {
  const formMarkup = `<bk-dialog heading="Rename"><form method="dialog">
    <input name="title" value="Draft"><button value="save">Save</button><bk-button type="submit" value="keep">Keep</bk-button>
  </form></bk-dialog>`;

  it("a submit closes the dialog with the value of the submit button as the return value", async () => {
    const el = await mount(formMarkup);
    const closes: string[] = [];
    el.addEventListener("close", (e) => closes.push((e as CustomEvent).detail.returnValue));
    el.show();
    await el.updateComplete;
    el.querySelector<HTMLButtonElement>("button[value=save]")!.click();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.returnValue).toBe("save");
    el.show();
    await el.updateComplete;
    el.querySelector<HTMLElement>("bk-button")!.click();
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(el.returnValue).toBe("keep");
    expect(closes).toEqual(["save", "keep"]);
  });

  it("Enter in a field submits and closes; a prevented submit and another method keep it open", async () => {
    const el = await mount(formMarkup);
    el.show();
    await el.updateComplete;
    const form = el.querySelector("form")!;
    const stop = (e: Event) => e.preventDefault();
    form.addEventListener("submit", stop);
    el.querySelector("input")!.focus();
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.open).toBe(true);
    form.removeEventListener("submit", stop);
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.open).toBe(false);
    // Another method is the app's: the dialog leaves the submit alone (the listener on the document stops the navigation).
    form.method = "post";
    el.show();
    await el.updateComplete;
    let handled: boolean | undefined;
    document.addEventListener("submit", (e) => { handled = e.defaultPrevented; e.preventDefault(); }, { once: true });
    form.requestSubmit();
    await el.updateComplete;
    expect(handled).toBe(false);
    expect(el.open).toBe(true);
  });
});

describe("bk-dialog Escape", () => {
  it("Esc closes the dialog and calls preventDefault, so the handler of an app can check defaultPrevented", async () => {
    const el = await mount(`<bk-dialog heading="Hi"><input></bk-dialog>`);
    const seen: boolean[] = [];
    const log = (e: KeyboardEvent) => { if (e.key === "Escape") seen.push(e.defaultPrevented); };
    document.addEventListener("keydown", log);
    try {
      el.show();
      await el.updateComplete;
      el.querySelector("input")!.focus();
      await userEvent.keyboard("{Escape}");
      await el.updateComplete;
      expect(el.open).toBe(false);
      expect(el.returnValue).toBe("");
      expect(seen).toEqual([true]);
    } finally {
      document.removeEventListener("keydown", log);
    }
  });

  it("content that consumed Esc keeps the dialog open", async () => {
    const el = await mount(`<bk-dialog heading="Hi"><input></bk-dialog>`);
    el.show();
    await el.updateComplete;
    const input = el.querySelector("input")!;
    input.addEventListener("keydown", (e) => { if (e.key === "Escape") e.preventDefault(); });
    input.focus();
    await userEvent.keyboard("{Escape}");
    await el.updateComplete;
    expect(el.open).toBe(true);
  });
});

describe("confirmDialog action", () => {
  const open = async (action: () => Promise<unknown>) => {
    const result = confirmDialog({ heading: "Delete?", danger: true, action });
    await settle();
    const el = [...document.querySelectorAll("bk-dialog")].at(-1)!;
    await el.updateComplete;
    return { result, el, confirm: el.querySelector<HTMLElement>('[value="confirm"]')!, cancel: el.querySelector<HTMLElement>('[value="cancel"]')! };
  };

  it("shows a pending state and blocks dismissal while the action runs, then resolves true", async () => {
    let finish!: () => void;
    const { result, el, confirm, cancel } = await open(() => new Promise<void>((r) => { finish = r; }));
    confirm.click();
    await settle();
    expect(confirm.hasAttribute("loading")).toBe(true);
    expect(cancel.hasAttribute("disabled")).toBe(true);
    expect(el.dismissible).toBe(false);
    native(el).dispatchEvent(new Event("cancel", { cancelable: true }));
    clickBackdrop(el);
    expect(el.open).toBe(true);
    finish();
    expect(await result).toBe(true);
    expect(el.open).toBe(false);
  });

  it("keeps the dialog open on failure, shows the error and allows a retry", async () => {
    let calls = 0;
    const { result, el, confirm, cancel } = await open(async () => { if (++calls === 1) throw new Error("Server said no."); });
    confirm.click();
    await settle();
    await settle();
    expect(el.open).toBe(true);
    expect(confirm.hasAttribute("loading")).toBe(false);
    expect(el.dismissible).toBe(true);
    expect(el.querySelector("bk-alert")!.textContent).toContain("Server said no.");
    confirm.click();
    expect(await result).toBe(true);
    expect(calls).toBe(2);
    expect(cancel).toBeTruthy();
  });

  it("shows a generic message when the error has none, and Cancel still gives false", async () => {
    const { result, el, confirm, cancel } = await open(() => Promise.reject(new Error("")));
    confirm.click();
    await settle();
    await settle();
    expect(el.querySelector("bk-alert")!.textContent).toContain("Cannot complete the action.");
    cancel.click();
    expect(await result).toBe(false);
  });
});

describe("the dialogs of confirm.js with a long word", () => {
  const word = `SHA256:${"q3Zy1f9mXk0S7bVwT2nJ8dRcLpUeHaGi5oYtQvKx4Bs".repeat(2)}`;
  const cases: [string, () => Promise<unknown>][] = [
    ["confirmDialog", () => confirmDialog({ heading: `Trust ${word}?`, message: `The key:\n${word}`, action: () => Promise.reject(new Error(word)) })],
    ["chooseDialog", () => chooseDialog({ heading: `Trust ${word}?`, message: `The key:\n${word}`, choices: [{ value: "a", label: "A" }] })],
    ["promptDialog", () => promptDialog({ heading: `Trust ${word}?`, message: `The key:\n${word}`, label: "Name", value: "x", action: () => Promise.reject(new Error(word)) })],
  ];
  for (const [name, open] of cases) {
    it(`${name}: the word breaks in the heading, the message and the error`, async () => {
      const result = open();
      const d = document.querySelector<BkDialog>("bk-dialog")!;
      await d.updateComplete;
      if (name !== "chooseDialog") {
        d.querySelector<HTMLElement>("bk-button[variant=solid]")!.click();
        await expect.poll(() => d.querySelector("bk-alert")).toBeTruthy();
        await d.querySelector("bk-alert")!.updateComplete;
      }
      for (const part of [".heading", ".body"]) {
        const box = d.shadowRoot!.querySelector<HTMLElement>(part)!;
        expect(box.scrollWidth, part).toBeLessThanOrEqual(box.clientWidth);
      }
      const titles = d.shadowRoot!.querySelector(".titles")!.getBoundingClientRect();
      expect(d.shadowRoot!.querySelector(".heading")!.getBoundingClientRect().width).toBeLessThanOrEqual(titles.width);
      d.close();
      await result;
    });
  }
});

describe("promptDialog action", () => {
  const open = async (action: (value: string) => Promise<unknown>) => {
    const result = promptDialog({ heading: "New project", label: "Name", value: "Atlas", confirmLabel: "Create", action });
    await settle();
    const el = [...document.querySelectorAll("bk-dialog")].at(-1)!;
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    await settle();
    const buttons = [...el.querySelectorAll<HTMLElement>("bk-button[slot=footer]")];
    return { result, el, field: el.querySelector<HTMLElement & { value: string; readonly: boolean }>("bk-input-text")!, cancel: buttons[0], confirm: buttons[1] };
  };

  it("runs the action with the answer, shows a pending state and blocks dismissal, then resolves to the answer", async () => {
    let finish!: () => void;
    const got: string[] = [];
    const { result, el, field, cancel, confirm } = await open((value) => { got.push(value); return new Promise<void>((r) => { finish = r; }); });
    await userEvent.keyboard("  Atlas 2 {Enter}");
    await settle();
    expect(got).toEqual(["Atlas 2"]);
    expect(confirm.hasAttribute("loading")).toBe(true);
    expect(cancel.hasAttribute("disabled")).toBe(true);
    expect(field.readonly).toBe(true);
    expect(el.dismissible).toBe(false);
    native(el).dispatchEvent(new Event("cancel", { cancelable: true }));
    clickBackdrop(el);
    expect(el.open).toBe(true);
    // A second Enter does not start the action again.
    await userEvent.keyboard("{Enter}");
    expect(got).toHaveLength(1);
    finish();
    expect(await result).toBe("Atlas 2");
    expect(el.open).toBe(false);
  });

  it("keeps the dialog and the answer on failure, shows the error until the user edits, and allows a retry", async () => {
    const got: string[] = [];
    const { result, el, field, confirm } = await open(async (value) => { got.push(value); if (got.length === 1) throw new Error("A project with this name exists."); });
    await userEvent.keyboard("{Enter}");
    await settle();
    await settle();
    expect(el.open).toBe(true);
    expect(confirm.hasAttribute("loading")).toBe(false);
    expect(field.readonly).toBe(false);
    expect(el.dismissible).toBe(true);
    expect(field.value).toBe("Atlas");
    expect(el.querySelector("bk-alert")!.textContent).toContain("A project with this name exists.");
    field.focus();
    await userEvent.keyboard("{End} 2");
    await settle();
    expect(el.querySelector("bk-alert")).toBeNull();
    await userEvent.keyboard("{Enter}");
    expect(await result).toBe("Atlas 2");
    expect(got).toEqual(["Atlas", "Atlas 2"]);
  });

  it("does not run the action for an answer that validate refuses, and Cancel gives null", async () => {
    let calls = 0;
    const result = promptDialog({ heading: "New project", label: "Name", validate: (v) => (v === "Atlas" ? "Taken." : null), action: async () => { calls++; throw new Error(""); } });
    await settle();
    const el = [...document.querySelectorAll("bk-dialog")].at(-1)!;
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    await settle();
    await userEvent.keyboard("Atlas{Enter}");
    await settle();
    expect(calls).toBe(0);
    await userEvent.keyboard(" 2{Enter}");
    await settle();
    await settle();
    expect(calls).toBe(1);
    expect(el.querySelector("bk-alert")!.textContent).toContain("Cannot complete the action.");
    el.querySelector<HTMLElement>('[value="cancel"]')!.click();
    expect(await result).toBeNull();
  });
});



describe("bk-dialog bottom sheet", () => {
  const root = document.documentElement;
  const markup = `<bk-dialog heading="Filters"><div style="block-size: 300vh">Long content</div>
    <button slot="footer" data-close>Done</button></bk-dialog>`;
  const finish = (el: BkDialog) => Promise.all(native(el).getAnimations().map((a) => a.finished));
  afterEach(() => root.style.removeProperty("--bk-sheet-below"));

  it("below --bk-sheet-below the dialog sits on the bottom edge, fills the width and has round corners only at the top", async () => {
    root.style.setProperty("--bk-sheet-below", "100000px");
    const el = await mount(markup);
    el.show();
    await el.updateComplete;
    await finish(el);
    const d = native(el);
    expect(d.hasAttribute("data-sheet")).toBe(true);
    const r = d.getBoundingClientRect();
    expect(Math.round(r.bottom)).toBe(innerHeight);
    expect(Math.round(r.left)).toBe(0);
    expect(Math.round(r.width)).toBe(document.documentElement.clientWidth);
    const cs = getComputedStyle(d);
    expect(parseFloat(cs.borderTopLeftRadius)).toBeGreaterThan(0);
    expect(parseFloat(cs.borderTopRightRadius)).toBeGreaterThan(0);
    expect(parseFloat(cs.borderBottomLeftRadius)).toBe(0);
    expect(parseFloat(cs.borderBottomRightRadius)).toBe(0);
    // The body scrolls; the footer stays inside the viewport.
    const body = el.shadowRoot!.querySelector<HTMLElement>(".body")!;
    expect(body.scrollHeight).toBeGreaterThan(body.clientHeight);
    const footer = el.shadowRoot!.querySelector<HTMLElement>(".footer")!.getBoundingClientRect();
    expect(footer.bottom).toBeLessThanOrEqual(innerHeight + 0.5);
    expect(r.top).toBeGreaterThan(0);
  });

  it("the sheet rises from the bottom edge", async () => {
    root.style.setProperty("--bk-sheet-below", "100000px");
    const el = await mount(markup);
    el.show();
    await el.updateComplete;
    const rise = native(el).getAnimations().find((a) => (a as CSSTransition).transitionProperty === "translate");
    expect(rise).toBeTruthy();
  });

  it("auto is centred above the width; never stays centred; always is a sheet on every width", async () => {
    root.style.setProperty("--bk-sheet-below", "0px");
    const el = await mount(`<bk-dialog heading="Filters"><p>Body</p></bk-dialog>`);
    expect(el.sheet).toBe("auto");
    expect(el.hasAttribute("sheet")).toBe(false);
    el.show();
    await el.updateComplete;
    expect(native(el).hasAttribute("data-sheet")).toBe(false);
    el.close();
    await el.updateComplete;
    el.sheet = "always";
    el.show();
    await el.updateComplete;
    expect(native(el).hasAttribute("data-sheet")).toBe(true);
    el.close();
    await el.updateComplete;
    root.style.setProperty("--bk-sheet-below", "100000px");
    el.sheet = "never";
    el.show();
    await el.updateComplete;
    expect(native(el).hasAttribute("data-sheet")).toBe(false);
  });

  it("follows a change of the window size while it is open", async () => {
    root.style.setProperty("--bk-sheet-below", "0px");
    const el = await mount(`<bk-dialog heading="Filters"><p>Body</p></bk-dialog>`);
    el.show();
    await el.updateComplete;
    expect(native(el).hasAttribute("data-sheet")).toBe(false);
    root.style.setProperty("--bk-sheet-below", "100000px");
    window.dispatchEvent(new Event("resize"));
    expect(native(el).hasAttribute("data-sheet")).toBe(true);
  });

  it("size full, a floating dialog and a drawer are not a sheet in auto", async () => {
    root.style.setProperty("--bk-sheet-below", "100000px");
    await import("./bk-drawer.js");
    for (const markup of [`<bk-dialog size="full" heading="A"></bk-dialog>`, `<bk-dialog floating heading="B"></bk-dialog>`, `<bk-drawer heading="C"></bk-drawer>`]) {
      const host = document.createElement("div");
      host.innerHTML = markup;
      document.body.append(host);
      const el = host.firstElementChild as BkDialog;
      await el.updateComplete;
      el.show();
      await el.updateComplete;
      expect(el.shadowRoot!.querySelector("dialog")!.hasAttribute("data-sheet"), markup).toBe(false);
      el.close();
      await el.updateComplete;
    }
  });
});

/** A component of an app that renders its fields in its own shadow root (a settings form). */
class TestSettingsForm extends LitElement {
  static properties = { focusSecond: { type: Boolean, attribute: "focus-second" } };
  declare focusSecond: boolean;
  constructor() {
    super();
    this.focusSecond = false;
  }
  render() {
    return html`<p>Settings</p><bk-button>Help</bk-button><slot></slot>
      <bk-input-text label="Name"></bk-input-text><bk-input-text label="Email" ?autofocus=${this.focusSecond}></bk-input-text>`;
  }
}
customElements.define("test-settings-form", TestSettingsForm);

/** A field of an app: a form-associated custom element with the constraint validation API. */
class TestField extends HTMLElement {
  static formAssociated = true;
  private internals = this.attachInternals();
  get validity() { return this.internals.validity; }
  constructor() {
    super();
    this.tabIndex = 0;
  }
  connectedCallback() {
    this.textContent = "field";
  }
}
customElements.define("test-field", TestField);

/** A dialog of an app: a component that renders an open bk-dialog with a form in its own shadow root. */
class TestDialogHost extends LitElement {
  render() {
    return html`<bk-dialog heading="Settings" open><test-settings-form></test-settings-form></bk-dialog>`;
  }
}
customElements.define("test-dialog-host", TestDialogHost);

describe("bk-dialog first focus", () => {
  const open = async (markup: string) => {
    const el = await mount(markup);
    el.show();
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    await settle();
    return el;
  };
  /** The element that has the focus, inside shadow roots. */
  const focused = () => {
    let a = document.activeElement;
    while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
    return a;
  };
  const inner = (field: Element) => field.shadowRoot!.querySelector("input")!;

  it("focuses the first field in the shadow root of a component of the app, not a button before it", async () => {
    const el = await open(`<bk-dialog heading="Settings"><test-settings-form></test-settings-form>
      <button slot="footer" data-close>Done</button></bk-dialog>`);
    const name = el.querySelector("test-settings-form")!.shadowRoot!.querySelector("bk-input-text")!;
    expect(focused()).toBe(inner(name));
  });

  it("finds an [autofocus] element in the shadow root of a component of the app before the first field", async () => {
    const el = await open(`<bk-dialog heading="Settings"><input aria-label="Search"><test-settings-form focus-second></test-settings-form></bk-dialog>`);
    const email = el.querySelector("test-settings-form")!.shadowRoot!.querySelectorAll("bk-input-text")[1];
    expect(focused()).toBe(inner(email));
  });

  it("takes the fields in the order in which they render: slotted content at the place of its slot", async () => {
    const el = await open(`<bk-dialog heading="Settings"><test-settings-form><test-field></test-field></test-settings-form></bk-dialog>`);
    expect(document.activeElement).toBe(el.querySelector("test-field"));
  });

  it("finds a form-associated field of the app, and skips disabled, hidden and inert fields", async () => {
    const el = await open(`<bk-dialog heading="Edit"><input disabled aria-label="A"><input hidden aria-label="B"><input type="hidden">
      <div inert><input aria-label="C"></div><fieldset disabled><test-field id="off"></test-field></fieldset><test-field id="on"></test-field></bk-dialog>`);
    expect(document.activeElement).toBe(el.querySelector("#on"));
  });

  it("finds the field of a component that renders in the same task as the dialog opens", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = `<bk-dialog heading="Settings"><test-settings-form></test-settings-form></bk-dialog>`;
    const el = host.querySelector("bk-dialog")!;
    el.show();
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    await settle();
    const name = el.querySelector("test-settings-form")!.shadowRoot!.querySelector("bk-input-text")!;
    expect(focused()).toBe(inner(name));
  });

  it("finds the field also when the dialog is in the shadow root of a component of the app", async () => {
    const host = document.createElement("test-dialog-host");
    document.body.append(host);
    await (host as TestDialogHost).updateComplete;
    const el = host.shadowRoot!.querySelector("bk-dialog")!;
    await el.updateComplete;
    await new Promise((r) => requestAnimationFrame(r));
    await settle();
    const name = el.querySelector("test-settings-form")!.shadowRoot!.querySelector("bk-input-text")!;
    expect(focused()).toBe(inner(name));
    host.remove();
  });

  it("an alert dialog still focuses Cancel before a field", async () => {
    const el = await open(`<bk-dialog alert heading="Rename?"><test-settings-form></test-settings-form>
      <button slot="footer" data-close value="cancel">Cancel</button><button slot="footer" data-close value="ok">OK</button></bk-dialog>`);
    expect(document.activeElement).toBe(el.querySelector('[value="cancel"]'));
  });

  const twoFields = (attributes = "", second = "") => `<bk-dialog heading="Edit" ${attributes}><bk-input-text label="A"></bk-input-text>
    <bk-input-text label="B" ${second}></bk-input-text></bk-dialog>`;

  it("finds a field whose `autofocus` the app set as a property (React 19)", async () => {
    const el = await mount(twoFields());
    const [, b] = el.querySelectorAll("bk-input-text");
    b.autofocus = true;
    el.show();
    await el.updateComplete;
    expect(focused()).toBe(inner(b));
  });

  it("`autofocus` set as a property wins over Cancel of an alert dialog", async () => {
    const el = await mount(`<bk-dialog alert heading="Rename?"><bk-input-text label="Name"></bk-input-text>
      <button slot="footer" data-close value="cancel">Cancel</button></bk-dialog>`);
    const field = el.querySelector("bk-input-text")!;
    field.autofocus = true;
    el.show();
    await el.updateComplete;
    expect(focused()).toBe(inner(field));
  });

  it("with `autofocus` on the dialog, the dialog itself has the focus, also before an [autofocus] element (as on the native dialog)", async () => {
    for (const second of ["", "autofocus"]) {
      const el = await open(twoFields("autofocus", second));
      await new Promise((r) => setTimeout(r, 50));
      expect(focused()).toBe(native(el));
      el.close();
      await el.updateComplete;
    }
  });

  it("takes `autofocus` of the dialog as a property, also when the dialog opens in the same task as it renders", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = twoFields();
    const el = host.querySelector("bk-dialog")!;
    el.autofocus = true;
    el.show();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 50));
    expect(focused()).toBe(native(el));
  });

  it("`autofocus` on a drawer focuses the drawer itself", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    host.innerHTML = `<bk-drawer heading="Filters" autofocus><bk-input-text label="A"></bk-input-text></bk-drawer>`;
    const el = host.querySelector("bk-drawer")!;
    await el.updateComplete;
    el.show();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 50));
    expect(focused()).toBe(native(el));
  });

  it("a closed dialog with `autofocus` in the content does not take the first focus of the outer dialog", async () => {
    const el = await open(`<bk-dialog heading="Outer"><bk-dialog heading="Inner" autofocus></bk-dialog><bk-input-text label="A"></bk-input-text></bk-dialog>`);
    expect(focused()).toBe(inner(el.querySelector("bk-input-text")!));
  });

  it("the focus that the app sets in the `open` event stays", async () => {
    const el = await mount(twoFields());
    el.addEventListener("open", () => native(el).focus());
    el.show();
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 50));
    expect(focused()).toBe(native(el));
  });

  it("without a field the dialog itself has the focus", async () => {
    const el = await open(`<bk-dialog heading="Info"><p>Text</p><bk-button>More</bk-button></bk-dialog>`);
    expect(focused()).toBe(native(el));
  });
});

/** OKLCH lightness of a computed colour. */
const lightness = (color: string) => Number(/oklch\(([\d.]+)/.exec(color)?.[1]);
const bgOf = (el: Element) => lightness(getComputedStyle(el).backgroundColor);
/** The frame of a card is its inner `.card`. */
const cardFrame = (card: Element) => card.shadowRoot!.querySelector(".card")!;
/** The value of a token, resolved on a probe in the element. */
const tokenColor = (el: Element, name: string) => {
  const probe = document.createElement("div");
  probe.style.background = `var(${name})`;
  el.append(probe);
  const value = getComputedStyle(probe).backgroundColor;
  probe.remove();
  return value;
};
const layerMarkup = (theme: string, attrs = "") => `<div data-theme="${theme}">
  <bk-card id="page-card">Card</bk-card>
  <bk-surface layered><bk-card id="layered-card">Card</bk-card></bk-surface>
  <bk-dialog heading="Layers" ${attrs}><bk-surface bordered id="surface">Surface</bk-surface><bk-card id="card">Card</bk-card></bk-dialog>
</div>`;

describe("bk-dialog layers", () => {
  it("is one level above the page: the colour of a card on the page, and a card in it as a card in a layered container (dark)", async () => {
    const el = await mount(layerMarkup("dark"));
    el.show();
    await el.updateComplete;
    const page = el.parentElement!;
    const panel = bgOf(native(el));
    expect(getComputedStyle(native(el)).backgroundColor).toBe(getComputedStyle(cardFrame(page.querySelector("#page-card")!)).backgroundColor);
    expect(panel).toBeCloseTo(0.21, 2);
    expect(panel).toBeGreaterThan(lightness(tokenColor(page, "--bk-layer-base-bg")));
    const surface = bgOf(el.querySelector("#surface")!);
    expect(surface).toBeGreaterThan(panel);
    expect(getComputedStyle(cardFrame(el.querySelector("#card")!)).backgroundColor).toBe(getComputedStyle(cardFrame(page.querySelector("#layered-card")!)).backgroundColor);
    // The base of the content has the lightness of the dialog.
    expect(lightness(tokenColor(el, "--bk-bg"))).toBe(panel);
  });

  it("is one level above the page base also in a layered container (dark)", async () => {
    const el = await mount(`<div data-theme="dark"><bk-card id="page-card">Card</bk-card><bk-surface layered><bk-dialog heading="Layers"><bk-card id="card">Card</bk-card></bk-dialog></bk-surface></div>`);
    el.show();
    await el.updateComplete;
    expect(bgOf(native(el))).toBeCloseTo(0.21, 2);
    expect(bgOf(cardFrame(el.querySelector("#card")!))).toBeCloseTo(0.27, 2);
  });

  it("steps a floating dialog up from the overlay layer (dark)", async () => {
    const el = await mount(layerMarkup("dark", "floating"));
    el.show();
    await el.updateComplete;
    const panel = getComputedStyle(native(el)).backgroundColor;
    expect(panel).toBe(tokenColor(el.parentElement!, "--bk-layer-overlay-bg"));
    expect(bgOf(cardFrame(el.querySelector("#card")!))).toBeGreaterThan(lightness(panel));
  });

  it("--bk-dialog-content-level sets the level of the content", async () => {
    const el = await mount(layerMarkup("dark"));
    el.style.setProperty("--bk-dialog-content-level", "0");
    el.show();
    await el.updateComplete;
    const page = el.parentElement!;
    expect(getComputedStyle(cardFrame(el.querySelector("#card")!)).backgroundColor).toBe(getComputedStyle(cardFrame(page.querySelector("#page-card")!)).backgroundColor);
  });

  it("is white, and a card in it is white with the lines of a card in a layered container (light)", async () => {
    const el = await mount(layerMarkup("light"));
    el.show();
    await el.updateComplete;
    const page = el.parentElement!;
    expect(lightness(getComputedStyle(native(el)).backgroundColor)).toBe(1);
    const card = getComputedStyle(cardFrame(el.querySelector("#card")!));
    const layered = getComputedStyle(cardFrame(page.querySelector("#layered-card")!));
    expect(lightness(card.backgroundColor)).toBe(1);
    expect(card.backgroundColor).toBe(layered.backgroundColor);
    expect(card.borderTopColor).toBe(layered.borderTopColor);
  });
});

describe("bk-dialog body", () => {
  it("does not clip the shadow of a card at the end of the body, and keeps the gap to the footer", async () => {
    const el = await mount(`<bk-dialog heading="Shadow"><bk-card>Card</bk-card><bk-button slot="footer">OK</bk-button></bk-dialog>`);
    el.show();
    await el.updateComplete;
    const body = el.shadowRoot!.querySelector(".body")!;
    const footer = el.shadowRoot!.querySelector(".footer")!;
    const card = el.querySelector("bk-card")!.getBoundingClientRect();
    const end = body.getBoundingClientRect().bottom;
    // The visible part of the raised shadow (--bk-elev-1) and a focus ring end within --bk-space-2 (8px) under the card.
    expect(end - card.bottom).toBeGreaterThanOrEqual(8);
    const button = el.querySelector("bk-button")!.getBoundingClientRect();
    expect(Math.round(button.top - card.bottom)).toBe(Math.round(parseFloat(getComputedStyle(body).paddingBlockStart)));
    expect(parseFloat(getComputedStyle(footer).paddingBlockStart)).toBeGreaterThan(0);
  });
});


describe("stacked dialogs", () => {
  async function stack(innerTag = "bk-dialog", nested = true) {
    const outer = await mount(`<bk-dialog heading="Outer"><button id="opener">Open details</button></bk-dialog>`);
    const inner = document.createElement(innerTag) as BkDialog;
    inner.heading = "Inner";
    inner.innerHTML = `<form method="dialog"><input><button value="save">Save</button></form>
      <button data-close value="done">Done</button><button data-close value="cancel">Cancel</button>`;
    (nested ? outer : outer.parentElement!).append(inner);
    await inner.updateComplete;
    outer.show();
    await outer.updateComplete;
    const opener = outer.querySelector<HTMLButtonElement>("#opener")!;
    opener.focus();
    inner.show();
    await inner.updateComplete;
    return { outer, inner, opener };
  }

  for (const tag of ["bk-dialog", "bk-drawer"]) {
    for (const nested of [true, false]) {
      const context = `${tag}, ${nested ? "nested" : "siblings"}`;
      it(`${context}: data-close closes only the current modal and restores focus`, async () => {
        const { outer, inner, opener } = await stack(tag, nested);
        let outerCloses = 0;
        let innerCloses = 0;
        outer.addEventListener("close", () => outerCloses++);
        inner.addEventListener("close", () => innerCloses++);
        inner.querySelector<HTMLButtonElement>('[value="done"]')!.click();
        await inner.updateComplete;
        await settle();
        expect(inner.open).toBe(false);
        expect(inner.returnValue).toBe("done");
        expect(outer.open).toBe(true);
        expect(outer.returnValue).toBe("");
        expect(innerCloses).toBe(1);
        expect(outerCloses).toBe(0);
        expect(document.activeElement).toBe(opener);
      });

      it(`${context}: successive Esc presses close one modal at a time`, async () => {
        const { outer, inner } = await stack(tag, nested);
        inner.querySelector("input")!.focus();
        await userEvent.keyboard("{Escape}");
        await inner.updateComplete;
        expect(inner.open).toBe(false);
        expect(outer.open).toBe(true);
        await userEvent.keyboard("{Escape}");
        await outer.updateComplete;
        expect(outer.open).toBe(false);
      });
    }
  }

  it("three nested modals close from top to bottom, one per Escape", async () => {
    const { outer, inner } = await stack();
    const top = document.createElement("bk-dialog");
    top.heading = "Confirm";
    top.innerHTML = "<input>";
    inner.append(top);
    await top.updateComplete;
    top.show();
    await top.updateComplete;
    top.querySelector("input")!.focus();
    await userEvent.keyboard("{Escape}");
    await top.updateComplete;
    expect([outer.open, inner.open, top.open]).toEqual([true, true, false]);
    await userEvent.keyboard("{Escape}");
    await inner.updateComplete;
    expect([outer.open, inner.open, top.open]).toEqual([true, false, false]);
    await userEvent.keyboard("{Escape}");
    await outer.updateComplete;
    expect([outer.open, inner.open, top.open]).toEqual([false, false, false]);
  });

  it("an inner modal inside an app shadow root owns its close actions", async () => {
    const outer = await mount(`<bk-dialog heading="Outer"><div></div></bk-dialog>`);
    const root = outer.querySelector("div")!.attachShadow({ mode: "open" });
    const inner = document.createElement("bk-dialog");
    inner.heading = "Inner";
    inner.innerHTML = '<button data-close value="done">Done</button>';
    root.append(inner);
    await inner.updateComplete;
    outer.show();
    await outer.updateComplete;
    inner.show();
    await inner.updateComplete;
    inner.querySelector("button")!.click();
    await inner.updateComplete;
    expect(inner.open).toBe(false);
    expect(inner.returnValue).toBe("done");
    expect(outer.open).toBe(true);
  });

  it("a prevented cancel in the inner modal keeps the entire stack open", async () => {
    const { outer, inner } = await stack();
    let outerCancels = 0;
    outer.addEventListener("cancel", () => outerCancels++);
    inner.addEventListener("cancel", (e) => e.preventDefault());
    inner.querySelector<HTMLButtonElement>('[value="cancel"]')!.click();
    await inner.updateComplete;
    expect(inner.open).toBe(true);
    expect(outer.open).toBe(true);
    inner.querySelector("input")!.focus();
    await userEvent.keyboard("{Escape}");
    expect(inner.open).toBe(true);
    expect(outer.open).toBe(true);
    expect(outerCancels).toBe(0);
  });

  it("submitting the inner form closes only its dialog", async () => {
    const { outer, inner } = await stack();
    inner.querySelector("form")!.requestSubmit(inner.querySelector<HTMLButtonElement>('[value="save"]')!);
    await inner.updateComplete;
    expect(inner.open).toBe(false);
    expect(inner.returnValue).toBe("save");
    expect(outer.open).toBe(true);
  });

  it("the inner backdrop closes only the current modal", async () => {
    const { outer, inner } = await stack();
    clickBackdrop(inner);
    await inner.updateComplete;
    expect(inner.open).toBe(false);
    expect(outer.open).toBe(true);
  });

  it("the built-in close button closes only the current modal", async () => {
    const { outer, inner } = await stack();
    inner.shadowRoot!.querySelector<HTMLElement>('bk-button.close')!.click();
    await inner.updateComplete;
    expect(inner.open).toBe(false);
    expect(outer.open).toBe(true);
  });
});

describe("bk-dialog start visual", () => {
  const frames = (n: number) => new Promise<void>((r) => { const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : r()); step(n); });
  const height = (el: BkDialog) => el.shadowRoot!.querySelector<HTMLElement>(".header")!.style.getPropertyValue("--_bk-dialog-start");

  it("is measured once and not in each frame, and again when its size, the element or the place of the dialog changes", async () => {
    const el = await mount(`<bk-dialog heading="Shortcuts"><div slot="start" style="block-size: 20px; inline-size: 20px"></div>Body</bk-dialog>`);
    el.show();
    await el.updateComplete;
    const start = el.querySelector<HTMLElement>("[slot=start]")!;
    let reads = 0;
    const read = start.getBoundingClientRect.bind(start);
    start.getBoundingClientRect = () => { reads++; return read(); };
    await frames(3);
    expect(height(el)).toBe("20px");
    reads = 0;
    await frames(10);
    expect(reads).toBe(0);
    start.style.blockSize = "40px";
    await frames(3);
    expect(height(el)).toBe("40px");
    // The dialog moves in the document and still follows its visual.
    el.close();
    const other = document.createElement("div");
    document.body.append(other);
    other.append(el);
    el.show();
    start.style.blockSize = "30px";
    await frames(4);
    expect(height(el)).toBe("30px");
    start.remove();
    await frames(3);
    expect(height(el)).toBe("0px");
  });
});

describe("bk-dialog focus that the app sets in open", () => {
  const frames = async () => {
    for (let i = 0; i < 3; i++) await new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
  };
  const focused = () => {
    let a = document.activeElement;
    while (a?.shadowRoot?.activeElement) a = a.shadowRoot.activeElement;
    return a;
  };
  const inner = (el: Element) => el.shadowRoot!.querySelector("input, button")!;

  /** Builds the overlay as a framework does: the listener and `open` are there before the content renders. */
  const build = (tag: "bk-dialog" | "bk-drawer", content: string, onOpen: (el: BkDialog) => void) => {
    const host = document.createElement("div");
    host.innerHTML = `<${tag} heading="Rename" open>${content}</${tag}>`;
    const el = host.firstElementChild as BkDialog;
    el.addEventListener("open", () => onOpen(el));
    document.body.append(host);
    return el;
  };
  const cases: [string, string, (el: BkDialog) => Element][] = [
    ["a field of the library", `<bk-input-text label="Name"></bk-input-text><bk-input-text label="Email" data-target></bk-input-text>`, (el) => el.querySelector("[data-target]")!],
    ["a button of the library", `<bk-input-text label="Name"></bk-input-text><bk-button data-target>Help</bk-button>`, (el) => el.querySelector("[data-target]")!],
    ["a native button in the footer", `<input aria-label="Name"><button slot="footer" data-target>Save</button>`, (el) => el.querySelector("[data-target]")!],
    ["a field in a component of the app", `<test-settings-form></test-settings-form>`, (el) => el.querySelector("test-settings-form")!.shadowRoot!.querySelectorAll("bk-input-text")[1]],
  ];
  for (const tag of ["bk-dialog", "bk-drawer"] as const) {
    for (const [name, content, pick] of cases) {
      it(`${tag} that is built open: the focus on ${name} stays`, async () => {
        const el = build(tag, content, (d) => (pick(d) as HTMLElement).focus());
        await frames();
        const target = pick(el);
        expect(focused()).toBe(target.shadowRoot ? inner(target) : target);
      });
    }
  }

  it("keeps the focus when the dialog opens later with show()", async () => {
    const el = await mount(`<bk-dialog heading="Rename"><input aria-label="Name"><input aria-label="Email" data-target></bk-dialog>`);
    const target = el.querySelector<HTMLInputElement>("[data-target]")!;
    el.addEventListener("open", () => target.focus());
    el.show();
    await frames();
    expect(focused()).toBe(target);
  });

  it("fires open once, after the content rendered, and `updateComplete` includes it", async () => {
    let opened = 0;
    const el = build("bk-dialog", `<bk-input-text label="Name"></bk-input-text>`, () => opened++);
    await el.updateComplete;
    expect(opened).toBe(1);
    expect(focused()).toBe(inner(el.querySelector("bk-input-text")!));
    await frames();
    expect(opened).toBe(1);
  });

  it("does not fire open for a dialog that closes before its content rendered", async () => {
    let opened = 0;
    const el = build("bk-dialog", `<bk-input-text label="Name"></bk-input-text>`, () => opened++);
    queueMicrotask(() => el.close());
    await frames();
    expect(native(el).open).toBe(false);
    expect(opened).toBe(0);
  });
});
