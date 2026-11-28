import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-code.js";
import { dedent, type BkCode } from "./bk-code.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.firstElementChild as T & { updateComplete: Promise<unknown> };
  await el.updateComplete;
  return el;
}

afterEach(() => {
  document.body.innerHTML = "";
  vi.restoreAllMocks();
});

describe("bk-code", () => {
  it("html shows highlighted code: spans and text only, in token colours; copy gives the plain text", async () => {
    const el = await mount<BkCode>(`<bk-code language="ts" copyable>ignored while html is set</bk-code>`);
    el.html = `<span class="hljs-keyword">const</span> a = <span class="hljs-string" onclick="x()" style="color:red">"b"</span>;<img src=x onerror="window.__bad = 1"><script>window.__bad = 1</script><a href="#">link</a>\n<span class="hljs-comment">// done</span>`;
    await el.updateComplete;
    const code = el.shadowRoot!.querySelector("code")!;
    expect(el.code).toBe(`const a = "b";window.__bad = 1link\n// done`);
    expect([...code.querySelectorAll("*")].map((n) => n.localName)).toEqual(["span", "span", "span"]);
    const [keyword, text] = [...code.querySelectorAll("span")];
    expect(text.attributes.length).toBe(1);
    expect((window as unknown as { __bad?: number }).__bad).toBeUndefined();
    expect(getComputedStyle(keyword).color).not.toBe(getComputedStyle(code).color);
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await el.copy();
    expect(write).toHaveBeenCalledWith(el.code);
    // Without html the text content shows again.
    el.html = undefined;
    await el.updateComplete;
    expect(el.code).toBe("ignored while html is set");
  });

  it("dedents and trims the text", () => {
    expect(dedent("\n    a\n      b\n    c\n  ")).toBe("a\n  b\nc");
  });

  it("shows the text in a pre, follows content changes", async () => {
    const el = await mount<BkCode>(`<bk-code language="bash">
      npm install
      npm test
    </bk-code>`);
    expect(el.shadowRoot!.querySelector("pre")!.textContent).toBe("npm install\nnpm test");
    expect(el.shadowRoot!.querySelector(".language")!.textContent).toBe("bash");
    el.textContent = "make check";
    await settle();
    await el.updateComplete;
    expect(el.code).toBe("make check");
  });

  it("the pre scrolls by keyboard unless wrapped", async () => {
    const el = await mount<BkCode>(`<bk-code>x</bk-code>`);
    expect(el.shadowRoot!.querySelector("pre")!.getAttribute("tabindex")).toBe("0");
    el.wrap = true;
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("pre")!.hasAttribute("tabindex")).toBe(false);
  });

  it("copies the text and announces it", async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    vi.spyOn(navigator.clipboard, "writeText").mockImplementation(write);
    const el = await mount<BkCode>(`<bk-code copyable lang="de">echo hi</bk-code>`);
    const button = el.shadowRoot!.querySelector("bk-button")!;
    expect(button.getAttribute("label")).toBe("Kopieren");
    await el.copy();
    await el.updateComplete;
    expect(write).toHaveBeenCalledWith("echo hi");
    expect(el.shadowRoot!.querySelector("[aria-live]")!.textContent).toBe("Kopiert");
    expect(button.getAttribute("label")).toBe("Kopiert");
  });

  it("has no copy button unless copyable", async () => {
    const el = await mount<BkCode>(`<bk-code>x</bk-code>`);
    expect(el.shadowRoot!.querySelector("bk-button")).toBeNull();
  });

  it("live keeps the end in view as text arrives, until the reader scrolls up", async () => {
    const lines = (n: number) => Array.from({ length: n }, (_, i) => `line ${i}`).join("\n");
    const el = await mount<BkCode>(`<bk-code live style="--bk-code-max-height: 80px">${lines(20)}</bk-code>`);
    const pre = el.shadowRoot!.querySelector("pre")!;
    const atEnd = () => pre.scrollHeight - pre.scrollTop - pre.clientHeight < 2;
    expect(pre.scrollHeight).toBeGreaterThan(pre.clientHeight);
    expect(atEnd()).toBe(true);
    expect(pre.tabIndex).toBe(0);
    el.textContent = lines(40);
    await settle();
    await el.updateComplete;
    expect(atEnd()).toBe(true);
    // Scrolled up: new text leaves the reader where they are.
    pre.scrollTop = 0;
    el.textContent = lines(60);
    await settle();
    await el.updateComplete;
    expect(pre.scrollTop).toBe(0);
  });

  it("label is the caption in the header, in place of the language", async () => {
    const el = await mount<BkCode>(`<bk-code language="bash" label="Result" tone="danger">fail</bk-code>`);
    expect(el.shadowRoot!.querySelector("[part=language]")!.textContent).toBe("Result");
    expect(el.getAttribute("tone")).toBe("danger");
    const plain = await mount<BkCode>(`<bk-code>ok</bk-code>`);
    expect(plain.shadowRoot!.querySelector("[part=header]")).toBeNull();
  });

  it("verbatim keeps blank lines and indentation", async () => {
    const el = await mount<BkCode>(`<bk-code verbatim>\n    a\n      b\n</bk-code>`);
    expect(el.code).toBe("\n    a\n      b\n");
    el.verbatim = false;
    await el.updateComplete;
    expect(el.code).toBe("a\n  b");
  });
});

describe("bk-code translation", () => {
  it("the code is not translated by a page translator", async () => {
    const el = await mount<BkCode>(`<bk-code>const a = 1;</bk-code>`);
    expect(el.shadowRoot!.querySelector("pre")!.getAttribute("translate")).toBe("no");
  });
});
