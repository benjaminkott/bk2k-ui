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

  it("a jump over many messages pins the prompt of the visible part, up and down", async () => {
    const host = document.createElement("div");
    host.style.cssText = "block-size: 300px; display: flex";
    host.innerHTML = `<bk-message-list pin-prompt style="flex: 1">${Array.from({ length: 50 }, (_, i) => message(i, i % 10 ? "assistant" : "user")).join("")}</bk-message-list>`;
    document.body.append(host);
    const el = host.querySelector("bk-message-list")!;
    await el.updateComplete;
    const items = el.querySelectorAll("bk-message");
    const jump = async (to: number) => {
      items[to].scrollIntoView({ block: "center" });
      await frames(4);
      await el.updateComplete;
      return el.shadowRoot!.querySelector(".pinned .text")?.textContent;
    };
    await jump(0);
    expect(await jump(36)).toBe(items[30].textContent);
    expect(await jump(16)).toBe(items[10].textContent);
    expect(await jump(46)).toBe(items[40].textContent);
    expect(await jump(0)).toBeUndefined();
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

describe("bk-message-list: the room of the scroll bar", () => {
  it("keeps the width of the messages when the scroll bar appears", async () => {
    const short = (await mount(1)).children[0].getBoundingClientRect().width;
    document.body.innerHTML = "";
    const long = await mount(40), s = scroller(long);
    expect(s.scrollHeight).toBeGreaterThan(s.clientHeight);
    expect(s.offsetWidth).toBeGreaterThan(s.clientWidth);
    expect(long.children[0].getBoundingClientRect().width).toBe(short);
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

  it("scrolls on a layer of its own, so Chromium paints the messages after older ones come in above", async () => {
    // A screenshot makes the browser paint again, so a test cannot see the black view itself. It checks the condition.
    const el = await mount();
    expect(getComputedStyle(scroller(el)).willChange).toBe("scroll-position");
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

describe("bk-message-list: only the reader releases the end", () => {
  /** A list above a field, as in a chat. */
  async function chat(field = 100) {
    const host = document.createElement("div");
    host.style.cssText = "block-size: 700px; display: flex; flex-direction: column";
    host.innerHTML = `<bk-message-list pin-prompt style="flex: 1">${Array.from({ length: 30 }, (_, i) => message(i, i % 2 ? "assistant" : "user")).join("")}</bk-message-list>
      <div class="field" style="flex: none; block-size: ${field}px"></div>`;
    document.body.append(host);
    const el = host.querySelector("bk-message-list")!;
    await el.updateComplete;
    await frames(4);
    return { el, s: scroller(el), field: host.querySelector<HTMLElement>(".field")! };
  }
  const prompt = (px: number) => {
    const el = document.createElement("bk-message");
    el.setAttribute("from", "user");
    el.innerHTML = `<div style="block-size: ${px}px">Prompt</div>`;
    return el;
  };
  const atTheEnd = (el: BkMessageList, name = "") => {
    expect(el.atEnd, name).toBe(true);
    // The list can rest a little higher within its padding, which is 0 here.
    expect(fromEnd(scroller(el)), name).toBeLessThan(2);
  };

  it("a field that changes its height, a read of the layout and a new message in one frame keep the end", async () => {
    for (const [from, to, px] of [[100, 100, 200], [260, 100, 200], [260, 100, 20], [160, 100, 300], [100, 260, 200]]) {
      const { el, s, field } = await chat(from);
      const name = `${from} to ${to}, ${px}`;
      atTheEnd(el, `${name} before`);
      field.style.blockSize = `${to}px`;
      void s.scrollTop;
      el.append(prompt(px));
      await frames(6);
      atTheEnd(el, name);
      document.body.innerHTML = "";
    }
  });

  it("a last message that another one replaces keeps the end, with a read of the layout in between", async () => {
    for (const px of [200, 60, 120]) {
      const { el, s } = await chat();
      el.lastElementChild!.remove();
      void s.scrollTop;
      el.append(prompt(px));
      await frames(6);
      atTheEnd(el, `${px}`);
      document.body.innerHTML = "";
    }
  });

  it("a size that comes back in the same frame keeps the end: no observer sees that change", async () => {
    const { el, s, field } = await chat(260);
    // As a field that measures its own height.
    field.style.blockSize = "60px";
    void s.scrollTop;
    field.style.blockSize = "260px";
    await frames(6);
    atTheEnd(el, "field");
    const last = el.lastElementChild!;
    last.remove();
    void s.scrollTop;
    el.append(last);
    await frames(6);
    atTheEnd(el, "message");
    el.scrollToEnd();
    last.remove();
    void s.scrollTop;
    el.append(last);
    await frames(6);
    atTheEnd(el, "after scrollToEnd()");
  });

  it("a picture of the prompt that loads late keeps the end", async () => {
    const { el, s, field } = await chat(260);
    const sent = prompt(20);
    const picture = document.createElement("img");
    sent.append(picture);
    field.style.blockSize = "100px";
    void s.scrollTop;
    el.append(sent);
    await frames(4);
    picture.src = `data:image/svg+xml,${encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="300" height="240"/>')}`;
    await picture.decode();
    await frames(4);
    expect(picture.getBoundingClientRect().height).toBe(240);
    atTheEnd(el);
  });

  it("scrollIntoView() releases the end, also when the field changes and content grows in the same frame", async () => {
    for (const busy of [false, true]) {
      const { el, s, field } = await chat(260);
      if (busy) {
        field.style.blockSize = "100px";
        void s.scrollTop;
      }
      const target = el.children[10];
      target.scrollIntoView({ block: "start" });
      if (busy) el.append(prompt(200));
      await frames(6);
      expect(el.atEnd).toBe(false);
      expect(fromEnd(s)).toBeGreaterThan(1000);
      const top = target.getBoundingClientRect().top;
      el.append(prompt(200));
      await frames(6);
      expect(target.getBoundingClientRect().top).toBeCloseTo(top, 0);
      document.body.innerHTML = "";
    }
  });

  it("a drag of the scrollbar releases the end in small steps, and content that grows does not pull it back", async () => {
    const { el, s } = await chat();
    // A drag sends only scroll events: no wheel, no key, no touch.
    for (let i = 0; i < 20; i++) {
      s.scrollTop -= 15;
      await frames(1);
    }
    expect(el.atEnd).toBe(false);
    expect(fromEnd(s)).toBeGreaterThan(200);
    const top = s.scrollTop;
    el.append(prompt(200));
    await frames(6);
    expect(s.scrollTop).toBeCloseTo(top, 0);
    expect(el.atEnd).toBe(false);
  });

  it("the pinned prompt releases the end", async () => {
    const { el } = await chat();
    await expect.poll(() => el.shadowRoot!.querySelector("[part=pinned]")).not.toBeNull();
    el.append(...[1, 2, 3, 4, 5, 6].map(() => {
      const reply = prompt(200);
      reply.setAttribute("from", "assistant");
      return reply;
    }));
    await frames(6);
    atTheEnd(el);
    el.shadowRoot!.querySelector<HTMLElement>("[part=pinned]")!.click();
    await frames(6);
    expect(el.atEnd).toBe(false);
  });
});

describe("bk-message-list: scrollToMessage()", () => {
  const top = (el: BkMessageList, i: number) => el.children[i].getBoundingClientRect().top - scroller(el).getBoundingClientRect().top;

  it("puts a message at the top with a small space, by id or element, and returns false for one that is not in the list", async () => {
    const el = await mount(40);
    el.children[7].id = "seven";
    expect(el.scrollToMessage("seven")).toBe(true);
    await frames(8);
    expect(top(el, 7)).toBeCloseTo(8, 0);
    expect(el.scrollToMessage(el.children[25])).toBe(true);
    await frames(8);
    expect(top(el, 25)).toBeCloseTo(8, 0);
    expect(el.atEnd).toBe(false);
    expect(el.scrollToMessage("eight")).toBe(false);
    expect(el.scrollToMessage(document.body)).toBe(false);
  });

  it("goes to the message also when the list opens in the same frame", async () => {
    const host = document.createElement("div");
    host.style.cssText = "block-size: 300px; display: flex";
    host.innerHTML = `<bk-message-list style="flex: 1">${Array.from({ length: 30 }, (_, i) => message(i)).join("")}</bk-message-list>`;
    document.body.append(host);
    const el = host.querySelector("bk-message-list")!;
    expect(el.scrollToMessage(el.children[10])).toBe(true);
    await frames(12);
    expect(top(el, 10)).toBeCloseTo(8, 0);
    expect(el.atEnd).toBe(false);
    await add(el, 30);
    expect(top(el, 10)).toBeCloseTo(8, 0);
  });

  const marks = (el: Element) => el.getAnimations().filter((a) => a.id === "bk-highlight");

  it("highlight marks the message from its start, writes no attribute, and the mark ends", async () => {
    const el = await mount(40);
    const [plain, target, other] = [el.children[5], el.children[7], el.children[9]];
    target.id = "seven";
    const before = target.outerHTML;
    el.style.setProperty("--bk-message-list-highlight-bg", "rgb(10, 20, 30)");
    el.scrollToMessage(plain);
    expect(marks(plain)).toHaveLength(0);
    expect(el.scrollToMessage("seven", { highlight: true })).toBe(true);
    await frames(8);
    expect(top(el, 7)).toBeCloseTo(8, 0);
    const [mark] = marks(target);
    expect(getComputedStyle(target).backgroundColor).toBe("rgb(10, 20, 30)");
    expect(getComputedStyle(target).boxShadow).toContain("0px 0px 0px 6px");
    // Forced colours remove the tint: the line stays.
    expect(getComputedStyle(target).outlineStyle).toBe("solid");
    expect(target.outerHTML).toBe(before);
    // A second mark ends the first one.
    expect(el.highlight(other)).toBe(true);
    expect(marks(target)).toHaveLength(0);
    marks(other)[0].finish();
    expect(getComputedStyle(other).backgroundColor).toBe("rgba(0, 0, 0, 0)");
    expect(mark.playState).toBe("idle");
  });

  it("highlight takes an element deep in the list, does not scroll, and refuses what is not in the list", async () => {
    const el = await mount(40);
    // The messages in view get their real height first.
    await frames(10);
    const at = scroller(el).scrollTop;
    const deep = el.children[3].querySelector("p")!;
    expect(el.highlight(deep)).toBe(true);
    expect(marks(deep)).toHaveLength(1);
    await frames(4);
    expect(scroller(el).scrollTop).toBe(at);
    expect(el.highlight("nothing")).toBe(false);
    expect(el.highlight(document.body)).toBe(false);
    expect(el.highlight(el)).toBe(false);
  });

  it("with reduced motion the tint does not fade", async () => {
    const el = await mount(4);
    const real = window.matchMedia;
    window.matchMedia = (query) => (query.includes("reduced-motion") ? { matches: true } as MediaQueryList : real.call(window, query));
    try { el.highlight(el.children[1]); } finally { window.matchMedia = real; }
    const [mark] = marks(el.children[1]);
    const tint = getComputedStyle(el.children[1]).backgroundColor;
    mark.currentTime = 2390;
    expect(getComputedStyle(el.children[1]).backgroundColor).toBe(tint);
  });

  it("a scroll directly after the jump wins", async () => {
    for (const later of [0, 1, 2]) {
      const el = await mount(40);
      el.scrollToMessage(el.children[20]);
      await frames(later);
      scroller(el).scrollTop = 0;
      await frames(10);
      expect(scroller(el).scrollTop, `${later} frames`).toBe(0);
      document.body.innerHTML = "";
    }
  });
});
