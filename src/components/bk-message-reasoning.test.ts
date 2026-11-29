import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-message-reasoning.js";
import type { BkMessageReasoning } from "./bk-message-reasoning.js";
import type { BkDisclosure } from "./bk-disclosure.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const polite = () => document.querySelector("[data-bk-announcer='']")?.textContent ?? "";

afterEach(() => (document.body.innerHTML = ""));

const label = (el: BkMessageReasoning) => el.shadowRoot!.querySelector("[part=label]")!.textContent;

describe("bk-message-reasoning", () => {
  it("busy opens it and shows Thinking; done shows the duration and closes it", async () => {
    const el = await mount<BkMessageReasoning>(`<bk-message-reasoning busy>First I list the tables.</bk-message-reasoning>`);
    expect(el.open).toBe(true);
    expect(label(el)).toBe("Thinking…");
    await vi.waitFor(() => expect(polite()).toBe("Thinking…"));
    el.duration = 12;
    el.busy = false;
    await el.updateComplete;
    expect(el.open).toBe(false);
    expect(label(el)).toMatch(/^Thought for 12\s?s/);
    await vi.waitFor(() => expect(polite()).toMatch(/^Thought for 12/));
  });

  it("the user's open state is kept when busy ends", async () => {
    const el = await mount<BkMessageReasoning>(`<bk-message-reasoning busy lang="de">x</bk-message-reasoning>`);
    const d = el.shadowRoot!.querySelector<BkDisclosure>("bk-disclosure")!;
    d.shadowRoot!.querySelector("button")!.click(); // closes
    d.shadowRoot!.querySelector("button")!.click(); // opens again: the user wants it open
    await el.updateComplete;
    el.busy = false;
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(label(el)).toBe("Gedanken");
  });
});

describe("bk-message-reasoning line", () => {
  it("runs over the full width with a chevron at its end, like a tool step", async () => {
    const box = await mount<HTMLDivElement>(`<div style="width: 600px"><bk-message-reasoning>x</bk-message-reasoning></div>`);
    const el = box.querySelector<BkMessageReasoning>("bk-message-reasoning")!;
    const d = el.shadowRoot!.querySelector<BkDisclosure>("bk-disclosure")!;
    await d.updateComplete;
    const line = d.shadowRoot!.querySelector(".button")!.getBoundingClientRect();
    const caret = d.shadowRoot!.querySelector(".caret")!.getBoundingClientRect();
    expect(line.width).toBeGreaterThan(600);
    expect(line.right - caret.right).toBeLessThan(16);
  });

  it("white space around elements adds no empty lines; plain text keeps its breaks", async () => {
    const box = await mount<HTMLDivElement>(`<div style="width: 600px">
      <bk-message-reasoning open>
        <p style="margin:0">One line.</p>
      </bk-message-reasoning>
      <bk-message-reasoning open>a
b</bk-message-reasoning></div>`);
    const [rich, plain] = box.querySelectorAll<BkMessageReasoning>("bk-message-reasoning");
    await settle();
    const p = rich.querySelector("p")!;
    const text = rich.shadowRoot!.querySelector(".text")!;
    expect(getComputedStyle(p).whiteSpace).toBe("normal");
    expect(Math.round(text.getBoundingClientRect().height)).toBe(Math.round(p.getBoundingClientRect().height));
    const plainText = plain.shadowRoot!.querySelector(".text")!;
    expect(getComputedStyle(plainText).whiteSpace).toBe("pre-line");
  });
});

describe("bk-message-reasoning open", () => {
  it("keeps an open set from the start", async () => {
    const el = await mount<BkMessageReasoning>(`<bk-message-reasoning open>x</bk-message-reasoning>`);
    expect(el.open).toBe(true);
  });
});

