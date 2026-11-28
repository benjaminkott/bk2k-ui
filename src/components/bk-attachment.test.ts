import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-attachment.js";
import type { BkAttachment } from "./bk-attachment.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector<BkAttachment>("bk-attachment")!;
  await el.updateComplete;
  return el;
}
const img = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='20'/%3E";

afterEach(() => (document.body.innerHTML = ""));

describe("bk-attachment", () => {
  it("a file shows its name; an image is a thumbnail button that fires select", async () => {
    const file = await mount(`<bk-attachment name="notes.md"></bk-attachment>`);
    expect(file.shadowRoot!.querySelector(".name")!.textContent).toBe("notes.md");
    expect(file.shadowRoot!.querySelector("[part=thumb]")).toBeNull();
    const image = await mount(`<bk-attachment name="shot.png" src="${img}"></bk-attachment>`);
    const thumb = image.shadowRoot!.querySelector<HTMLButtonElement>("[part=thumb]")!;
    expect(thumb.getAttribute("aria-label")).toBe("View shot.png");
    const select = vi.fn();
    document.body.addEventListener("select", select);
    thumb.click();
    expect(select).toHaveBeenCalledTimes(1);
    document.body.removeEventListener("select", select);
  });

  it("the remove button is named after the file and fires remove", async () => {
    const el = await mount(`<bk-attachment name="notes.md"></bk-attachment>`);
    const remove = el.shadowRoot!.querySelector<HTMLElement & { label: string }>("[part=remove]")!;
    expect(remove.label).toBe("Remove notes.md");
    const onRemove = vi.fn();
    el.addEventListener("remove", onRemove);
    remove.click();
    expect(onRemove).toHaveBeenCalledTimes(1);
  });

  it("uploading shows a spinner; failed tells screen readers why", async () => {
    const el = await mount(`<bk-attachment name="a.png" state="uploading"></bk-attachment>`);
    expect(el.shadowRoot!.querySelector("bk-spinner")).not.toBeNull();
    el.state = "failed";
    el.error = "Too large";
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("bk-spinner")).toBeNull();
    expect(el.shadowRoot!.querySelector(".sr-only")!.textContent).toBe("Too large");
    expect(getComputedStyle(el.shadowRoot!.querySelector(".tile")!).borderTopColor).not.toBe(
      getComputedStyle((await mount(`<bk-attachment name="b"></bk-attachment>`)).shadowRoot!.querySelector(".tile")!).borderTopColor);
  });

  it("is a group named by the file", async () => {
    const el = await mount(`<bk-attachment name="notes.md"></bk-attachment>`);
    const internals = (el as unknown as { internals: ElementInternals }).internals;
    expect(internals.role).toBe("group");
    expect(internals.ariaLabel).toBe("notes.md");
  });

  it("progress shows the bar and percentage instead of the spinner on a file", async () => {
    const el = await mount(`<bk-attachment name="a.pdf" state="uploading" progress="0.25"></bk-attachment>`);
    const root = el.shadowRoot!;
    expect(root.querySelector("bk-spinner")).toBeNull();
    expect(root.querySelector(".pct")!.textContent).toBe("25%");
    expect(root.querySelector("bk-progress")!.getAttribute("value")).toBe("25");
  });

  it("retryable shows a retry button on a failed file that fires retry", async () => {
    const el = await mount(`<bk-attachment name="a.pdf" state="failed" retryable></bk-attachment>`);
    let n = 0;
    el.addEventListener("retry", () => n++);
    el.shadowRoot!.querySelector<HTMLElement>(".retry")!.click();
    expect(n).toBe(1);
    el.retryable = false;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".retry")).toBeNull();
  });
});
