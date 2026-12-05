import { afterEach, describe, expect, it } from "vitest";
import "./bk-drop-target.js";
import type { BkDropTarget } from "./bk-drop-target.js";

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
});
