import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-copy-button.js";
import "./bk-input.js";
import type { BkCopyButton } from "./bk-copy-button.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host;
}
const inner = (el: BkCopyButton) => el.shadowRoot!.querySelector<HTMLElement>("[part=button]")!;
const live = (el: BkCopyButton) => el.shadowRoot!.querySelector("[aria-live]")!.textContent;

let write: ReturnType<typeof vi.fn<(text: string) => Promise<void>>>;
function mockClipboard() {
  write = vi.fn<(text: string) => Promise<void>>().mockResolvedValue(undefined);
  vi.spyOn(navigator.clipboard, "writeText").mockImplementation(write);
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
  vi.useRealTimers();
});

describe("bk-copy-button", () => {
  it("is an icon button named by i18n, copies `value`, shows a check and announces it", async () => {
    mockClipboard();
    const host = await mount(`<bk-copy-button value="npm i" lang="de"></bk-copy-button>`);
    const el = host.querySelector("bk-copy-button")!;
    expect(inner(el).localName).toBe("bk-icon-button");
    expect(inner(el).getAttribute("label")).toBe("Kopieren");
    inner(el).click();
    await settle();
    await el.updateComplete;
    expect(write).toHaveBeenCalledWith("npm i");
    expect(el.copied).toBe(true);
    expect(inner(el).getAttribute("icon")).toBe("check");
    expect(inner(el).getAttribute("label")).toBe("Kopiert");
    expect(live(el)).toBe("Kopiert");
  });

  it("goes back to the copy icon after two seconds", async () => {
    mockClipboard();
    const host = await mount(`<bk-copy-button value="x"></bk-copy-button>`);
    const el = host.querySelector("bk-copy-button")!;
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    await el.copy();
    await el.updateComplete;
    expect(inner(el).getAttribute("icon")).toBe("check");
    vi.advanceTimersByTime(2100);
    await el.updateComplete;
    expect(inner(el).getAttribute("icon")).toBe("copy");
    expect(live(el)).toBe("");
  });

  it("copies the element named by `for`: its value, else its text", async () => {
    mockClipboard();
    const host = await mount(`<input id="k" value="secret"><p id="t">  Hello  </p>
      <bk-copy-button for="k"></bk-copy-button><bk-copy-button for="t"></bk-copy-button>`);
    const [a, b] = host.querySelectorAll("bk-copy-button");
    expect(a.text).toBe("secret");
    expect(b.text).toBe("Hello");
  });

  it("in the end slot of a bk-input it copies the field", async () => {
    mockClipboard();
    const host = await mount(`<bk-input readonly value="https://example.com/a" label="Link"><bk-copy-button slot="end" size="sm"></bk-copy-button></bk-input>`);
    const el = host.querySelector("bk-copy-button")!;
    await el.copy();
    expect(write).toHaveBeenCalledWith("https://example.com/a");
  });

  it("fires a cancelable copy ClipboardEvent; setData replaces the text", async () => {
    mockClipboard();
    const host = await mount(`<bk-copy-button value="a"></bk-copy-button>`);
    const el = host.querySelector("bk-copy-button")!;
    let seen: Event | undefined;
    const cancel = (e: Event) => { seen = e; e.preventDefault(); };
    document.addEventListener("copy", cancel);
    expect(await el.copy()).toBe(false);
    document.removeEventListener("copy", cancel);
    expect(seen).toBeInstanceOf(ClipboardEvent);
    expect(seen!.bubbles && seen!.composed).toBe(true);
    expect(write).not.toHaveBeenCalled();
    el.addEventListener("copy", (e) => {
      (e as ClipboardEvent).clipboardData!.setData("text/plain", "b");
      e.preventDefault();
    }, { once: true });
    expect(await el.copy()).toBe(true);
    expect(write).toHaveBeenCalledWith("b");
  });

  it("falls back to execCommand when the Clipboard API refuses", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    const exec = vi.spyOn(document, "execCommand").mockReturnValue(true);
    const host = await mount(`<bk-copy-button value="z"></bk-copy-button>`);
    expect(await host.querySelector("bk-copy-button")!.copy()).toBe(true);
    expect(exec).toHaveBeenCalledWith("copy");
  });

  it("with a label it is a labelled button that says Copied", async () => {
    mockClipboard();
    const host = await mount(`<bk-copy-button value="a">Copy link</bk-copy-button>`);
    const el = host.querySelector("bk-copy-button")!;
    await el.updateComplete;
    expect(inner(el).localName).toBe("bk-button");
    expect(inner(el).getAttribute("variant")).toBe("outline");
    await el.copy();
    await el.updateComplete;
    expect(inner(el).textContent!.trim()).toBe("Copied");
  });

  it("does nothing while disabled", async () => {
    mockClipboard();
    const host = await mount(`<bk-copy-button value="a" disabled></bk-copy-button>`);
    inner(host.querySelector("bk-copy-button")!).click();
    await settle();
    expect(write).not.toHaveBeenCalled();
  });
});
