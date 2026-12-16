import { afterEach, describe, expect, it, vi } from "vitest";
import "./bk-time-relative.js";
import type { BkTimeRelative } from "./bk-time-relative.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string): Promise<BkTimeRelative> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector("bk-time-relative") as BkTimeRelative;
  await el.updateComplete;
  return el;
}
const time = (el: BkTimeRelative) => el.shadowRoot!.querySelector("time");

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = "";
});

describe("time-zone", () => {
  it("writes the absolute date and time in the zone, with its name", async () => {
    const el = await mount(`<bk-time-relative lang="en-GB" datetime="2026-11-12T09:30:00Z" format="datetime" time-zone="Asia/Tokyo"></bk-time-relative>`);
    const text = time(el)!.textContent!;
    expect(text).toMatch(/18:30/);
    expect(text).toMatch(/GMT\+9|JST/);
    const berlin = await mount(`<bk-time-relative lang="en-GB" datetime="2026-11-12T09:30:00Z" time-zone="Europe/Berlin"></bk-time-relative>`);
    expect(time(berlin)!.title).toMatch(/10:30/);
  });
});

describe("bk-time-relative", () => {
  it("names the zone of the browser in the tooltip", async () => {
    const iso = "2026-11-12T09:30:00Z";
    const el = await mount(`<bk-time-relative lang="en-GB" datetime="${iso}"></bk-time-relative>`);
    const name = new Intl.DateTimeFormat("en-GB", { timeZoneName: "short" }).formatToParts(new Date(iso)).find((p) => p.type === "timeZoneName")!.value;
    expect(time(el)!.title.endsWith(` ${name}`)).toBe(true);
  });

  it("renders <time> in the element's locale with the absolute date as title", async () => {
    const iso = new Date(Date.now() - 3 * 60_000).toISOString();
    const el = await mount(`<span lang="de"><bk-time-relative datetime="${iso}"></bk-time-relative></span>`);
    const t = time(el)!;
    expect(t.textContent).toBe("vor 3 Minuten");
    expect(t.getAttribute("datetime")).toBe(iso);
    expect(t.title).toMatch(/\d{4}/);
  });

  it("supports duration and datetime formats and a fallback slot", async () => {
    const el = await mount(`<bk-time-relative lang="en" format="duration"></bk-time-relative>`);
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
    host.innerHTML = `<bk-time-relative lang="en" numeric="always"></bk-time-relative><bk-time-relative lang="en" numeric="always"></bk-time-relative>`;
    document.body.append(host);
    const [a, b] = [...host.querySelectorAll<BkTimeRelative>("bk-time-relative")];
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

  it("refreshes and resumes its timer after reconnecting", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout", "Date"] });
    const el = document.createElement("bk-time-relative");
    el.lang = "en";
    el.numeric = "always";
    el.datetime = Date.now() - 10_000;
    document.body.append(el);
    await el.updateComplete;
    expect(time(el)!.textContent).toBe("10 seconds ago");
    el.remove();
    await vi.advanceTimersByTimeAsync(5_000);
    document.body.append(el);
    await el.updateComplete;
    expect(time(el)!.textContent).toBe("15 seconds ago");
    await vi.advanceTimersByTimeAsync(2_000);
    expect(time(el)!.textContent).toBe("17 seconds ago");
    el.remove();
    expect(vi.getTimerCount()).toBe(0);
  });
});
