import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-transport.js";
import type { BkTransport } from "./bk-transport.js";
import { settled } from "../testing.js";

async function mount(attributes = "", content = "", width = 600) {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  host.innerHTML = `<bk-transport ${attributes}>${content}</bk-transport>`;
  document.body.append(host);
  const el = host.firstElementChild as BkTransport;
  const events: string[] = [];
  for (const type of ["play", "pause", "seeking", "seeked"]) {
    el.addEventListener(type, () => events.push(/seek/.test(type) ? `${type} ${el.currentTime}` : type));
    host.addEventListener(type, () => events.push(`${type} bubbles`));
  }
  await settled(host);
  return { host, el, events, buttons: () => [...el.shadowRoot!.querySelectorAll("bk-button")] };
}
const names = (list: Element[]) => list.map((b) => b.getAttribute("label"));
const value = (el: Element) => el.shadowRoot!.querySelector(".value")!.textContent;
const focused = (el: Element) => el.shadowRoot!.activeElement?.getAttribute("label");
const said = () => document.querySelector("[data-bk-announcer='']")?.textContent;
afterEach(() => { document.body.innerHTML = ""; });

describe("bk-transport", () => {
  it("play and pause are requests: the app sets `playing`", async () => {
    const { el, events, buttons } = await mount('duration="10"');
    buttons()[2].click();
    expect(events).toEqual(["play"]);
    expect(el.playing).toBe(false);
    el.playing = true;
    await settled(el);
    expect(names(buttons())[2]).toBe("Pause");
    buttons()[2].click();
    expect(events).toEqual(["play", "pause"]);
    expect(el.playing).toBe(true);
  });

  it("steps by 0.01 seconds without float noise, and by a whole frame with a rate", async () => {
    const { el, events, buttons } = await mount('duration="10" current-time="0.28"');
    buttons()[3].click();
    expect(events).toEqual(["seeking 0.29", "seeked 0.29"]);
    buttons()[1].click();
    buttons()[1].click();
    expect(el.currentTime).toBe(0.27);
    el.rate = 30;
    el.duration = 900;
    el.currentTime = 12.4;
    buttons()[3].click();
    expect(el.currentTime).toBe(13);
    el.step = 5;
    buttons()[3].click();
    expect(el.currentTime).toBe(20);
  });

  it("goes to the ends and stops there without an event", async () => {
    const { el, events, buttons } = await mount('duration="90" rate="30" current-time="40"');
    buttons()[4].click();
    expect(el.currentTime).toBe(90);
    events.length = 0;
    buttons()[3].click();
    buttons()[4].click();
    expect(events).toEqual([]);
    buttons()[0].click();
    buttons()[1].click();
    expect(events).toEqual(["seeking 0", "seeked 0"]);
  });

  it("the end is the last step that is not after the duration", async () => {
    const { el, events, buttons } = await mount('duration="10.7" step="1" current-time="9"');
    buttons()[4].click();
    expect(el.currentTime).toBe(10);
    // The app stopped after the last step: a step forward does not go back.
    el.currentTime = 10.6;
    events.length = 0;
    buttons()[3].click();
    expect(el.currentTime).toBe(10.6);
    expect(events).toEqual([]);
  });

  it("a time of the app is not rounded, fires no event and shows without a render", async () => {
    const { el, events } = await mount('duration="10"');
    el.currentTime = 1.23456;
    expect(el.currentTime).toBe(1.23456);
    expect(value(el)).toBe("0:01.23");
    expect(el.isUpdatePending).toBe(false);
    expect(events).toEqual([]);
    el.currentTime = Number.NaN;
    expect(value(el)).toBe("0:00.00");
  });

  it("the time is right when a new format gives the text of the last render", async () => {
    const { el } = await mount('duration="10"');
    expect(value(el)).toBe("0:00.00");
    el.currentTime = 5;
    el.format = () => "0:00.00";
    await settled(el);
    expect(value(el)).toBe("0:00.00");
  });

  it("shows seconds, frames, the format of the app and the language", async () => {
    const { el } = await mount('duration="65" current-time="5.5"');
    const time = () => el.shadowRoot!.querySelector<HTMLElement>(".time")!.innerText.replace(/\s+/g, " ").trim();
    expect(time()).toContain("/ 1:05.00");
    el.rate = 30; el.duration = 900; el.currentTime = 312;
    await settled(el);
    expect(value(el)).toBe("0:00:10:12");
    el.format = (t) => `#${t}`;
    await settled(el);
    expect(value(el)).toBe("#312");
    el.format = undefined; el.rate = 1; el.currentTime = 5.5; el.lang = "de";
    await settled(el);
    await expect.poll(() => value(el)).toBe("0:05,50");
    await expect.poll(() => el.shadowRoot!.querySelector("bk-toolbar")!.label).toBe("Wiedergabe");
  });

  it("the time keeps its place while the position grows", async () => {
    const { el } = await mount('duration="1000"');
    const width = () => el.shadowRoot!.querySelector(".time")!.getBoundingClientRect().width;
    const before = width();
    el.currentTime = 999;
    expect(width()).toBe(before);
  });

  it("is one tab stop; the arrows, Home and End move between the buttons", async () => {
    const { host, el, events } = await mount('duration="90" rate="30"');
    host.insertAdjacentHTML("afterbegin", "<button>before</button>");
    host.insertAdjacentHTML("beforeend", "<button id=after>after</button>");
    host.querySelector("button")!.focus();
    await userEvent.keyboard("{Tab}");
    expect(focused(el)).toBe("Go to the start");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(focused(el)).toBe("Play");
    await userEvent.keyboard(" ");
    expect(events).toEqual(["play"]);
    await userEvent.keyboard("{ArrowRight}{Enter}");
    expect(el.currentTime).toBe(1);
    await userEvent.keyboard("{End}");
    expect(focused(el)).toBe("Go to the end");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement?.id).toBe("after");
    await userEvent.keyboard("{Shift>}{Tab}{/Shift}");
    expect(focused(el)).toBe("Go to the end");
  });

  it("right to left: the start is on the right, the arrows and the icons follow, the time stays left to right", async () => {
    const { host, el, buttons } = await mount('duration="90" rate="30"');
    host.dir = "rtl";
    await settled(host);
    const [start, , play] = buttons();
    expect(start.getBoundingClientRect().left).toBeGreaterThan(play.getBoundingClientRect().left);
    expect(getComputedStyle(start).scale).toBe("-1 1");
    expect(getComputedStyle(play).scale).toBe("none");
    expect(getComputedStyle(el.shadowRoot!.querySelector(".time")!).direction).toBe("ltr");
    el.focus();
    await userEvent.keyboard("{ArrowLeft}");
    expect(focused(el)).toBe("Go one step back");
  });

  it("a screen reader hears the new time after a button, and nothing while the app plays", async () => {
    const { el, buttons } = await mount('duration="90" rate="30"');
    el.currentTime = 7;
    await new Promise((r) => setTimeout(r, 80));
    expect(said() ?? "").toBe("");
    buttons()[3].click();
    await expect.poll(said).toBe("0:00:00:08");
    expect(el.shadowRoot!.querySelector(".time")!.getAttribute("role")).toBe("timer");
  });

  it("disabled: no button works, and the time stays readable", async () => {
    const { el, events, buttons } = await mount('disabled duration="10" current-time="5"');
    for (const b of buttons()) b.click();
    expect(getComputedStyle(el.shadowRoot!.querySelector(".time")!).opacity).toBe("1");
    expect(events).toEqual([]);
    expect(el.currentTime).toBe(5);
  });

  it("the slots use space only with content; a narrow row wraps", async () => {
    const { el, host } = await mount('duration="10"');
    const slots = () => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".slot")].map((s) => s.offsetWidth > 0);
    expect(slots()).toEqual([false, false]);
    el.innerHTML = '<button slot="start">a</button><button slot="end">b</button>';
    await settled(el);
    expect(slots()).toEqual([true, true]);
    host.style.width = "240px";
    await settled(el);
    expect(el.scrollWidth).toBeLessThanOrEqual(240);
  });
});
