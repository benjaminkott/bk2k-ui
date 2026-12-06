import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-dialog.js";
import type { BkDialog } from "./bk-dialog.js";
import { confirmDialog, promptDialog } from "./confirm.js";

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

