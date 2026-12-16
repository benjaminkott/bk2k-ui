import { afterEach, describe, expect, it } from "vitest";
import "./bk-time.js";
import type { BkTime } from "./bk-time.js";

async function mount(attributes: string, content = ""): Promise<BkTime> {
  const host = document.createElement("div");
  host.innerHTML = `<bk-time ${attributes}>${content}</bk-time>`;
  document.body.append(host);
  const el = host.querySelector("bk-time")!;
  await el.updateComplete;
  return el;
}
const time = (el: BkTime) => el.shadowRoot!.querySelector("time");
const text = async (attributes: string) => time(await mount(attributes))!.textContent;

const WINTER = `datetime="2026-12-16T12:48:08Z"`;
const BERLIN = `lang="en-GB" time-zone="Europe/Berlin"`;

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-time", () => {
  it("shows the date and the time, only the date, or only the time", async () => {
    expect(await text(`${WINTER} ${BERLIN}`)).toBe("16 Dec 2026, 13:48");
    expect(await text(`${WINTER} ${BERLIN} date-style="long"`)).toBe("16 December 2026");
    expect(await text(`${WINTER} ${BERLIN} time-style="short"`)).toBe("13:48");
    expect(await text(`${WINTER} ${BERLIN} time-style="medium"`)).toBe("13:48:08");
    expect(await text(`${WINTER} ${BERLIN} date-style="short" time-style="medium"`)).toBe("16/12/2026, 13:48:08");
  });

  it("names the zone with zoned, in each format and once", async () => {
    expect(await text(`${WINTER} ${BERLIN} zoned`)).toBe("16 Dec 2026, 13:48 CET");
    expect(await text(`${WINTER} ${BERLIN} zoned time-style="medium"`)).toBe("13:48:08 CET");
    expect(await text(`${WINTER} ${BERLIN} zoned date-style="medium"`)).toBe("16 Dec 2026 CET");
    expect(await text(`${WINTER} ${BERLIN} zoned time-style="long"`)).toBe("13:48:08 CET");
    expect(await text(`${WINTER} ${BERLIN} zoned time-style="full"`)).toBe("13:48:08 Central European Standard Time");
  });

  it("follows daylight saving time, also over the change", async () => {
    expect(await text(`datetime="2026-07-16T12:48:08Z" ${BERLIN} zoned`)).toBe("16 Jul 2026, 14:48 CEST");
    expect(await text(`datetime="2026-10-25T00:30:00Z" ${BERLIN} time-style="short" zoned`)).toBe("02:30 CEST");
    expect(await text(`datetime="2026-10-25T01:30:00Z" ${BERLIN} time-style="short" zoned`)).toBe("02:30 CET");
  });

  it("writes the zone and the locale that the page asks for", async () => {
    expect(await text(`${WINTER} lang="en" time-zone="America/New_York" zoned`)).toMatch(/^Dec 16, 2026, 7:48\sAM EST$/);
    expect(await text(`${WINTER} lang="de" time-zone="Europe/Berlin" zoned`)).toBe("16.12.2026, 13:48 MEZ");
    expect(await text(`${WINTER} lang="en-GB" time-zone="Asia/Tokyo"`)).toBe("16 Dec 2026, 21:48");
  });

  it("uses the zone of the browser without time-zone, and names it", async () => {
    const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    const own = await text(`${WINTER} lang="en-GB" zoned`);
    expect(own).toBe(await text(`${WINTER} lang="en-GB" time-zone="${zone}" zoned`));
    expect(own!.length).toBeGreaterThan((await text(`${WINTER} lang="en-GB"`))!.length);
  });

  it("renders <time datetime> with the full date, time and zone as the tooltip", async () => {
    const t = time(await mount(`${WINTER} ${BERLIN} time-style="short"`))!;
    expect(t.getAttribute("datetime")).toBe("2026-12-16T12:48:08.000Z");
    expect(t.title).toMatch(/^Wednesday.* 16 December 2026.* 13:48:08 CET$/);
  });

  it("keeps a calendar day in every zone, without a time and a zone", async () => {
    for (const zone of ["America/Los_Angeles", "UTC", "Pacific/Kiritimati"]) {
      const t = time(await mount(`lang="en-GB" datetime="2026-12-16" time-zone="${zone}" time-style="short" zoned`))!;
      expect(t.textContent).toBe("16 Dec 2026");
      expect(t.getAttribute("datetime")).toBe("2026-12-16");
      expect(t.title).toMatch(/^Wednesday.* 16 December 2026$/);
    }
    expect(await text(`lang="en-GB" datetime="2026-12-16" date-style="long"`)).toBe("16 December 2026");
  });

  it("keeps its own writing direction inside text of the other direction", async () => {
    const arabic = time(await mount(`${WINTER} lang="ar" time-zone="Europe/Berlin" zoned`))!;
    expect(getComputedStyle(arabic).direction).toBe("rtl");
    expect(getComputedStyle(arabic).unicodeBidi).toBe("isolate");
    expect(getComputedStyle(time(await mount(`${WINTER} lang="en-GB"`))!).direction).toBe("ltr");
  });

  it("takes a Date and epoch milliseconds as the property", async () => {
    const el = await mount(BERLIN);
    el.datetime = new Date("2026-12-16T12:48:08Z");
    await el.updateComplete;
    expect(time(el)!.textContent).toBe("16 Dec 2026, 13:48");
    el.datetime = Date.parse("2026-12-16T13:48:08Z");
    await el.updateComplete;
    expect(time(el)!.textContent).toBe("16 Dec 2026, 14:48");
  });

  it("shows the default slot for a missing or invalid date, zone or style", async () => {
    for (const attributes of ["", `datetime=""`, `datetime="not a date"`, `${WINTER} time-zone="Mars/Base"`, `${WINTER} time-style="tiny"`]) {
      const el = await mount(attributes, "12:48 UTC");
      expect(time(el), attributes).toBeNull();
      expect(el.shadowRoot!.querySelector("slot")!.assignedNodes()[0].textContent).toBe("12:48 UTC");
    }
    const el = await mount(`${BERLIN} datetime="not a date"`, "never");
    el.datetime = "2026-12-16T12:48:08Z";
    await el.updateComplete;
    expect(time(el)!.textContent).toBe("16 Dec 2026, 13:48");
  });
});
