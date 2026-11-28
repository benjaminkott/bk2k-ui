import { afterEach, describe, expect, it } from "vitest";
import "./bk-action-bar.js";
import type { BkActionBar } from "./bk-action-bar.js";

async function mount(markup: string): Promise<BkActionBar> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const bar = host.querySelector("bk-action-bar")!;
  await bar.updateComplete;
  return bar;
}
const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

afterEach(() => (document.body.innerHTML = ""));

describe("bk-action-bar", () => {
  it("is hidden at 0 and shows while count is above 0", async () => {
    const bar = await mount(`<bk-action-bar></bk-action-bar>`);
    expect(getComputedStyle(bar).display).toBe("none");
    bar.count = 3;
    await bar.updateComplete;
    await frame();
    expect(getComputedStyle(bar).display).not.toBe("none");
    bar.count = 0;
    await bar.updateComplete;
    await new Promise((r) => setTimeout(r, 300));
    expect(getComputedStyle(bar).display).toBe("none");
  });

  it("shows the count with the locale's number format and a named group", async () => {
    const bar = await mount(`<bk-action-bar count="1200" lang="de"><button>Delete</button></bk-action-bar>`);
    expect(bar.shadowRoot!.querySelector("[part=count]")!.textContent).toBe("1.200 ausgewählt");
    expect(bar.shadowRoot!.querySelector("[role=group]")!.getAttribute("aria-label")).toBe("Aktionen für die Auswahl");
  });

  it("the clear button fires close (no bubbling)", async () => {
    const bar = await mount(`<bk-action-bar count="2"></bk-action-bar>`);
    let own = 0;
    let outer = 0;
    bar.addEventListener("close", () => own++);
    document.body.addEventListener("close", () => outer++);
    bar.shadowRoot!.querySelector<HTMLElement>("[part=clear]")!.click();
    expect(own).toBe(1);
    expect(outer).toBe(0);
    expect(bar.count).toBe(2);
  });

  it("slots the actions", async () => {
    const bar = await mount(`<bk-action-bar count="2"><button id="a">Go</button></bk-action-bar>`);
    expect(bar.shadowRoot!.querySelector("slot")!.assignedElements()[0].id).toBe("a");
  });

  it("the surface reads its tokens", async () => {
    const bar = await mount(`<bk-action-bar count="2" style="--bk-action-bar-radius: 7px; --bk-action-bar-padding: 9px"></bk-action-bar>`);
    const base = getComputedStyle(bar.shadowRoot!.querySelector("[part=base]")!);
    expect(base.borderTopLeftRadius).toBe("7px");
    expect(base.paddingTop).toBe("9px");
  });
});
