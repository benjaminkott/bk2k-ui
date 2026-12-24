import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-message-list.js";
import "./bk-message.js";
import "./bk-text.js";
import type { BkMessageList } from "./bk-message-list.js";

const frames = (n = 2) => new Promise<void>((r) => { const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : r()); step(n); });
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const message = (i: number, from = "assistant") => `<bk-message from="${from}"><p style="block-size: 120px">Message ${i}</p></bk-message>`;

async function mount(count = 12): Promise<BkMessageList> {
  const host = document.createElement("div");
  host.style.blockSize = "300px";
  host.style.display = "flex";
  host.innerHTML = `<bk-message-list style="flex: 1">${Array.from({ length: count }, (_, i) => message(i)).join("")}</bk-message-list>`;
  document.body.append(host);
  const el = host.querySelector("bk-message-list")!;
  await el.updateComplete;
  await frames(3);
  return el;
}
const scroller = (el: BkMessageList) => el.shadowRoot!.querySelector<HTMLElement>(".scroller")!;
const fromEnd = (s: HTMLElement) => s.scrollHeight - s.scrollTop - s.clientHeight;
async function add(el: BkMessageList, i: number) {
  el.insertAdjacentHTML("beforeend", message(i));
  await frames(3);
}

afterEach(() => (document.body.innerHTML = ""));

describe("bk-message-list", () => {
  it("gives a message with a header (a new turn) more room above", async () => {
    const el = await mount(0);
    el.innerHTML = `<bk-message from="user" time="2026-01-01T10:00:00Z">Hi</bk-message>
      <bk-message author="Assistant">Hello</bk-message><bk-message>and more</bk-message>
      <bk-message from="user" time="2026-01-01T10:01:00Z">Thanks</bk-message>`;
    await frames(3);
    const [first, reply, next, user] = [...el.querySelectorAll("bk-message")].map((m) => parseFloat(getComputedStyle(m).marginTop));
    expect(first).toBe(0);
    expect(reply).toBeGreaterThan(0);
    expect(next).toBe(0);
    expect(user).toBe(reply);
  });

  it("opens at the newest message and keeps the end in view as messages come", async () => {
    const el = await mount();
    expect(el.atEnd).toBe(true);
    expect(fromEnd(scroller(el))).toBeLessThan(2);
    await add(el, 12);
    expect(fromEnd(scroller(el))).toBeLessThan(2);
  });

  it("a wheel up lets go of the end at once, by any amount; new content then does not move the view", async () => {
    const el = await mount();
    const s = scroller(el);
    s.dispatchEvent(new WheelEvent("wheel", { deltaY: -10 }));
    s.scrollTop -= 10;
    await frames(3);
    expect(el.atEnd).toBe(false);
    const top = s.scrollTop;
    await add(el, 12);
    await wait(250);
    expect(s.scrollTop).toBe(top);
    expect(el.atEnd).toBe(false);
    s.scrollTop = s.scrollHeight;
    await frames(3);
    expect(el.atEnd).toBe(true);
  });

  it("a wheel that does not scroll the log (an inner code block) keeps the end", async () => {
    const el = await mount();
    scroller(el).dispatchEvent(new WheelEvent("wheel", { deltaY: -10 }));
    await wait(250);
    expect(el.atEnd).toBe(true);
  });

  it("PageUp lets go too; scrollToEnd() takes hold again", async () => {
    const el = await mount();
    const s = scroller(el);
    s.dispatchEvent(new KeyboardEvent("keydown", { key: "PageUp", bubbles: true }));
    s.scrollTop -= 200;
    await frames(3);
    expect(el.atEnd).toBe(false);
    expect(el.shadowRoot!.querySelector(".jump")).not.toBeNull();
    el.scrollToEnd();
    await el.updateComplete;
    expect(el.atEnd).toBe(true);
    expect(el.shadowRoot!.querySelector(".jump")).toBeNull();
  });

  it("pin-prompt pins the user's message above the visible part", async () => {
    const host = document.createElement("div");
    host.style.blockSize = "300px";
    host.style.display = "flex";
    host.innerHTML = `<bk-message-list pin-prompt style="flex: 1">${message(0, "user").replace("Message 0", "Fix the build")}${
      Array.from({ length: 10 }, (_, i) => message(i + 1)).join("")}</bk-message-list>`;
    document.body.append(host);
    const el = host.querySelector("bk-message-list")!;
    await el.updateComplete;
    await frames(4);
    await el.updateComplete;
    expect(el.shadowRoot!.querySelector(".pinned .text")?.textContent).toBe("Fix the build");
  });

  it("the pinned prompt starts where the name in the header of a message starts", async () => {
    const host = document.createElement("div");
    host.style.cssText = "block-size: 300px; display: flex; --bk-message-list-pinned-padding-inline: 0px; --bk-message-header-font-size: var(--bk-text-sm)";
    host.innerHTML = `<bk-message-list pin-prompt style="flex: 1">${message(0, "user")}${
      Array.from({ length: 10 }, () => `<bk-message><bk-text slot="header" variant="inherit"><bk-icon slot="start" name="person"></bk-icon><span>Agent</span></bk-text>Text</bk-message>`).join("")}</bk-message-list>`;
    document.body.append(host);
    const el = host.querySelector("bk-message-list")!;
    await el.updateComplete;
    await frames(4);
    await el.updateComplete;
    const names = host.querySelectorAll("bk-text > span");
    expect(el.shadowRoot!.querySelector(".pinned .text")!.getBoundingClientRect().left).toBeCloseTo(names[names.length - 1].getBoundingClientRect().left, 0);
  });

  it("the pinned bar stays opaque on hover and press: the tint lies over its background", async () => {
    const host = document.createElement("div");
    host.style.blockSize = "300px";
    host.style.display = "flex";
    host.innerHTML = `<bk-message-list pin-prompt style="flex: 1">${message(0, "user")}${
      Array.from({ length: 10 }, (_, i) => message(i + 1)).join("")}</bk-message-list>`;
    document.body.append(host);
    const el = host.querySelector("bk-message-list")!;
    await el.updateComplete;
    await frames(4);
    await el.updateComplete;
    const pinned = el.shadowRoot!.querySelector<HTMLElement>(".pinned")!;
    const alpha = (c: string) => { const m = c.match(/\/\s*([\d.]+)\)|rgba\([^)]*,\s*([\d.]+)\)/); return m ? parseFloat(m[1] ?? m[2]) : 1; };
    const rest = getComputedStyle(pinned).backgroundColor;
    expect(alpha(rest)).toBe(1);
    await userEvent.hover(pinned);
    const hover = getComputedStyle(pinned);
    expect(hover.backgroundColor).toBe(rest);
    expect(alpha(hover.backgroundColor)).toBe(1);
    expect(hover.backgroundImage).toContain("linear-gradient");
  });
});

describe("bk-message-list at the end", () => {
  /** A list whose last message is `height` px high, in a scroller of 300px with 24px of bottom padding. */
  async function last(height: number) {
    const host = document.createElement("div");
    host.style.cssText = "block-size: 300px; display: flex; --bk-message-list-padding: 24px 0";
    host.innerHTML = `<bk-message-list style="flex: 1">${message(0)}${message(1)}<bk-message author="Assistant"><p style="block-size: ${height}px">Last</p></bk-message></bk-message-list>`;
    document.body.append(host);
    const el = host.querySelector("bk-message-list")!;
    await el.updateComplete;
    await frames(4);
    return { el, top: scroller(el).getBoundingClientRect().top, header: el.lastElementChild!.shadowRoot!.querySelector("[part=header]")!.getBoundingClientRect(), end: el.lastElementChild!.getBoundingClientRect().bottom };
  }

  it("the edge never cuts the header of a message in half, and the end stays in view", async () => {
    let moved = 0;
    for (let height = 220; height <= 300; height += 4) {
      const { el, top, header, end } = await last(height);
      expect(header.top >= top - 0.5 || header.bottom <= top + 0.5, `${height}px: header at ${header.top - top}`).toBe(true);
      expect(end).toBeLessThanOrEqual(top + 300.5);
      expect(el.atEnd).toBe(true);
      if (fromEnd(scroller(el)) > 2) moved++;
      document.body.innerHTML = "";
    }
    expect(moved).toBeGreaterThan(0);
  });

  it("does not render the messages far out of view, and keeps the end and the place of the reader", async () => {
    const el = await mount(60);
    const s = scroller(el);
    const shown = (m: Element) => m.querySelector("p")!.checkVisibility({ contentVisibilityAuto: true });
    const all = [...el.querySelectorAll("bk-message")];
    expect(shown(all[0])).toBe(false);
    expect(shown(all[59])).toBe(true);
    expect(fromEnd(s)).toBeLessThan(2);
    // The reader scrolls up into messages that were never in view: what is on the screen stays under the pointer.
    s.dispatchEvent(new WheelEvent("wheel", { deltaY: -10 }));
    for (let i = 0; i < 12; i++) {
      const seen = all.find((m) => m.getBoundingClientRect().bottom > s.getBoundingClientRect().top + 60)!;
      const before = seen.getBoundingClientRect().top;
      s.scrollTop -= 50;
      await frames(3);
      expect(seen.getBoundingClientRect().top - before).toBeCloseTo(50, 0);
    }
    el.scrollToEnd();
    await frames(4);
    expect(shown(all[59])).toBe(true);
    expect(fromEnd(s)).toBeLessThan(2);
  });

  it("counts only the messages after the last one as new, and older ones put above do not move the view", async () => {
    const el = await mount();
    const s = scroller(el);
    const jump = () => el.shadowRoot!.querySelector(".jump")?.textContent?.trim();
    s.dispatchEvent(new WheelEvent("wheel", { deltaY: -10 }));
    s.scrollTop -= 400;
    await frames(3);
    const seen = [...el.children].find((m) => m.getBoundingClientRect().top >= s.getBoundingClientRect().top)!;
    const before = seen.getBoundingClientRect().top;
    el.insertAdjacentHTML("afterbegin", `<div style="block-size: 500px"></div>${message(-2)}${message(-1)}`);
    await frames(3);
    expect(jump()).toBe("Go to latest");
    expect(seen.getBoundingClientRect().top).toBeCloseTo(before, 0);
    const last = el.lastElementChild!;
    await add(el, 12);
    expect(jump()).toBe("1 new message");
    // The app removed the message that was the last one: the number of messages decides.
    last.remove();
    await add(el, 13);
    expect(jump()).toBe("3 new messages");
  });
});
