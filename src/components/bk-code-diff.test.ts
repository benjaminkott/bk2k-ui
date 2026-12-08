import { afterEach, describe, expect, it } from "vitest";
import "./bk-code-diff.js";
import { lineDiff, type BkCodeDiff } from "./bk-code-diff.js";

async function mount(files: unknown, attrs = ""): Promise<BkCodeDiff> {
  const host = document.createElement("div");
  host.innerHTML = `<bk-code-diff ${attrs}></bk-code-diff>`;
  document.body.append(host);
  const el = host.querySelector("bk-code-diff")!;
  el.files = files as BkCodeDiff["files"];
  await el.updateComplete;
  return el;
}
afterEach(() => (document.body.innerHTML = ""));

describe("lineDiff", () => {
  it("keeps changed lines with context around them and folds the rest into gaps", () => {
    const a = Array.from({ length: 20 }, (_, i) => `line ${i}`).join("\n");
    const b = a.replace("line 2", "line two").replace("line 17", "line seventeen");
    const d = lineDiff(a, b);
    expect(d.filter((l) => l.type === "del").map((l) => l.text)).toEqual(["line 2", "line 17"]);
    expect(d.filter((l) => l.type === "add").map((l) => l.text)).toEqual(["line two", "line seventeen"]);
    expect(d.filter((l) => l.type === "gap")).toHaveLength(1);
    expect(d[0]).toEqual({ type: "ctx", text: "line 0" });
    expect(d.at(-1)).toEqual({ type: "ctx", text: "line 19" });
  });

  it("puts removals before additions and handles empty sides", () => {
    expect(lineDiff("a\nb", "a\nc")).toEqual([{ type: "ctx", text: "a" }, { type: "del", text: "b" }, { type: "add", text: "c" }]);
    expect(lineDiff("", "x")).toEqual([{ type: "add", text: "x" }]);
    expect(lineDiff("x", "x")).toEqual([]);
  });
});

describe("bk-code-diff", () => {
  const files = [
    { path: "src/app.ts", lines: lineDiff("a\nb\nc", "a\nB\nc") },
    { path: "docs/new.md", kind: "add", lines: [{ type: "add", text: "# New" }] },
  ];

  it("shows each file with its counts; changed lines say what they are to screen readers", async () => {
    const el = await mount(files);
    const heads = [...el.shadowRoot!.querySelectorAll("[part=heading]")];
    expect(heads).toHaveLength(2);
    expect(heads[0].querySelector(".add-n")!.textContent).toBe("+1");
    expect(heads[0].querySelector(".del-n")!.textContent).toBe("−1");
    expect(heads[0].querySelector(".sr-only")!.textContent).toBe("1 line added, 1 removed");
    expect(heads[1].querySelector(".kind")!.textContent).toBe("new");
    const del = el.shadowRoot!.querySelector(".line.del")!;
    expect(del.textContent!.replace(/\s+/g, " ").trim()).toBe("−removed: b");
  });

  it("a heading opens and closes its file; collapsed starts them closed", async () => {
    const el = await mount(files, "collapsed");
    const head = el.shadowRoot!.querySelector<HTMLButtonElement>("[part=heading]")!;
    const lines = el.shadowRoot!.querySelector<HTMLElement>("[part=lines]")!;
    expect(head.getAttribute("aria-expanded")).toBe("false");
    expect(lines.hidden).toBe(true);
    let toggled = 0;
    el.addEventListener("toggle", () => toggled++);
    head.click();
    await el.updateComplete;
    expect(head.getAttribute("aria-expanded")).toBe("true");
    expect(lines.hidden).toBe(false);
    expect(el.isOpen(0)).toBe(true);
    expect(el.isOpen(1)).toBe(false);
    expect(toggled).toBe(1);
  });
});


describe("bk-code-diff wrapped line inset", () => {
  for (const width of [240, 390, 768, 1280]) {
    for (const theme of ["light", "dark"]) {
      for (const dir of ["ltr", "rtl"]) {
        it(`keeps every line of wrapped text off the file edge (${width}px, ${theme}, ${dir})`, async () => {
          const el = await mount([{ path: "notes.txt", lines: ["ctx", "add", "del"].map((type) => ({
            type, text: "Label each pot with its name and the date. Bring the plants to the spring exchange. ".repeat(4),
          })) }], `dir="${dir}" data-theme="${theme}"`);
          el.style.inlineSize = `${width}px`;
          const probe = document.createElement("span");
          probe.style.cssText = "position:absolute;visibility:hidden;margin-inline-end:var(--bk-space-3)";
          el.shadowRoot!.append(probe);
          const inset = parseFloat(getComputedStyle(probe).marginInlineEnd);
          const file = el.shadowRoot!.querySelector(".file")!.getBoundingClientRect();
          const lines = [...el.shadowRoot!.querySelectorAll(".line")];
          for (const line of lines) {
            const code = line.lastElementChild!;
            const text = [...code.childNodes].find((node) => node.nodeType === Node.TEXT_NODE && node.textContent!.trim())!;
            const range = document.createRange();
            // pre-wrap may hang trailing spaces outside the text track; measure visible words.
            const rects = [...text.textContent!.matchAll(/\S+/g)].flatMap((word) => {
              range.setStart(text, word.index!);
              range.setEnd(text, word.index! + word[0].length);
              return [...range.getClientRects()];
            });
            expect(new Set(rects.map((rect) => rect.top)).size).toBeGreaterThan(1);
            for (const rect of rects) {
              const gap = dir === "rtl" ? rect.left - file.left : file.right - rect.right;
              expect(gap).toBeGreaterThanOrEqual(inset);
            }
          }
        });
      }
    }
  }
});
