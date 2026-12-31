import { afterEach, describe, expect, it, vi } from "vitest";
import { settled } from "../testing.js";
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
    await settled(el);
    const atEnd = () => pre.scrollHeight - pre.scrollTop - pre.clientHeight < 2;
    expect(pre.scrollHeight).toBeGreaterThan(pre.clientHeight);
    expect(atEnd()).toBe(true);
    expect(pre.tabIndex).toBe(0);
    // Two texts in one frame: the second one comes before the block scrolled for the first one.
    el.textContent = lines(30);
    await el.updateComplete;
    el.textContent = lines(40);
    await settled(el);
    expect(atEnd()).toBe(true);
    // Scrolled up: new text leaves the reader where they are.
    pre.scrollTop = 0;
    el.textContent = lines(60);
    await settle();
    await el.updateComplete;
    expect(pre.scrollTop).toBe(0);
  });

  it("shows a long heading in full beside the language and copy button in a narrow block", async () => {
    const el = await mount<BkCode>(`<bk-code heading="Add a language or change wording" language="ts" copyable>x</bk-code>`);
    el.style.width = "280px";
    for (const dir of ["ltr", "rtl"]) {
      el.dir = dir;
      const heading = el.shadowRoot!.querySelector<HTMLElement>("[part=heading]")!;
      const range = document.createRange();
      range.selectNodeContents(heading);
      const box = heading.getBoundingClientRect();
      const lines = [...range.getClientRects()];
      expect(lines.length).toBeGreaterThan(1);
      for (const line of lines) {
        expect(line.left).toBeGreaterThanOrEqual(box.left - 1);
        expect(line.right).toBeLessThanOrEqual(box.right + 1);
        expect(line.bottom).toBeLessThanOrEqual(box.bottom + 1);
      }
    }
  });

  it("heading is the caption in the header and the danger tone marks it", async () => {
    const el = await mount<BkCode>(`<bk-code language="bash" heading="Result" tone="danger">fail</bk-code>`);
    expect(el.shadowRoot!.querySelector("[part=heading]")!.textContent).toBe("Result");
    expect(el.getAttribute("tone")).toBe("danger");
    const plain = await mount<BkCode>(`<bk-code>ok</bk-code>`);
    expect(plain.shadowRoot!.querySelector("[part=header]")!.hasAttribute("hidden")).toBe(true);
  });

  it("verbatim keeps blank lines and indentation", async () => {
    const el = await mount<BkCode>(`<bk-code verbatim>\n    a\n      b\n</bk-code>`);
    expect(el.code).toBe("\n    a\n      b\n");
    el.verbatim = false;
    await el.updateComplete;
    expect(el.code).toBe("a\n  b");
  });
});

describe("bk-code lines", () => {
  it("highlight marks the right lines and describes them; the copied text has no numbers", async () => {
    const el = await mount<BkCode>(`<bk-code line-numbers start-line="11" highlight="12-13" copyable>const a = 1;\nconst b = 2;\nrun(a, b);\ndone();</bk-code>`);
    const lines = [...el.shadowRoot!.querySelectorAll(".line")];
    expect(lines.length).toBe(4);
    expect(lines.map((l) => l.classList.contains("mark"))).toEqual([false, true, true, false]);
    expect(getComputedStyle(lines[0], "::before").content).toContain("counter");
    const pre = el.shadowRoot!.querySelector("pre")!;
    expect(el.shadowRoot!.getElementById(pre.getAttribute("aria-describedby")!)!.textContent).toBe("Marked lines: 12 to 13");
    expect(pre.textContent).toBe("const a = 1;const b = 2;run(a, b);done();");
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await el.copy();
    expect(write).toHaveBeenCalledWith("const a = 1;\nconst b = 2;\nrun(a, b);\ndone();");
  });

  it("heading and the actions slot make the header; the text of the actions is no code", async () => {
    const el = await mount<BkCode>(`<bk-code heading="src/app/main.ts" language="ts">x = 1<button slot="actions">Open</button></bk-code>`);
    expect(el.shadowRoot!.querySelector("[part=heading]")!.textContent).toBe("src/app/main.ts");
    expect(el.shadowRoot!.querySelector("[part=header]")!.hasAttribute("hidden")).toBe(false);
    expect(el.code).toBe("x = 1");
  });

  it("ansi shows SGR codes as coloured spans and copies as text", async () => {
    const el = await mount<BkCode>(`<bk-code ansi variant="terminal"></bk-code>`);
    el.textContent = "\x1b[32m✓\x1b[0m build\n\x1b[1;31mfail\x1b[0m \x1b[2Kdone";
    await settle();
    await el.updateComplete;
    expect(el.code).toBe("✓ build\nfail done");
    const green = el.shadowRoot!.querySelector(".ansi-fg-green")!;
    expect(green.textContent).toBe("✓");
    expect(el.shadowRoot!.querySelector(".ansi-fg-red.ansi-bold")!.textContent).toBe("fail");
    expect(getComputedStyle(green).color).not.toBe(getComputedStyle(el.shadowRoot!.querySelector("code")!).color);
  });
});

describe("bk-code translation", () => {
  it("the code is not translated by a page translator", async () => {
    const el = await mount<BkCode>(`<bk-code>const a = 1;</bk-code>`);
    expect(el.shadowRoot!.querySelector("pre")!.getAttribute("translate")).toBe("no");
  });
});

describe("bk-code failing clipboard", () => {
  it("opens the dialog of the copy by hand with the code", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    vi.spyOn(document, "execCommand").mockReturnValue(false);
    const el = await mount<BkCode>(`<bk-code copyable>npm install</bk-code>`);
    await el.copy();
    await vi.waitFor(() => expect(document.querySelector("bk-dialog bk-input-text")).not.toBeNull());
    const field = document.querySelector<HTMLInputElement>("bk-dialog bk-input-text")!;
    expect(field.value).toBe("npm install");
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector("[part=copy]")!.getAttribute("tone")).not.toBe("danger");
  });

  it("a cancelled copyfailed shows an error state and announces it", async () => {
    vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("denied"));
    vi.spyOn(document, "execCommand").mockReturnValue(false);
    const el = await mount<BkCode>(`<bk-code copyable>npm install</bk-code>`);
    const seen: Error[] = [];
    el.addEventListener("copyfailed", (e) => {
      e.preventDefault();
      seen.push((e as CustomEvent<{ error: Error }>).detail.error);
    });
    await el.copy();
    await el.updateComplete;
    const button = el.shadowRoot!.querySelector("[part=copy]")!;
    expect(seen.map((e) => e.message)).toEqual(["denied"]);
    expect(button.getAttribute("tone")).toBe("danger");
    expect(button.getAttribute("label")).toBe("Cannot copy.");
    expect(el.shadowRoot!.querySelector("[aria-live]")!.textContent).toBe("Cannot copy.");
  });
});

describe("bk-code copy button space", () => {
  const long = "x".repeat(400);
  it("a block that scrolls ends before the copy button", async () => {
    const el = await mount<BkCode>(`<bk-code copyable style="display:block;width:300px">${long}</bk-code>`);
    const button = el.shadowRoot!.querySelector("[part=copy]")!.getBoundingClientRect();
    const pre = el.shadowRoot!.querySelector("pre")!.getBoundingClientRect();
    expect(pre.right).toBeLessThanOrEqual(button.left + 0.5);
  });
  it("a block that wraps keeps its text before the copy button", async () => {
    const el = await mount<BkCode>(`<bk-code copyable wrap style="display:block;width:300px">${long}</bk-code>`);
    const button = el.shadowRoot!.querySelector("[part=copy]")!.getBoundingClientRect();
    const pre = el.shadowRoot!.querySelector("pre")!;
    const range = document.createRange();
    range.selectNodeContents(pre.querySelector("code")!);
    const right = Math.max(...[...range.getClientRects()].map((r) => r.right));
    expect(right).toBeLessThanOrEqual(button.left + 0.5);
  });
});
