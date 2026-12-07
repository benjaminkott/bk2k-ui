import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-drop-target.js";
import { receivingState, type BkDropTarget } from "./bk-drop-target.js";

const TYPE = "application/x-test-item";

async function mount(markup = `<bk-drop-target accept="${TYPE}"><p>Content <b>inside</b></p></bk-drop-target>`) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const t = host.querySelector<BkDropTarget>("bk-drop-target")!;
  await t.updateComplete;
  return t;
}

function drag(target: Element, type: string, data: Record<string, string> = { [TYPE]: "42" }) {
  const dataTransfer = new DataTransfer();
  for (const [k, v] of Object.entries(data)) dataTransfer.setData(k, v);
  const ev = new DragEvent(type, { dataTransfer, bubbles: true, composed: true, cancelable: true });
  target.dispatchEvent(ev);
  return ev;
}
const receiving = (t: Element) => t.matches(":state(receiving)");

afterEach(() => (document.body.innerHTML = ""));

describe("bk-drop-target", () => {
  it("allows the drop of an accepted drag and draws the outline while it is over", async () => {
    const t = await mount();
    const over = drag(t.querySelector("p")!, "dragover");
    expect(over.defaultPrevented).toBe(true);
    expect(receiving(t)).toBe(true);
    expect(getComputedStyle(t).outlineStyle).toBe("dashed");
  });

  it("lets a drag of another type pass through", async () => {
    const t = await mount();
    const over = drag(t.querySelector("p")!, "dragover", { "text/plain": "x" });
    expect(over.defaultPrevented).toBe(false);
    expect(receiving(t)).toBe(false);
    expect(getComputedStyle(t).outlineStyle).toBe("none");
  });

  it("keeps the outline while the drag moves between elements inside, and drops it on leave", async () => {
    const t = await mount();
    const p = t.querySelector("p")!, b = t.querySelector("b")!;
    drag(p, "dragenter");
    drag(b, "dragenter");
    drag(p, "dragleave");
    expect(receiving(t)).toBe(true);
    drag(b, "dragleave");
    expect(receiving(t)).toBe(false);
  });

  it("hands the native drop to the app with its data, and ends the outline", async () => {
    const t = await mount();
    let got = "";
    t.addEventListener("drop", (e) => (got = e.dataTransfer!.getData(TYPE)));
    drag(t.querySelector("p")!, "dragenter");
    const drop = drag(t.querySelector("p")!, "drop");
    expect(drop.defaultPrevented).toBe(true);
    expect(got).toBe("42");
    expect(receiving(t)).toBe(false);
  });

  it("takes every drag without accept", async () => {
    const t = await mount(`<bk-drop-target><p>x</p></bk-drop-target>`);
    const over = drag(t, "dragover", { "text/plain": "x" });
    expect(over.defaultPrevented).toBe(true);
    expect(receiving(t)).toBe(true);
  });

  it("refuses an accepted drag when disabled, so the browser does not open a dropped file", async () => {
    const t = await mount();
    let dropped = false;
    t.addEventListener("drop", () => (dropped = true));
    t.disabled = true;
    await t.updateComplete;
    const over = drag(t.querySelector("p")!, "dragover");
    expect(over.defaultPrevented).toBe(true);
    expect(over.dataTransfer!.dropEffect).toBe("none");
    expect(receiving(t)).toBe(false);
    const drop = drag(t.querySelector("p")!, "drop");
    expect(drop.defaultPrevented).toBe(true);
    expect(dropped).toBe(false);
    // A drag of another type still passes through.
    expect(drag(t.querySelector("p")!, "dragover", { "text/plain": "x" }).defaultPrevented).toBe(false);
  });

  it("marks each accepted type of the drag with a state of its own", async () => {
    const GROUP = "application/x-test-group";
    const t = await mount(`<bk-drop-target accept="${TYPE} ${GROUP}"><p>x</p></bk-drop-target>`);
    const p = t.querySelector("p")!;
    drag(p, "dragenter");
    expect(t.matches(":state(receiving-application-x-test-item)")).toBe(true);
    expect(t.matches(":state(receiving-application-x-test-group)")).toBe(false);
    expect(t.receivingTypes).toEqual([TYPE]);
    drag(p, "dragleave");
    expect(t.matches(":state(receiving-application-x-test-item)")).toBe(false);
    expect(t.receivingTypes).toEqual([]);
    drag(p, "dragenter", { [GROUP]: "g" });
    expect(t.matches(":state(receiving-application-x-test-group)")).toBe(true);
    expect(t.matches(":state(receiving-application-x-test-item)")).toBe(false);
    expect(receivingState("Files")).toBe("receiving-files");
  });

  it("compares the types without case, as the browser gives them in lower case", async () => {
    const t = await mount(`<bk-drop-target accept="Application/X-Test-Item"><p>x</p></bk-drop-target>`);
    expect(drag(t.querySelector("p")!, "dragover").defaultPrevented).toBe(true);
    expect(t.matches(":state(receiving-application-x-test-item)")).toBe(true);
  });

  it("ends the outline when the drag ends somewhere else or sends no more dragover", async () => {
    const t = await mount();
    drag(t.querySelector("p")!, "dragenter");
    drag(document.body, "dragend");
    expect(receiving(t)).toBe(false);
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      drag(t.querySelector("p")!, "dragover");
      vi.advanceTimersByTime(900);
      drag(t.querySelector("p")!, "dragover");
      vi.advanceTimersByTime(900);
      expect(receiving(t)).toBe(true);
      vi.advanceTimersByTime(200);
      expect(receiving(t)).toBe(false);
    } finally {
      vi.useRealTimers();
    }
  });

  it("stops the drop of a disabled type only: a removed type passes through", async () => {
    const GROUP = "application/x-test-group";
    const t = await mount(`<bk-drop-target accept="${TYPE} ${GROUP}"><p>x</p></bk-drop-target>`);
    t.accept = TYPE;
    expect(drag(t.querySelector("p")!, "dragover", { [GROUP]: "g" }).defaultPrevented).toBe(false);
    expect(drag(t.querySelector("p")!, "dragover").defaultPrevented).toBe(true);
  });
});

describe("bk-drop-target scope=page", () => {
  const FILES = { "text/plain": "a file" };
  const page = () => mount(`<p id="elsewhere">Page</p><bk-drop-target scope="page" accept="text/plain">Drop to upload.</bk-drop-target>`);
  const overlay = (t: BkDropTarget) => t.shadowRoot!.querySelector<HTMLElement>("[part=overlay]")!;
  const open = (t: BkDropTarget) => overlay(t).matches(":popover-open");

  it("takes no space and shows no overlay without a drag", async () => {
    const t = await page();
    expect(getComputedStyle(t).display).toBe("contents");
    expect(open(t)).toBe(false);
    expect(getComputedStyle(overlay(t)).display).toBe("none");
  });

  it("shows its content as an overlay while an accepted drag is anywhere on the page", async () => {
    const t = await page();
    const elsewhere = document.getElementById("elsewhere")!;
    const enter = drag(elsewhere, "dragenter", FILES);
    expect(enter.defaultPrevented).toBe(true);
    expect(open(t)).toBe(true);
    expect(receiving(t)).toBe(true);
    expect(t.matches(":state(receiving-text-plain)")).toBe(true);
    // The overlay comes under the pointer: an enter on it, then a leave of the element below.
    drag(overlay(t), "dragenter", FILES);
    drag(elsewhere, "dragleave", FILES);
    expect(open(t)).toBe(true);
    const over = drag(overlay(t), "dragover", FILES);
    expect(over.defaultPrevented).toBe(true);
    // The drag leaves the window.
    drag(overlay(t), "dragleave", FILES);
    expect(open(t)).toBe(false);
    expect(receiving(t)).toBe(false);
  });

  it("lets a drag of another type pass through", async () => {
    const t = await page();
    const enter = drag(document.getElementById("elsewhere")!, "dragenter", { [TYPE]: "x" });
    expect(enter.defaultPrevented).toBe(false);
    expect(open(t)).toBe(false);
  });

  it("hands a drop anywhere to the app as a drop on the target", async () => {
    const t = await page();
    const got: string[] = [];
    t.addEventListener("drop", (e) => got.push(e.dataTransfer!.getData("text/plain")));
    drag(document.body, "dragenter", FILES);
    const drop = drag(overlay(t), "drop", FILES);
    expect(drop.defaultPrevented).toBe(true);
    expect(got).toEqual(["a file"]);
    expect(open(t)).toBe(false);
    // A drop that misses the overlay reaches the target too, once.
    drag(document.body, "dragenter", FILES);
    const missed = drag(document.getElementById("elsewhere")!, "drop", FILES);
    expect(missed.defaultPrevented).toBe(true);
    expect(got).toEqual(["a file", "a file"]);
    expect(open(t)).toBe(false);
  });

  it("closes the overlay on Escape and when the drag ends", async () => {
    const t = await page();
    drag(document.body, "dragenter", FILES);
    document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(open(t)).toBe(false);
    drag(document.body, "dragenter", FILES);
    drag(document.body, "dragend", FILES);
    expect(open(t)).toBe(false);
    expect(receiving(t)).toBe(false);
  });

  it("does nothing while disabled, and stops listening when it leaves the page", async () => {
    const t = await page();
    t.disabled = true;
    await t.updateComplete;
    expect(drag(document.body, "dragenter", FILES).defaultPrevented).toBe(false);
    expect(open(t)).toBe(false);
    t.disabled = false;
    await t.updateComplete;
    t.remove();
    expect(drag(document.body, "dragenter", FILES).defaultPrevented).toBe(false);
  });
});
