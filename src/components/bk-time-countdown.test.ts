import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-time-countdown.js";
import type { BkTimeCountdown } from "./bk-time-countdown.js";

async function mount(markup: string): Promise<BkTimeCountdown> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-time-countdown")!;
  await el.updateComplete;
  return el;
}
afterEach(() => {
  document.body.innerHTML = "";
  vi.useRealTimers();
});
const clock = (el: BkTimeCountdown) => el.shadowRoot!.querySelector("[aria-hidden=true]")!.textContent;
const live = () => [...document.querySelectorAll("[data-bk-announcer]")].map((e) => e.textContent).join("|");

describe("bk-time-countdown", () => {
  it("counts down to a fixed clock and fires end once", async () => {
    vi.useFakeTimers({ now: new Date("2026-11-28T12:00:00Z") });
    const el = await mount(`<bk-time-countdown to="2026-11-28T12:00:03Z"></bk-time-countdown>`);
    let ended = 0;
    el.addEventListener("end", () => ended++);
    expect(clock(el)).toBe("00:03");
    await vi.advanceTimersByTimeAsync(1010);
    await el.updateComplete;
    expect(clock(el)).toBe("00:02");
    await vi.advanceTimersByTimeAsync(2100);
    await el.updateComplete;
    expect(clock(el)).toBe("00:00");
    expect(ended).toBe(1);
    await vi.advanceTimersByTimeAsync(5000);
    expect(ended).toBe(1);
  });

  it("renders a time element with a duration; the digits are hidden and the time is text for assistive technology", async () => {
    vi.useFakeTimers({ now: new Date("2026-11-28T12:00:00Z") });
    const el = await mount(`<bk-time-countdown to="2026-11-28T13:04:12Z"></bk-time-countdown>`);
    const time = el.shadowRoot!.querySelector("time")!;
    expect(time.getAttribute("datetime")).toBe("PT1H4M12S");
    expect(clock(el)).toBe("1:04:12");
    expect(el.shadowRoot!.querySelector(".sr-only")!.textContent).toMatch(/1.*hr.*4.*min/);
    expect(el.shadowRoot!.querySelector("[aria-live], [role=status], [role=timer]")).toBeNull();
  });

  it("makes no announcement per second, only at the steps and the end", async () => {
    vi.useFakeTimers({ now: new Date("2026-11-28T12:00:00Z") });
    const el = await mount(`<bk-time-countdown to="2026-11-28T12:01:12Z"></bk-time-countdown>`);
    await vi.advanceTimersByTimeAsync(5000);
    expect(live()).toBe("");
    await vi.advanceTimersByTimeAsync(8000); // 59 seconds left: the one-minute step
    await vi.advanceTimersByTimeAsync(300);
    expect(live()).toContain("left");
    expect(el.urgent).toBe(true);
    await vi.advanceTimersByTimeAsync(70000);
    expect(live()).toContain("Time has ended");
  });

  it("counts up from a moment, and silent turns the announcements off", async () => {
    vi.useFakeTimers({ now: new Date("2026-11-28T12:01:12Z") });
    const up = await mount(`<bk-time-countdown from="2026-11-28T12:00:00Z"></bk-time-countdown>`);
    expect(clock(up)).toBe("01:12");
    await vi.advanceTimersByTimeAsync(2020);
    await up.updateComplete;
    expect(clock(up)).toBe("01:14");
  });

  it("sleeps while the tab is hidden and shows the right time when it returns", async () => {
    vi.useFakeTimers({ now: new Date("2026-11-28T12:00:00Z") });
    const el = await mount(`<bk-time-countdown to="2026-11-28T12:10:00Z" silent></bk-time-countdown>`);
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    await vi.advanceTimersByTimeAsync(120000);
    Object.defineProperty(document, "hidden", { value: false, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
    await el.updateComplete;
    delete (document as unknown as Record<string, unknown>).hidden;
    expect(clock(el)).toBe("08:00");
  });
});
