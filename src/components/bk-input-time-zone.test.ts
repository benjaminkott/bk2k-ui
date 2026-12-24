import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-input-time-zone.js";
import type { BkInputTimeZone } from "./bk-input-time-zone.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-input-time-zone")! as BkInputTimeZone;
  await el.updateComplete;
  return el;
}
afterEach(() => (document.body.innerHTML = ""));

describe("bk-input-time-zone", () => {
  it("starts with the zone of the browser and takes an IANA value", async () => {
    const el = await mount(`<bk-input-time-zone label="Time zone"></bk-input-time-zone>`);
    expect(el.value).toBe(new Intl.DateTimeFormat().resolvedOptions().timeZone);
    const b = await mount(`<bk-input-time-zone label="Time zone" value="Europe/Berlin"></bk-input-time-zone>`);
    expect(b.value).toBe("Europe/Berlin");
    expect(() => new Intl.DateTimeFormat("en", { timeZone: b.value })).not.toThrow();
  });

  it("fills the options from Intl, with the offset and the time at the end of each", async () => {
    const el = await mount(`<bk-input-time-zone label="Time zone" value="Europe/Berlin" locale="en-GB"></bk-input-time-zone>`);
    const berlin = el.options.find((o) => o.value === "Europe/Berlin")!;
    expect(el.options.length).toBeGreaterThan(100);
    expect(berlin.meta).toMatch(/^UTC\+[12] · \d{2}:\d{2}$/);
  });

  it("the filter finds a zone by name, city, offset and long name", async () => {
    const el = await mount(`<bk-input-time-zone label="Time zone" value="UTC" locale="en-GB"></bk-input-time-zone>`);
    const match = (q: string) => el.filter!(el.options.find((o) => o.value === "Europe/Berlin")!, q);
    expect(match("ber")).toBe(true);
    expect(match("europe/ber")).toBe(true);
    expect(match("central european")).toBe(true);
    expect(match("utc+")).toBe(true);
    expect(match("tokyo")).toBe(false);
    const ny = el.options.find((o) => o.value === "America/New_York")!;
    expect(el.filter!(ny, "new york")).toBe(true);
  });

  it("typing filters the list and Enter picks the zone", async () => {
    const el = await mount(`<bk-input-time-zone label="Time zone" value="UTC" locale="en-GB"></bk-input-time-zone>`);
    const input = el.shadowRoot!.querySelector("input")!;
    input.focus();
    await userEvent.fill(input, "berlin");
    await el.updateComplete;
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    expect(el.value).toBe("Europe/Berlin");
  });

  it("the fields of a page share the options, and a field adds a zone that the browser does not list", async () => {
    const a = await mount(`<bk-input-time-zone label="A" value="Europe/Berlin" locale="en-GB"></bk-input-time-zone>`);
    const b = await mount(`<bk-input-time-zone label="B" value="Europe/Paris" locale="en-GB"></bk-input-time-zone>`);
    const own = await mount(`<bk-input-time-zone label="C" value="Etc/GMT+5" locale="en-GB"></bk-input-time-zone>`);
    const zone = (el: BkInputTimeZone, value: string) => el.options.find((o) => o.value === value);
    expect(zone(b, "Asia/Tokyo")).toBe(zone(a, "Asia/Tokyo"));
    expect(zone(own, "Etc/GMT+5")?.meta).toMatch(/^UTC-5 · /);
    expect(zone(a, "Etc/GMT+5")).toBeUndefined();
  });
});
