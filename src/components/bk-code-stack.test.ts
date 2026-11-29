import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-code-stack.js";
import { parseStack, type BkCodeStack } from "./bk-code-stack.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}

afterEach(() => (document.body.innerHTML = ""));

const trace = `TypeError: Cannot read properties of undefined (reading 'id')
    at save (src/app/save.ts:12:5)
    at handle (src/app/form.ts:40:3)
    at run (node_modules/framework/index.js:10:1)
    at next (node_modules/framework/index.js:20:1)
    at process (node:internal/process/task_queues:95:5)`;

describe("bk-code-stack", () => {
  it("parses the error and the frames", () => {
    const p = parseStack(trace);
    expect(p.error).toBe("TypeError: Cannot read properties of undefined (reading 'id')");
    expect(p.frames.length).toBe(5);
  });

  it("folds runs of internal frames; copy puts the whole trace on the clipboard", async () => {
    const el = await mount<BkCodeStack>(`<bk-code-stack copyable></bk-code-stack>`);
    el.trace = trace;
    await el.updateComplete;
    const own = el.shadowRoot!.querySelectorAll("ol[part=frames] > li[part=frame]");
    expect(own.length).toBe(2);
    expect(own[0].querySelector(".loc")!.textContent).toBe("(src/app/save.ts:12:5)");
    const fold = el.shadowRoot!.querySelector("bk-disclosure")!;
    expect(fold.getAttribute("label")).toBe("3 internal frames");
    expect(fold.open).toBe(false);
    const write = vi.spyOn(navigator.clipboard, "writeText").mockResolvedValue();
    await el.copy();
    expect(write).toHaveBeenCalledWith(trace);
  });
});
