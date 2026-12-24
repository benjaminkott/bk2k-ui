import { afterEach, describe, expect, it, vi } from "vitest";
import "../icons/set/copy.js";
import "./bk-button.js";
import "./bk-message.js";
import "./bk-message-list.js";
import type { BkMessage } from "./bk-message.js";
import type { BkMessageList } from "./bk-message-list.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
const frames = (n = 2) => new Promise<void>((r) => {
  const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : r());
  step(n);
});
async function mount<T extends Element>(markup: string, sel: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.querySelector<T>(sel)!;
}
const article = (el: BkMessage) => el.shadowRoot!.querySelector<HTMLElement>("[part=base]")!;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-message", () => {
  it("is an article named by author and time; the header shows both", async () => {
    const el = await mount<BkMessage>(`<bk-message author="Assistant" time="2026-11-16T14:19:00">Hi</bk-message>`, "bk-message");
    const a = article(el);
    expect(a.getAttribute("role")).toBe("article");
    expect(a.getAttribute("aria-label")).toMatch(/^Assistant, .*2026.*/);
    const header = el.shadowRoot!.querySelector<HTMLElement>("[part=header]")!;
    expect(header.hidden).toBe(false);
    expect(el.shadowRoot!.querySelector("time")!.getAttribute("datetime")).toBe("2026-11-16T14:19:00");
  });

  it("without author, time and header slots: no header, the name comes from `from` (i18n)", async () => {
    const el = await mount<BkMessage>(`<div lang="de"><bk-message from="user">Hallo</bk-message></div>`, "bk-message");
    expect(el.shadowRoot!.querySelector<HTMLElement>("[part=header]")!.hidden).toBe(true);
    expect(article(el).getAttribute("aria-label")).toBe("Sie");
  });

  it("reflects from; the default variant is auto, without an attribute", async () => {
    const el = await mount<BkMessage>(`<bk-message from="user">x</bk-message>`, "bk-message");
    expect([el.variant, el.hasAttribute("variant")]).toEqual(["auto", false]);
    expect(el.getAttribute("from")).toBe("user");
    // A user bubble sits at the end of the row.
    const content = el.shadowRoot!.querySelector("[part=content]")!.getBoundingClientRect();
    expect(Math.round(content.right)).toBe(Math.round(article(el).getBoundingClientRect().right));
    expect(content.left).toBeGreaterThan(article(el).getBoundingClientRect().left);
    const bg = getComputedStyle(el.shadowRoot!.querySelector("[part=content]")!).backgroundColor;
    expect(bg).not.toBe("rgba(0, 0, 0, 0)");
    el.variant = "plain";
    await el.updateComplete;
    expect(getComputedStyle(el.shadowRoot!.querySelector("[part=content]")!).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  });

  it("error status shows a retry button that fires a bubbling retry event", async () => {
    const el = await mount<BkMessage>(`<bk-message from="user" status="error">x</bk-message>`, "bk-message");
    let got = 0;
    document.body.addEventListener("retry", () => got++);
    const status = el.shadowRoot!.querySelector<HTMLElement>("[part=status]")!;
    expect(status.hidden).toBe(false);
    expect(status.textContent).toContain("Not sent");
    const retry = el.shadowRoot!.querySelector<HTMLElement>(".retry")!;
    retry.shadowRoot!.querySelector("button")!.click();
    expect(got).toBe(1);
  });

  it("streaming marks the article busy and shows the typing indicator", async () => {
    const el = await mount<BkMessage>(`<bk-message status="streaming"></bk-message>`, "bk-message");
    expect(article(el).getAttribute("aria-busy")).toBe("true");
    expect(el.shadowRoot!.querySelector(".typing")).not.toBeNull();
    el.status = undefined;
    await el.updateComplete;
    expect(article(el).hasAttribute("aria-busy")).toBe(false);
    expect(el.shadowRoot!.querySelector(".typing")).toBeNull();
  });

  it("empty slots take no space", async () => {
    const el = await mount<BkMessage>(`<bk-message>x</bk-message>`, "bk-message");
    for (const part of ["start", "status", "actions", "end"]) expect(el.shadowRoot!.querySelector<HTMLElement>(`[part=${part}]`)!.hidden).toBe(true);
  });

  it("the end slot sits at the end of the header row and shows the header also without author and time", async () => {
    const el = await mount<BkMessage>(`<bk-message author="Alex Rivera">Text<bk-button slot="end" size="sm" label="Edit">E</bk-button></bk-message>`, "bk-message");
    await new Promise((r) => requestAnimationFrame(r));
    const header = el.shadowRoot!.querySelector<HTMLElement>("[part=header]")!;
    const end = el.shadowRoot!.querySelector<HTMLElement>("[part=end]")!;
    expect(end.hidden).toBe(false);
    expect(header.contains(end)).toBe(true);
    expect(Math.round(end.getBoundingClientRect().right)).toBe(Math.round(header.getBoundingClientRect().right));
    const bare = await mount<BkMessage>(`<bk-message>Text<bk-button slot="end" size="sm" label="Edit">E</bk-button></bk-message>`, "bk-message");
    expect(bare.shadowRoot!.querySelector<HTMLElement>("[part=header]")!.hidden).toBe(false);
  });

  it("the first block of the content has no gap above it, also after an element of a named slot", async () => {
    const el = await mount<BkMessage>(`<bk-message author="Assistant"><span slot="meta">$0.42</span><p>First</p><p>Second</p></bk-message>`, "bk-message");
    const [first, second] = el.querySelectorAll("p");
    expect(getComputedStyle(first).marginBlockStart).toBe("0px");
    expect(parseFloat(getComputedStyle(second).marginBlockStart)).toBeGreaterThan(0);
  });
});

describe("bk-message-list", () => {
  const tall = (n: number) => Array.from({ length: n }, (_, i) => `<bk-message author="A">Message ${i} with some text to fill a line.</bk-message>`).join("");
  const scroller = (el: BkMessageList) => el.shadowRoot!.querySelector<HTMLElement>("[part=scroller]")!;
  const atBottom = (s: HTMLElement) => s.scrollHeight - s.scrollTop - s.clientHeight < 2;
  const add = (el: BkMessageList, text: string) => {
    const m = document.createElement("bk-message");
    m.textContent = text;
    el.append(m);
  };

  it("is a polite, named, focusable log", async () => {
    const el = await mount<BkMessageList>(`<bk-message-list>${tall(1)}</bk-message-list>`, "bk-message-list");
    const s = scroller(el);
    expect(s.getAttribute("role")).toBe("log");
    expect(s.getAttribute("aria-live")).toBe("polite");
    expect(s.getAttribute("aria-label")).toBe("Conversation");
    expect(s.tabIndex).toBe(0);
    el.label = "Chat with Ada";
    await el.updateComplete;
    expect(s.getAttribute("aria-label")).toBe("Chat with Ada");
  });

  it("opens at the end and keeps the end in view while the reader is there", async () => {
    const el = await mount<BkMessageList>(`<bk-message-list style="height: 200px">${tall(30)}</bk-message-list>`, "bk-message-list");
    await frames(3);
    const s = scroller(el);
    expect(s.scrollHeight).toBeGreaterThan(s.clientHeight);
    expect(atBottom(s)).toBe(true);
    expect(el.atEnd).toBe(true);
    add(el, "New");
    await frames(3);
    expect(atBottom(s)).toBe(true);
    // A reply that grows keeps the end in view too.
    const last = el.lastElementChild as BkMessage;
    last.textContent = "Grows ".repeat(200);
    await frames(3);
    expect(atBottom(s)).toBe(true);
  });

  it("does not move when the reader scrolled up; scrollToEnd() goes back", async () => {
    const el = await mount<BkMessageList>(`<bk-message-list style="height: 200px">${tall(30)}</bk-message-list>`, "bk-message-list");
    await frames(3);
    const s = scroller(el);
    s.scrollTop = 0;
    await vi.waitFor(() => expect(el.atEnd).toBe(false));
    add(el, "New while reading");
    await frames(3);
    expect(s.scrollTop).toBe(0);
    el.scrollToEnd();
    await frames(3);
    expect(atBottom(s)).toBe(true);
    expect(el.atEnd).toBe(true);
  });

  it("above the end, a floating button jumps to the latest and counts what came meanwhile", async () => {
    const el = await mount<BkMessageList>(`<bk-message-list style="height: 200px">${tall(30)}</bk-message-list>`, "bk-message-list");
    await frames(3);
    const jump = () => el.shadowRoot!.querySelector<HTMLElement>("[part=jump]");
    expect(jump()).toBeNull();
    scroller(el).scrollTop = 0;
    await vi.waitFor(() => expect(jump()?.textContent?.trim()).toBe("Go to latest"));
    add(el, "One");
    add(el, "Two");
    await vi.waitFor(() => expect(jump()?.textContent?.trim()).toBe("2 new messages"));
    jump()!.click();
    await frames(3);
    expect(atBottom(scroller(el))).toBe(true);
    await vi.waitFor(() => expect(jump()).toBeNull());
  });

  it("pin-prompt pins the user's message the visible part answers, and jumps back to it", async () => {
    const msgs = (n: number) => Array.from({ length: n }, (_, i) => `<bk-message author="A">Reply line ${i} with some text to fill a line.</bk-message>`).join("");
    const el = await mount<BkMessageList>(`<bk-message-list pin-prompt style="height: 200px">
      <bk-message from="user" time="2026-11-17T14:02">First question</bk-message>${msgs(10)}
      <bk-message from="user" time="2026-11-17T14:20">Second question</bk-message>${msgs(20)}</bk-message-list>`, "bk-message-list");
    await frames(3);
    const pinned = () => el.shadowRoot!.querySelector<HTMLElement>("[part=pinned]");
    // At the end: the second question is far above.
    await vi.waitFor(() => expect(pinned()?.querySelector(".text")!.textContent).toBe("Second question"));
    expect(pinned()!.querySelector(".sr-only")!.textContent).toBe("Your message: ");
    pinned()!.click();
    await frames(3);
    // Back at the question: it is in view, so nothing is pinned (the first one is above, but answered before).
    await vi.waitFor(() => expect(pinned()?.querySelector(".text")!.textContent ?? "").not.toBe("Second question"));
    scroller(el).scrollTop = 0;
    await vi.waitFor(() => expect(pinned()).toBeNull());
  });
});

describe("bk-message end", () => {
  it("a small button at the end of the header does not make the header higher", async () => {
    const list = await mount<HTMLElement>(`<div><bk-message author="A">Hi</bk-message><bk-message author="A">Hi<bk-button slot="end" size="sm" variant="ghost" icon="copy" label="Copy"></bk-button></bk-message></div>`, "div");
    await frames(2);
    const [plain, button] = [...list.querySelectorAll("bk-message")].map((m) => m.getBoundingClientRect().height);
    expect(button).toBeCloseTo(plain, 1);
  });
});
