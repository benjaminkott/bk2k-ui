import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-relative-time.js";
import type { BkRelativeTime } from "./bk-relative-time.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkRelativeTime> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-relative-time") as BkRelativeTime;
  await el.updateComplete;
  return el;
}
const time = (el: BkRelativeTime) => el.shadowRoot!.querySelector("time");

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("bk-relative-time", () => {
  it("renders <time> in the element's locale with the absolute date as title", async () => {
    const iso = new Date(Date.now() - 3 * 60_000).toISOString();
    const el = await mount(`<span lang="de"><bk-relative-time datetime="${iso}"></bk-relative-time></span>`);
    const t = time(el)!;
    expect(t.textContent).toBe("vor 3 Minuten");
    expect(t.getAttribute("datetime")).toBe(iso);
    expect(t.title).toMatch(/\d{4}/);
  });

  it("supports duration and datetime formats and a fallback slot", async () => {
    const el = await mount(`<bk-relative-time lang="en" format="duration"></bk-relative-time>`);
    el.datetime = Date.now() - (4 * 60_000 + 12_000);
    await el.updateComplete;
    expect(time(el)!.textContent).toMatch(/4\s?min.*12\s?sec/);
    el.format = "datetime";
    el.datetime = new Date(2026, 0, 2, 9, 5);
    await el.updateComplete;
    expect(time(el)!.textContent).toMatch(/Jan 2, 2026/);
    el.datetime = "not a date";
    await el.updateComplete;
    expect(time(el)).toBeNull();
    expect(el.shadowRoot!.querySelector("slot")).not.toBeNull();
  });

  it("updates itself from one shared timer", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    const start = Date.now();
    const host = document.createElement("div");
    host.innerHTML = `<bk-relative-time lang="en" numeric="always"></bk-relative-time><bk-relative-time lang="en" numeric="always"></bk-relative-time>`;
    document.body.append(host);
    const [a, b] = [...host.querySelectorAll<BkRelativeTime>("bk-relative-time")];
    a.datetime = start - 10_000;
    b.datetime = start - 20_000;
    await a.updateComplete;
    await b.updateComplete;
    expect(time(a)!.textContent).toBe("10 seconds ago");
    expect(vi.getTimerCount()).toBe(1);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(time(a)!.textContent).toBe("15 seconds ago");
    expect(time(b)!.textContent).toBe("25 seconds ago");
    expect(vi.getTimerCount()).toBe(1);
    host.remove();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(vi.getTimerCount()).toBe(0);
  });
});
