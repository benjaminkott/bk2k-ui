import { afterEach, describe, expect, it } from "vitest";
import { cdp, commands, userEvent } from "vitest/browser";
import { nextEvent, settled } from "../test-utils.js";
import "./bk-message-list.js";
import "./bk-message-rail.js";
import "./bk-message.js";
import type { BkMessageList } from "./bk-message-list.js";
import type { BkMessageRail, MessageRailItem, MessageRailSelectDetail } from "./bk-message-rail.js";

const frames = (n = 2) => new Promise<void>((r) => { const step = (i: number) => (i ? requestAnimationFrame(() => step(i - 1)) : r()); step(n); });
const session = () => cdp() as unknown as { send(method: string, params?: object): Promise<unknown> };

const itemsOf = (count: number, more: (i: number) => Partial<MessageRailItem> = () => ({})): MessageRailItem[] =>
  Array.from({ length: count }, (_, i) => ({ id: `m${i}`, text: `Question ${i}`, time: "2026-11-16T14:02:00Z", ...more(i) }));
/** A message of the user and a long answer. */
const turn = (i: number) => `<bk-message id="m${i}" from="user"><p style="margin: 0; block-size: 40px">Question ${i}</p></bk-message>
  <bk-message><p style="margin: 0; block-size: 500px">Answer ${i}</p></bk-message>`;
const turns = (from: number, to: number) => Array.from({ length: to - from }, (_, i) => turn(from + i)).join("");

interface Options { items?: MessageRailItem[]; from?: number; width?: number; height?: number; attrs?: string }
async function mount(count: number, { items = itemsOf(count), from = 0, width = 800, height = 500, attrs = "" }: Options = {}) {
  const host = document.createElement("div");
  host.style.cssText = `inline-size: ${width}px; block-size: ${height}px; display: flex`;
  host.innerHTML = `<bk-message-list pin-prompt ${attrs} style="flex: 1; --bk-message-list-padding: 16px 40px">
    <bk-message-rail slot="rail"></bk-message-rail>${turns(from, count)}</bk-message-list>`;
  document.body.append(host);
  const list = host.querySelector("bk-message-list")!;
  const rail = host.querySelector("bk-message-rail")!;
  rail.items = items;
  await settle();
  return { host, list, rail };
}
async function settle() {
  await frames(4);
  await settled();
  await frames(6);
}
const q = <T extends HTMLElement = HTMLElement>(rail: BkMessageRail, selector: string) => rail.shadowRoot!.querySelector<T>(selector)!;
/** The messages that the list marks after a jump. */
const marked = (list: BkMessageList) => [...list.children].filter((el) => el.getAnimations().some((a) => a.id === "bk-highlight")).map((el) => el.id);
const options = (rail: BkMessageRail) => [...rail.shadowRoot!.querySelectorAll<HTMLElement>(".item")];
const dash = (rail: BkMessageRail, i: number) => options(rail)[i].querySelector(".dash")!.getBoundingClientRect();
const current = (rail: BkMessageRail) => options(rail).findIndex((el) => el.ariaSelected === "true");
const active = (rail: BkMessageRail) => options(rail).findIndex((el) => el.classList.contains("active"));
const scroller = (list: BkMessageList) => list.shadowRoot!.querySelector<HTMLElement>(".scroller")!;
const top = (list: BkMessageList, i: number) => list.querySelector(`#m${i}`)!.getBoundingClientRect().top - scroller(list).getBoundingClientRect().top;
/** The place where a jump puts a message: the pinned bar and the gap of 8px. */
const goal = (list: BkMessageList) => parseFloat(getComputedStyle(scroller(list)).scrollPaddingBlockStart) + 8;
/** Moves the real pointer to a position from the left and top edge of the strip. */
async function point(rail: BkMessageRail, x: number, clientY: number, click = false) {
  const strip = q(rail, ".strip");
  const position = { x, y: clientY - strip.getBoundingClientRect().top };
  await (click ? userEvent.click(strip, { position }) : userEvent.hover(strip, { position }));
  await rail.updateComplete;
}
const tip = (rail: BkMessageRail) => q(rail, "bk-tooltip") as HTMLElement & { open: boolean };

/** Runs `work` and counts how often Chromium styles a part of the rail again, and the style updates of the page.
 * The trace contains the pages of the other test files too: only the parts in the frame of this test count. */
async function restyled(work: () => Promise<void>) {
  type Trace = { value: { name: string; args: { data?: { frame?: string; message?: string; nodeName?: string; reason?: string } } }[] };
  const client = session() as ReturnType<typeof session> & Record<"on" | "off", (event: string, run: (data: Trace) => void) => void>;
  const count = { updates: 0, items: 0 };
  const styled: (string | undefined)[] = [];
  let own: string | undefined;
  const collect = ({ value }: Trace) => {
    for (const { name, args } of value) {
      if (name === "UpdateLayoutTree") count.updates++;
      else if (name === "TimeStamp" && args.data?.message === "bk-rail") own = args.data.frame;
      else if (name === "LayoutInvalidationTracking" && args.data?.reason === "Style changed" && /class='(item|frame)\b/.test(args.data.nodeName ?? "")) styled.push(args.data.frame);
    }
  };
  await commands.lockTrace();
  client.on("Tracing.dataCollected", collect);
  await client.send("Tracing.start", { categories: "devtools.timeline,disabled-by-default-devtools.timeline.invalidationTracking" });
  console.timeStamp("bk-rail");
  await work();
  const complete = new Promise<void>((done) => {
    const end = () => { client.off("Tracing.tracingComplete", end); done(); };
    client.on("Tracing.tracingComplete", end);
  });
  await client.send("Tracing.end");
  await complete;
  client.off("Tracing.dataCollected", collect);
  await commands.unlockTrace();
  expect(own).toBeTruthy();
  count.items = styled.filter((frame) => frame === own).length;
  return count;
}

afterEach(async () => {
  document.body.innerHTML = "";
  await userEvent.unhover(document.body);
});

describe("bk-message-rail", () => {
  it("shows one dash for each item, on whole pixels, 12px from the edge, and takes no space", async () => {
    const { list, rail } = await mount(10);
    const edge = list.getBoundingClientRect().left;
    expect(options(rail)).toHaveLength(10);
    for (let i = 0; i < 9; i++) {
      const box = dash(rail, i);
      expect([box.left - edge, box.height, Number.isInteger(box.top)]).toEqual([12, 2, true]);
      expect(dash(rail, i + 1).top - box.top).toBe(8);
    }
    expect(dash(rail, 3).width).toBe(8);
    expect(q(rail, ".strip").getBoundingClientRect().width).toBe(28);
    expect(scroller(list).getBoundingClientRect().width).toBe(list.getBoundingClientRect().width);
  });

  it("the pointer selects the nearest dash, also between two dashes and beside them", async () => {
    const { rail } = await mount(10);
    const y = dash(rail, 4).top + 1;
    for (const [x, off, expected] of [[2, 0, 4], [26, 3, 4], [26, 5, 5], [14, -3, 4], [14, -5, 3]]) {
      await point(rail, x, y + off);
      expect(active(rail), `${x}, ${off}`).toBe(expected);
    }
    await expect.poll(() => dash(rail, 3).width).toBe(16);
    await expect.poll(() => dash(rail, 2).width).toBe(12);
    await expect.poll(() => dash(rail, 4).width).toBe(12);
  });

  it("the tooltip shows the time and the message beside the active dash, and follows the pointer", async () => {
    const { rail } = await mount(10, { items: itemsOf(10, (i) => ({ text: `Question ${i} ${"long ".repeat(200)}` })) });
    await point(rail, 14, dash(rail, 2).top + 1);
    await expect.poll(() => tip(rail).open).toBe(true);
    const bubble = () => tip(rail).shadowRoot!.querySelector(".tip")!.getBoundingClientRect();
    const middle = () => bubble().top + bubble().height / 2;
    expect(tip(rail).textContent).toContain("Question 2");
    expect(tip(rail).textContent).toMatch(/Nov/);
    const text = q(rail, ".text");
    expect(text.clientHeight).toBeLessThanOrEqual(2 * parseFloat(getComputedStyle(text).lineHeight) + 1);
    await expect.poll(() => Math.abs(middle() - (dash(rail, 2).top + 1))).toBeLessThan(2);
    await point(rail, 14, dash(rail, 8).top + 1);
    expect(tip(rail).textContent).toContain("Question 8");
    await expect.poll(() => Math.abs(middle() - (dash(rail, 8).top + 1))).toBeLessThan(2);
    await userEvent.unhover(q(rail, ".strip"));
    await expect.poll(() => tip(rail).open).toBe(false);
    expect(active(rail)).toBe(-1);
  });

  it("a pointer that leaves and comes back to the same dash before the tooltip shows still gets it", async () => {
    const { rail } = await mount(10);
    const strip = q(rail, ".strip");
    const send = (type: string) => strip.dispatchEvent(new PointerEvent(type, { clientX: 14, clientY: dash(rail, 4).top + 1, pointerType: "mouse" }));
    for (const type of ["pointerenter", "pointermove", "pointerleave", "pointerenter", "pointermove"]) send(type);
    await expect.poll(() => tip(rail).open).toBe(true);
    expect(active(rail)).toBe(4);
  });

  it("a click goes to the message, clear of the pinned bar, and the dash becomes the current one", async () => {
    const { list, rail } = await mount(12);
    expect(current(rail)).toBe(11);
    for (const i of [3, 9, 0, 5]) {
      await point(rail, 14, dash(rail, i).top + 1, true);
      await settle();
      expect(top(list, i)).toBeCloseTo(i ? goal(list) : 16, 0);
      expect(current(rail)).toBe(i);
      expect(marked(list)).toEqual([`m${i}`]);
    }
    const pinned = list.shadowRoot!.querySelector("[part=pinned]")!.getBoundingClientRect();
    const gap = list.querySelector("#m5")!.getBoundingClientRect().top - pinned.bottom;
    expect(gap).toBeCloseTo(8, 0);
  });

  it("the chosen message stays the current one where the end stops the jump, until the reader scrolls", async () => {
    const { list, rail } = await mount(10);
    list.insertAdjacentHTML("beforeend", `<bk-message id="m10" from="user">A</bk-message><bk-message id="m11" from="user">B</bk-message><bk-message id="m12" from="user">C</bk-message>`);
    rail.items = itemsOf(13);
    await settle();
    await point(rail, 14, dash(rail, 11).top + 1, true);
    await settle();
    expect(current(rail)).toBe(11);
    scroller(list).scrollTop -= 1500;
    await settle();
    expect(current(rail)).toBeLessThan(10);
  });

  it("the current place follows the list: while the reader scrolls, and after a jump over many messages", async () => {
    const { list, rail } = await mount(20);
    const s = scroller(list);
    for (const i of [14, 3, 17, 8]) {
      // Messages that come into view get their real height, so the first scroll is not exact.
      for (let n = 0; n < 2; n++) {
        s.scrollTop += top(list, i) - 30;
        await settle();
      }
      expect(current(rail)).toBe(i);
      s.scrollTop += 200;
      await settle();
      expect(current(rail)).toBe(i);
    }
    s.scrollTop = 0;
    await settle();
    expect(current(rail)).toBe(0);
    s.scrollTop = s.scrollHeight;
    await settle();
    expect(current(rail)).toBe(19);
  });
});

describe("bk-message-rail with the keyboard", () => {
  it("is one Tab stop; the arrow keys, Home and End move, and Enter goes to the message", async () => {
    const { list, rail } = await mount(10);
    const strip = q(rail, ".strip");
    expect(rail.shadowRoot!.querySelectorAll("[tabindex]")).toHaveLength(1);
    expect(strip.role).toBe("listbox");
    expect(strip.ariaLabel).toBe("Your messages");
    await userEvent.tab();
    while (!rail.matches(":focus")) await userEvent.tab();
    await rail.updateComplete;
    expect(active(rail)).toBe(9);
    await expect.poll(() => tip(rail).open).toBe(true);
    const press = async (key: string) => { await userEvent.keyboard(key); await rail.updateComplete; return active(rail); };
    expect(await press("{ArrowUp}")).toBe(8);
    expect(await press("{ArrowUp}")).toBe(7);
    expect(await press("{ArrowDown}")).toBe(8);
    expect(await press("{Home}")).toBe(0);
    expect(await press("{ArrowUp}")).toBe(0);
    expect(await press("{End}")).toBe(9);
    expect(await press("{Home}")).toBe(0);
    expect(await press("{ArrowDown}")).toBe(1);
    expect(await press("{ArrowDown}")).toBe(2);
    const option = q(rail, `#${strip.getAttribute("aria-activedescendant")}`);
    expect(option.ariaLabel).toMatch(/Nov.*: Question 2$/);
    expect(tip(rail).textContent).toContain("Question 2");
    expect(current(rail)).toBe(9);
    await userEvent.keyboard("{Enter}");
    await settle();
    expect(current(rail)).toBe(2);
    expect(top(list, 2)).toBeCloseTo(goal(list), 0);
    expect(rail.matches(":focus")).toBe(true);
    await userEvent.keyboard("{Escape}");
    await expect.poll(() => tip(rail).open).toBe(false);
  });
});

describe("bk-message-rail with many messages", () => {
  it("the distance gets smaller by whole pixels, down to 6px, and the strip stays in the list", async () => {
    // 500px, less the pinned bar and two margins of 24px.
    for (const [count, expected] of [[40, 8], [58, 7], [100, 6], [300, 6]]) {
      const { list, rail } = await mount(count, { from: count - 2 });
      expect(dash(rail, 1).top - dash(rail, 0).top, `${count}`).toBe(expected);
      const strip = q(rail, ".strip");
      const box = strip.getBoundingClientRect();
      expect(box.top - list.getBoundingClientRect().top).toBeGreaterThanOrEqual(24);
      expect(list.getBoundingClientRect().bottom - box.bottom).toBeGreaterThanOrEqual(24);
      expect(strip.scrollHeight > strip.clientHeight).toBe(count >= 100);
      document.body.innerHTML = "";
    }
  });

  it("300 items: the strip moves along with the current place and fades at a cut end", async () => {
    const { list, rail } = await mount(300);
    const strip = q(rail, ".strip");
    const inView = (i: number) => {
      const box = strip.getBoundingClientRect();
      return dash(rail, i).top >= box.top && dash(rail, i).bottom <= box.bottom;
    };
    expect(current(rail)).toBe(299);
    expect(inView(299)).toBe(true);
    expect(inView(0)).toBe(false);
    list.scrollToMessage("m150");
    await settle();
    expect(current(rail)).toBe(150);
    const box = strip.getBoundingClientRect();
    expect(Math.abs(dash(rail, 150).top + 1 - (box.top + box.height / 2))).toBeLessThanOrEqual(4);
    const fade = (name: string) => parseFloat(getComputedStyle(strip).getPropertyValue(`--_bk-scroll-edges-${name}`));
    expect([fade("bs"), fade("be")]).toEqual([32, 32]);
    // The pointer selects the nearest dash of the part that shows.
    await point(rail, 14, dash(rail, 160).top + 1);
    expect(active(rail)).toBe(160);
  });

  it("the wheel over a long strip scrolls the conversation, and the strip follows under the pointer", async () => {
    const { list, rail } = await mount(300);
    list.scrollToMessage("m150");
    await settle();
    const strip = q(rail, ".strip");
    await point(rail, 14, dash(rail, 160).top + 1);
    const [view, place] = [scroller(list).scrollTop, strip.scrollTop];
    await userEvent.wheel(strip, { delta: { y: 120 } });
    await expect.poll(() => scroller(list).scrollTop).toBe(view + 120);
    expect(strip.scrollTop).toBe(place);
    for (let i = 0; i < 6; i++) await userEvent.wheel(strip, { delta: { y: 1000 } });
    await settle();
    expect(current(rail)).toBeGreaterThan(155);
    const box = strip.getBoundingClientRect();
    expect(Math.abs(dash(rail, current(rail)).top + 1 - (box.top + box.height / 2))).toBeLessThanOrEqual(4);
    // The tooltip comes back with the next move of the pointer.
    expect(active(rail)).toBe(-1);
    await point(rail, 15, box.top + 100);
    expect(active(rail)).toBeGreaterThan(-1);
  });

  it("a wheel over a strip that does not scroll moves the conversation", async () => {
    const { list, rail } = await mount(10);
    const before = scroller(list).scrollTop;
    await userEvent.wheel(q(rail, ".strip"), { delta: { y: -120 } });
    await expect.poll(() => scroller(list).scrollTop).toBe(before - 120);
    await settle();
    expect(list.atEnd).toBe(false);
  });

  it("an item with a gap starts 12px later, and its note is in the tooltip and in the option", async () => {
    const { rail } = await mount(10, { items: itemsOf(10, (i) => (i === 0 || i === 4 ? { gap: true, note: "A fresh session took over" } : {})) });
    expect(dash(rail, 4).top - dash(rail, 3).top).toBe(20);
    expect(dash(rail, 5).top - dash(rail, 4).top).toBe(8);
    // Nothing comes before the first dash.
    expect(dash(rail, 0).top - q(rail, ".strip").getBoundingClientRect().top).toBe(3);
    await point(rail, 14, dash(rail, 4).top + 1);
    expect(q(rail, ".note").textContent).toBe("A fresh session took over");
    expect(options(rail)[4].getAttribute("aria-description")).toBe("A fresh session took over");
    await point(rail, 14, dash(rail, 5).top + 1);
    expect(q(rail, ".note")).toBeNull();
    // The pointer in the gap: the nearest dash of the two.
    await point(rail, 14, dash(rail, 3).top + 7);
    expect(active(rail)).toBe(3);
    await point(rail, 14, dash(rail, 4).top - 7);
    expect(active(rail)).toBe(4);
  });
});

describe("bk-message-rail with a conversation that loads in pages", () => {
  const load = (list: BkMessageList, from: number, to: number) => list.querySelector("bk-message-rail")!.insertAdjacentHTML("afterend", turns(from, to));
  const choose = async (rail: BkMessageRail, i: number) => {
    const event = nextEvent<CustomEvent<MessageRailSelectDetail>>(rail, "select");
    await point(rail, 14, dash(rail, i).top + 1, true);
    return (await event).detail;
  };

  it("fires select with the id, and says whether the message is in the list", async () => {
    const { rail } = await mount(20, { from: 15 });
    expect(await choose(rail, 17)).toEqual({ id: "m17", loaded: true });
    expect(await choose(rail, 4)).toEqual({ id: "m4", loaded: false });
  });

  it("waits for a message that is not in the list, and goes to it when it comes", async () => {
    const { list, rail } = await mount(20, { from: 15 });
    const before = scroller(list).scrollTop;
    await choose(rail, 4);
    await settle();
    expect(scroller(list).scrollTop).toBe(before);
    expect(q(rail, ".strip").ariaBusy).toBe("true");
    // The first page does not contain the message yet.
    load(list, 8, 15);
    await settle();
    expect(q(rail, ".strip").ariaBusy).toBe("true");
    load(list, 2, 8);
    await settle();
    expect(q(rail, ".strip").ariaBusy).toBeNull();
    expect(top(list, 4)).toBeCloseTo(goal(list), 0);
    expect(current(rail)).toBe(4);
    expect(marked(list)).toEqual(["m4"]);
  });

  it("a scroll of the reader or another choice ends the wait", async () => {
    for (const other of ["scroll", "choice"]) {
      const { list, rail } = await mount(20, { from: 15 });
      await choose(rail, 4);
      if (other === "scroll") scroller(list).dispatchEvent(new WheelEvent("wheel", { deltaY: 5, bubbles: true, composed: true }));
      else await choose(rail, 17);
      await settle();
      expect(q(rail, ".strip").ariaBusy, other).toBeNull();
      load(list, 0, 15);
      await settle();
      expect(top(list, 4), other).toBeLessThan(-1000);
      document.body.innerHTML = "";
    }
  });

  it("a prevented select moves nothing; the app finishes the jump with the same distance", async () => {
    const { list, rail } = await mount(20, { from: 15 });
    rail.addEventListener("select", (e) => e.preventDefault());
    const before = scroller(list).scrollTop;
    await choose(rail, 17);
    await settle();
    expect(scroller(list).scrollTop).toBe(before);
    await choose(rail, 4);
    expect(q(rail, ".strip").ariaBusy).toBeNull();
    load(list, 0, 15);
    await settle();
    expect(top(list, 4)).toBeLessThan(-1000);
    // Directly after the app adds the messages: they have no height yet.
    list.querySelector("#m4")!.remove();
    list.querySelector("#m5")!.insertAdjacentHTML("beforebegin", turn(4));
    expect(list.scrollToMessage("m4")).toBe(true);
    await settle();
    expect(top(list, 4)).toBeCloseTo(goal(list), 0);
    expect(list.scrollToMessage("missing")).toBe(false);
    expect(list.atEnd).toBe(false);
  });

  it("above the first loaded message, the message before it is the current one", async () => {
    const { list, rail } = await mount(20, { from: 15 });
    list.querySelector("#m15")!.insertAdjacentHTML("beforebegin", `<bk-message><p style="block-size: 900px">Answer 14</p></bk-message>`);
    scroller(list).scrollTop = 0;
    await settle();
    expect(current(rail)).toBe(14);
  });

  it("with no message of the items in the list, the last one is the current one, and a long strip shows it", async () => {
    // The end of a long answer: the list contains only its last part.
    const { list, rail } = await mount(300, { from: 300 });
    list.insertAdjacentHTML("beforeend", `<bk-message><p style="block-size: 900px">Answer 299</p></bk-message>`);
    await settle();
    expect(current(rail)).toBe(299);
    const box = q(rail, ".strip").getBoundingClientRect();
    expect(dash(rail, 299).bottom).toBeLessThanOrEqual(box.bottom);
    // The page with the messages comes: the place is the one of the reader.
    list.querySelector("bk-message")!.insertAdjacentHTML("beforebegin", turns(298, 300));
    list.scrollToMessage("m298");
    await settle();
    expect(current(rail)).toBe(298);
  });
});

describe("bk-message-rail where it does not fit", () => {
  const visible = (rail: BkMessageRail) => !!q(rail, ".strip")?.checkVisibility();

  it("shows from a list of 640px, and in a list that gets wider", async () => {
    const { host, rail } = await mount(10, { width: 639 });
    expect(visible(rail)).toBe(false);
    host.style.inlineSize = "640px";
    await settle();
    expect(visible(rail)).toBe(true);
    host.style.inlineSize = "500px";
    await settle();
    expect(visible(rail)).toBe(false);
  });

  it("shows nothing for fewer than two items", async () => {
    const { rail } = await mount(1);
    expect(visible(rail)).toBe(false);
  });

  it("is hidden on a touch screen", async () => {
    const { rail } = await mount(10);
    expect(visible(rail)).toBe(true);
    await session().send("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 1 });
    try {
      await expect.poll(() => matchMedia("(pointer: coarse)").matches).toBe(true);
      expect(visible(rail)).toBe(false);
    } finally {
      await session().send("Emulation.setTouchEmulationEnabled", { enabled: false });
    }
  });

  it("right to left: the strip is at the right edge, and the tooltip to the left of it", async () => {
    const { list, rail } = await mount(10, { attrs: `dir="rtl"` });
    const edge = list.getBoundingClientRect().right;
    expect(edge - dash(rail, 3).right).toBe(12);
    expect(edge - q(rail, ".strip").getBoundingClientRect().right).toBe(0);
    await point(rail, 14, dash(rail, 3).top + 1);
    expect(active(rail)).toBe(3);
    await expect.poll(() => tip(rail).open).toBe(true);
    await expect.poll(() => tip(rail).shadowRoot!.querySelector(".tip")!.getBoundingClientRect().right).toBeLessThan(dash(rail, 3).left);
  });

  /** One event of a pointer that is pressed on the strip. */
  const press = (rail: BkMessageRail, type: string, clientY: number, clientX = 14) =>
    q(rail, ".strip").dispatchEvent(new PointerEvent(type, { pointerId: 1, isPrimary: true, pointerType: "mouse", button: type === "pointermove" ? -1 : 0, buttons: type === "pointerup" ? 0 : 1, clientX, clientY, bubbles: true, composed: true, cancelable: true }));
  const centre = (rail: BkMessageRail, i: number) => dash(rail, i).top + 1;
  const selects = (rail: BkMessageRail) => {
    const all: MessageRailSelectDetail[] = [];
    rail.addEventListener("select", (e) => all.push((e as CustomEvent<MessageRailSelectDetail>).detail));
    return all;
  };

  it("a drag moves the conversation with the pointer, also between two dashes, and stays there on release", async () => {
    const { list, rail } = await mount(20);
    const fired = selects(rail);
    const at = Array.from({ length: 20 }, (_, i) => centre(rail, i));
    press(rail, "pointerdown", at[15]);
    press(rail, "pointermove", at[15] - 2);
    await settle();
    expect(list.atEnd, "a press alone moves nothing").toBe(true);
    press(rail, "pointermove", at[8]);
    await settle();
    expect(top(list, 8)).toBeCloseTo(goal(list), 0);
    expect([current(rail), active(rail), tip(rail).open]).toEqual([8, 8, true]);
    expect(q(rail, ".text").textContent).toBe("Question 8");
    press(rail, "pointermove", (at[5] + at[6]) / 2);
    await settle();
    expect((top(list, 5) + top(list, 6)) / 2).toBeCloseTo(goal(list), 0);
    const view = scroller(list).scrollTop;
    press(rail, "pointerup", (at[5] + at[6]) / 2);
    q(rail, ".strip").click();
    await settle();
    expect(scroller(list).scrollTop).toBe(view);
    expect(fired).toEqual([]);
    // The next press without a movement is a click again.
    await point(rail, 14, at[3], true);
    await settle();
    expect(top(list, 3)).toBeCloseTo(goal(list), 0);
    expect(fired).toEqual([{ id: "m3", loaded: true }]);
  });

  it("a real pointer can leave the strip during the drag, and selects no text", async () => {
    const { list, rail } = await mount(20);
    const strip = q(rail, ".strip");
    const from = strip.getBoundingClientRect();
    const to = scroller(list).getBoundingClientRect();
    await userEvent.dragAndDrop(strip, scroller(list), {
      sourcePosition: { x: 14, y: centre(rail, 15) - from.top }, targetPosition: { x: 400, y: centre(rail, 6) - to.top },
    });
    await settle();
    expect(top(list, 6)).toBeCloseTo(goal(list), 0);
    expect(String(getSelection())).toBe("");
    // The drag is over: the pointer moves nothing.
    const view = scroller(list).scrollTop;
    await point(rail, 14, centre(rail, 12));
    await settle();
    expect(scroller(list).scrollTop).toBe(view);
  });

  it("past the ends of the strip, a drag goes to the start and to the end of the conversation", async () => {
    const { list, rail } = await mount(20);
    const box = q(rail, ".strip").getBoundingClientRect();
    press(rail, "pointerdown", centre(rail, 10));
    press(rail, "pointermove", box.top - 20);
    await settle();
    expect([scroller(list).scrollTop, current(rail)]).toEqual([0, 0]);
    press(rail, "pointermove", box.bottom + 20);
    await settle();
    expect([list.atEnd, current(rail)]).toEqual([true, 19]);
    press(rail, "pointerup", box.bottom + 20);
  });

  it("Escape during a drag goes back to the place before it, from the middle and from the end", async () => {
    const { list, rail } = await mount(20);
    const outside: string[] = [];
    const onKey = (e: KeyboardEvent) => outside.push(e.key);
    document.addEventListener("keydown", onKey);
    for (const start of ["end", "middle"]) {
      if (start === "middle") {
        list.scrollToMessage("m10");
        await settle();
        scroller(list).scrollTop += 130;
        await settle();
      }
      // The position of a message: the scroll position changes when messages get their real height.
      const near = start === "end" ? 19 : 10;
      const [view, place] = [top(list, near), current(rail)];
      press(rail, "pointerdown", centre(rail, 15));
      press(rail, "pointermove", centre(rail, 3));
      await settle();
      expect(current(rail), start).toBe(3);
      await userEvent.keyboard("{Escape}");
      await settle();
      expect(Math.abs(top(list, near) - view), start).toBeLessThanOrEqual(1);
      expect([current(rail), list.atEnd, tip(rail).open], start).toEqual([place, start === "end", false]);
      press(rail, "pointermove", centre(rail, 5));
      press(rail, "pointerup", centre(rail, 5));
      q(rail, ".strip").click();
      await settle();
      expect(Math.abs(top(list, near) - view), start).toBeLessThanOrEqual(1);
    }
    document.removeEventListener("keydown", onKey);
    expect(outside).toEqual([]);
  });

  it("a drag at an end of a long strip moves the strip on, to the first message, and then stops", async () => {
    const { list, rail } = await mount(120);
    const strip = q(rail, ".strip");
    expect(strip.scrollTop).toBeGreaterThan(100);
    const box = strip.getBoundingClientRect();
    press(rail, "pointerdown", box.top + box.height / 2);
    press(rail, "pointermove", box.top + 3);
    await expect.poll(() => strip.scrollTop, { timeout: 10_000 }).toBe(0);
    await settle();
    expect([active(rail), current(rail)]).toEqual([0, 0]);
    expect(scroller(list).scrollTop).toBe(0);
    const native = window.requestAnimationFrame;
    let asked = 0;
    window.requestAnimationFrame = (run) => { asked++; return native(run); };
    await new Promise((r) => setTimeout(r, 100));
    window.requestAnimationFrame = native;
    expect(asked, "no loop of frames under a pointer that stands still").toBe(0);
    press(rail, "pointerup", box.top + 3);
  });

  it("a drag over messages that are not in the list fires select one time, on release", async () => {
    const { list, rail } = await mount(20, { from: 12 });
    const fired = selects(rail);
    press(rail, "pointerdown", centre(rail, 16));
    for (let i = 15; i >= 4; i--) {
      press(rail, "pointermove", centre(rail, i));
      await frames(2);
    }
    await settle();
    expect(fired).toEqual([]);
    expect(q(rail, ".text").textContent).toBe("Question 4");
    expect([current(rail), scroller(list).scrollTop], "the conversation waits at the first loaded message").toEqual([12, 0]);
    press(rail, "pointerup", centre(rail, 4));
    q(rail, ".strip").click();
    await settle();
    expect(fired).toEqual([{ id: "m4", loaded: false }]);
    expect(q(rail, ".strip").ariaBusy).toBe("true");
  });

  it("600 messages: hover and drag format no text again, a frame scrolls one time, and an idle page does nothing", async () => {
    const { list, rail } = await mount(300);
    const box = q(rail, ".strip").getBoundingClientRect();
    const native = window.requestAnimationFrame;
    const plain = Object.getOwnPropertyDescriptor(Intl.DateTimeFormat.prototype, "format")!;
    let formatted = 0;
    Object.defineProperty(Intl.DateTimeFormat.prototype, "format", { configurable: true, get() { formatted++; return plain.get!.call(this); } });
    const scroll = scroller(list);
    const position = Object.getOwnPropertyDescriptor(Element.prototype, "scrollTop")!;
    let writes = 0;
    Object.defineProperty(scroll, "scrollTop", { configurable: true, get: () => position.get!.call(scroll), set: (v) => { writes++; position.set!.call(scroll, v); } });
    try {
      press(rail, "pointermove", box.top + 100);
      await rail.updateComplete;
      formatted = 0;
      for (let i = 0; i < 20; i++) {
        press(rail, "pointermove", box.top + 100 + 6 * i);
        await rail.updateComplete;
      }
      // Each move changes the text of the tooltip and at most 5 dashes, of 300.
      expect(formatted).toBeLessThanOrEqual(20 * 6);
      press(rail, "pointerdown", box.top + 200);
      await settle();
      writes = 0;
      const most: number[] = [];
      for (let i = 0; i < 20; i++) {
        const before = writes;
        // Several moves in one frame.
        for (let k = 0; k < 4; k++) press(rail, "pointermove", box.top + 200 - 5 * i - k);
        await frames(1);
        most.push(writes - before);
      }
      expect(writes).toBeGreaterThan(10);
      expect(Math.max(...most)).toBeLessThanOrEqual(1);
      press(rail, "pointerup", box.top + 100);
      await settle();
      let work = 0;
      window.requestAnimationFrame = (run) => { work++; return native(run); };
      for (const el of [list, rail]) {
        const run = el.requestUpdate.bind(el);
        el.requestUpdate = (...args) => { work++; run(...args); };
      }
      writes = 0;
      await new Promise((r) => setTimeout(r, 200));
      expect([work, writes]).toEqual([0, 0]);
    } finally {
      window.requestAnimationFrame = native;
      Object.defineProperty(Intl.DateTimeFormat.prototype, "format", plain);
    }
  });

  it("140 items: an animation elsewhere, a scroll and a drag do not style the dashes again", async () => {
    const { host, list, rail } = await mount(140);
    // As in an app: the list gets its height from boxes in boxes, so the browser measures it more than one time in a layout.
    const view = document.createElement("div");
    view.style.cssText = "container-type: size; inline-size: 800px; block-size: 600px; display: flex; flex-direction: column";
    view.innerHTML = `<div style="flex: 1 1 0; min-block-size: 0; display: flex; flex-direction: column">
      <div style="flex: 1 1 auto; min-block-size: 0; display: flex; flex-direction: column">
        <div style="flex: 1 1 0; min-block-size: 0"><div style="display: grid; grid-template-rows: minmax(0, 1fr); block-size: 100%">
          <div style="display: flex; flex-direction: column; min-block-size: 0"><div class="body" style="flex: 1 1 auto; min-block-size: 0; display: flex; flex-direction: column"></div></div>
        </div></div></div></div>`;
    const beat = document.createElement("div");
    host.replaceWith(view);
    host.style.cssText = "display: contents";
    list.style.minBlockSize = "0";
    view.querySelector(".body")!.append(host);
    view.append(beat);
    // The width needs a style update in each frame, as an animation that the compositor cannot run.
    beat.animate([{ width: "10px" }, { width: "90px" }], { duration: 300, iterations: Infinity, direction: "alternate" });
    await settle();
    const idle = await restyled(() => frames(30));
    const scroll = await restyled(async () => {
      for (let i = 0; i < 30; i++) {
        scroller(list).scrollTop += i < 15 ? -200 : 200;
        await frames(1);
      }
    });
    const box = q(rail, ".strip").getBoundingClientRect();
    press(rail, "pointerdown", box.top + 200);
    const drag = await restyled(async () => {
      for (let i = 0; i < 30; i++) {
        press(rail, "pointermove", box.top + 200 - 4 * i);
        await frames(1);
      }
    });
    press(rail, "pointerup", box.top + 80);
    for (const { updates } of [idle, scroll, drag]) expect(updates).toBeGreaterThan(10);
    expect([idle.items, scroll.items, drag.items]).toEqual([0, 0, 0]);
  });
});
