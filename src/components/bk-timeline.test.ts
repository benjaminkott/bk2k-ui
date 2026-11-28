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

  it("density compact puts the items closer together, with smaller titles", async () => {
    const host = await mount(`<bk-timeline density="compact">${items}</bk-timeline><bk-timeline>${items}</bk-timeline>`);
    const [compact, normal] = host.querySelectorAll("bk-timeline");
    const pitch = (l: Element) => { const [a, b] = l.querySelectorAll("bk-timeline-item"); return b.getBoundingClientRect().top - a.getBoundingClientRect().top; };
    const size = (l: Element) => parseFloat(getComputedStyle(l.querySelector("bk-timeline-item")!.shadowRoot!.querySelector(".title")!).fontSize);
    expect(pitch(compact)).toBeLessThan(pitch(normal));
    expect(size(compact)).toBeLessThan(size(normal));
  });

  it("density compact keeps the time on the line of a long title", async () => {
    const host = await mount(`<bk-timeline density="compact"><bk-timeline-item time="2026-11-14T09:30">
      <span slot="heading">${"A very long title of an event ".repeat(8)}</span></bk-timeline-item></bk-timeline>`);
    const item = host.querySelector("bk-timeline-item")!.shadowRoot!;
    const title = item.querySelector(".title")!.getBoundingClientRect();
    const end = item.querySelector("[part=end]")!.getBoundingClientRect();
    expect(end.top).toBeLessThan(title.bottom);
  });
});
