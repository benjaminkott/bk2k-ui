import { afterEach, describe, expect, it } from "vitest";
import "./bk-timeline.js";
import "./bk-timeline-item.js";
import type { BkTimeline } from "./bk-timeline.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "400px";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host;
}
const items = `<bk-timeline-item heading="One" time="2026-11-14"></bk-timeline-item><bk-timeline-item heading="Two"></bk-timeline-item>`;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-timeline-item time-zone", () => {
  it("writes the time in the zone, with its name", async () => {
    const host = await mount(`<bk-timeline label="T"><bk-timeline-item heading="A" time="2026-11-12T09:30:00Z" time-zone="Asia/Tokyo"></bk-timeline-item></bk-timeline>`);
    const t = host.querySelector("bk-timeline-item")!.shadowRoot!.querySelector("time")!;
    expect(t.textContent).toMatch(/6:30|18:30/);
    expect(t.textContent).toMatch(/GMT\+9|JST/);
  });
});

describe("bk-timeline", () => {
  it("is a named list", async () => {
    const host = await mount(`<bk-timeline label="History">${items}</bk-timeline>`);
    const t = host.querySelector<BkTimeline>("bk-timeline")!;
    expect((t as unknown as { internals: ElementInternals }).internals.role).toBe("list");
  });
});

describe("bk-timeline-item head", () => {
  /** True when the time of the item is on the line of its title. */
  const besideTitle = (item: Element) => {
    const root = item.shadowRoot!;
    const title = root.querySelector(".title")!.getBoundingClientRect();
    const end = root.querySelector(".end")!.getBoundingClientRect();
    return end.top < title.bottom - 1;
  };
  const pair = `<bk-timeline label="T">
    <bk-timeline-item heading="typo3_feedback_record_lookup_with_a_long_name" time="2026-11-12T09:30"></bk-timeline-item>
    <bk-timeline-item heading="Short" time="2026-11-12T09:30"></bk-timeline-item></bk-timeline>`;

  it("all items keep the time at the end of the title line when the row has room for it", async () => {
    const host = await mount(pair);
    host.style.width = "420px";
    const [long, short] = host.querySelectorAll("bk-timeline-item");
    expect(besideTitle(short)).toBe(true);
    expect(besideTitle(long)).toBe(true);
  });

  it("all items put the time under the title in a narrow timeline", async () => {
    const host = await mount(pair);
    host.style.width = "240px";
    const [long, short] = host.querySelectorAll("bk-timeline-item");
    expect(besideTitle(long)).toBe(false);
    expect(besideTitle(short)).toBe(false);
  });
});
