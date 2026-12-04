import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-button-copy.js";
import "./bk-input-text.js";
import type { BkButtonCopy } from "./bk-button-copy.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host;
}
const inner = (el: BkButtonCopy) => el.shadowRoot!.querySelector<HTMLElement>("[part=button]")!;
const live = (el: BkButtonCopy) => el.shadowRoot!.querySelector("[aria-live]")!.textContent;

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

describe("bk-button-copy", () => {
  it("passes tone to its button: a solid accent copy is the main action of a region", async () => {
    const host = await mount(`<bk-button-copy value="x" variant="solid" tone="accent">Copy text</bk-button-copy>`);
    const b = inner(host.querySelector("bk-button-copy")!);
    expect([b.getAttribute("variant"), b.getAttribute("tone")]).toEqual(["solid", "accent"]);
  });

  it("is an icon button named by i18n, copies `value`, shows a check and announces it", async () => {
    mockClipboard();
    const host = await mount(`<bk-button-copy value="npm i" lang="de"></bk-button-copy>`);
    const el = host.querySelector("bk-button-copy")!;
    expect(inner(el).localName).toBe("bk-button");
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

  it("shows one tooltip only: the built-in one of the icon button, which says Copied after a copy", async () => {
    mockClipboard();
    const host = await mount(`<bk-button-copy value="npm i"></bk-button-copy>`);
    const el = host.querySelector("bk-button-copy")!;
    expect(el.shadowRoot!.querySelectorAll("bk-tooltip").length).toBe(0);
    expect(inner(el).shadowRoot!.querySelectorAll("bk-tooltip").length).toBe(1);
    inner(el).click();
    await settle();
    await el.updateComplete;
    await (inner(el) as unknown as { updateComplete: Promise<unknown> }).updateComplete;
    expect(inner(el).shadowRoot!.querySelector("bk-tooltip")!.content).toBe("Copied");
  });

  it("goes back to the copy icon after two seconds", async () => {
    mockClipboard();
    const host = await mount(`<bk-button-copy value="x"></bk-button-copy>`);
    const el = host.querySelector("bk-button-copy")!;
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
      <bk-button-copy for="k"></bk-button-copy><bk-button-copy for="t"></bk-button-copy>`);
    const [a, b] = host.querySelectorAll("bk-button-copy");
    expect(a.text).toBe("secret");
    expect(b.text).toBe("Hello");
  });

  it("in the end slot of a bk-input-text it copies the field", async () => {
    mockClipboard();
    const host = await mount(`<bk-input-text readonly value="https://example.com/a" label="Link"><bk-button-copy slot="end" size="sm"></bk-button-copy></bk-input-text>`);
    const el = host.querySelector("bk-button-copy")!;
    await el.copy();
    expect(write).toHaveBeenCalledWith("https://example.com/a");
  });

  it("fires a cancelable copy ClipboardEvent; setData replaces the text", async () => {
    mockClipboard();
    const host = await mount(`<bk-button-copy value="a"></bk-button-copy>`);
    const el = host.querySelector("bk-button-copy")!;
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
    const host = await mount(`<bk-button-copy value="z"></bk-button-copy>`);
    expect(await host.querySelector("bk-button-copy")!.copy()).toBe(true);
    expect(exec).toHaveBeenCalledWith("copy");
  });

  it("with a label it is a labelled button that says Copied", async () => {
    mockClipboard();
    const host = await mount(`<bk-button-copy value="a">Copy link</bk-button-copy>`);
    const el = host.querySelector("bk-button-copy")!;
    await el.updateComplete;
    expect(inner(el).localName).toBe("bk-button");
    expect(inner(el).getAttribute("variant")).toBe("outline");
    await el.copy();
    await el.updateComplete;
    expect(inner(el).textContent!.trim()).toBe("Copied");
  });

  it("does nothing while disabled", async () => {
    mockClipboard();
    const host = await mount(`<bk-button-copy value="a" disabled></bk-button-copy>`);
    inner(host.querySelector("bk-button-copy")!).click();
    await settle();
    expect(write).not.toHaveBeenCalled();
  });
});

describe("bk-button-copy failing clipboard", () => {
  function failClipboard() {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    vi.spyOn(document, "execCommand").mockReturnValue(false);
  }

  it("shows the danger error state, announces it and fires copyfailed with the error", async () => {
    failClipboard();
    const host = await mount(`<bk-button-copy value="x"></bk-button-copy>`);
    const el = host.querySelector("bk-button-copy") as BkButtonCopy;
    const seen: Error[] = [];
    host.addEventListener("copyfailed", (e) => seen.push((e as CustomEvent<{ error: Error }>).detail.error));
    expect(await el.copy()).toBe(false);
    await el.updateComplete;
    expect(seen).toHaveLength(1);
    expect(seen[0].message).toBe("denied");
    expect(el.failed).toBe(true);
    expect(el.copied).toBe(false);
    expect(inner(el).getAttribute("tone")).toBe("danger");
    expect(inner(el).getAttribute("icon")).toBe("error");
    expect(inner(el).getAttribute("label")).toBe("Cannot copy.");
    expect(live(el)).toBe("Cannot copy.");
  });

  it("goes back to rest after two seconds and keeps the insecure-context fallback", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    const exec = vi.spyOn(document, "execCommand").mockReturnValue(true);
    const host = await mount(`<bk-button-copy value="x"></bk-button-copy>`);
    const el = host.querySelector("bk-button-copy") as BkButtonCopy;
    expect(await el.copy()).toBe(true);
    expect(exec).toHaveBeenCalledWith("copy");
    exec.mockReturnValue(false);
    vi.useFakeTimers();
    expect(await el.copy()).toBe(false);
    vi.advanceTimersByTime(2100);
    await el.updateComplete;
    expect(el.failed).toBe(false);
    expect(inner(el).getAttribute("tone")).toBe("neutral");
  });
});
