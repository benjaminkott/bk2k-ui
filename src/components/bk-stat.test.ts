import { afterEach, describe, expect, it } from "vitest";
import "./bk-stat.js";
import "./bk-page-section.js";
import type { BkStat } from "./bk-stat.js";
import { mount } from "../charts/test-utils.js";

afterEach(() => (document.body.innerHTML = ""));
const q = (el: BkStat, sel: string) => el.shadowRoot!.querySelector(sel);

describe("bk-stat", () => {
  it("formats the value in full, compact from 10,000 only with notation=compact", async () => {
    let el = await mount<BkStat>(`<bk-stat label="Users" value="1284"></bk-stat>`, "bk-stat");
    expect(q(el, ".value")!.textContent).toBe("1,284");
    el = await mount<BkStat>(`<bk-stat label="Models" value="242118"></bk-stat>`, "bk-stat");
    expect(q(el, ".value")!.textContent).toBe("242,118");
    el = await mount<BkStat>(`<bk-stat label="Users" value="1284" notation="compact"></bk-stat>`, "bk-stat");
    expect(q(el, ".value")!.textContent).toBe("1,284");
    el = await mount<BkStat>(`<bk-stat label="Users" value="12940" unit="pcs" notation="compact"></bk-stat>`, "bk-stat");
    expect(q(el, ".value")!.textContent).toBe("12.9K");
    expect(q(el, ".unit")!.textContent).toBe("pcs");
    el = await mount<BkStat>(`<bk-stat label="Plan" value="Pro"></bk-stat>`, "bk-stat");
    expect(q(el, ".value")!.textContent).toBe("Pro");
  });

  it("colours the delta by direction and whether up is good, with icon and a word", async () => {
    const up = await mount<BkStat>(`<bk-stat label="Users" value="10" delta="0.084" delta-format='{"style":"percent"}' delta-label="vs September"></bk-stat>`, "bk-stat");
    const change = q(up, ".change")!;
    expect(change.classList.contains("good")).toBe(true);
    expect(change.textContent!.replace(/\s+/g, " ").trim()).toBe("Up +8.4%");
    expect(q(up, "bk-icon")!.getAttribute("name")).toBe("trending-up");
    expect(q(up, ".period")!.textContent).toBe("vs September");
    const cost = await mount<BkStat>(`<bk-stat label="Cost" value="10" delta="5" inverted></bk-stat>`, "bk-stat");
    expect(q(cost, ".change")!.classList.contains("bad")).toBe(true);
    const flat = await mount<BkStat>(`<bk-stat label="Open" value="3" delta="0"></bk-stat>`, "bk-stat");
    expect(q(flat, ".change")!.classList.contains("flat")).toBe(true);
    expect(q(flat, "bk-icon")).toBeNull();
  });

  it("puts the change on a tone pill with variant=chip", async () => {
    const el = await mount<BkStat>(`<bk-stat label="Downloads" value="408775" delta="1240" variant="chip"></bk-stat>`, "bk-stat");
    const change = q(el, ".change")!;
    expect(getComputedStyle(change).backgroundColor).not.toBe("rgba(0, 0, 0, 0)");
    const plain = await mount<BkStat>(`<bk-stat label="Downloads" value="408775" delta="1240"></bk-stat>`, "bk-stat");
    expect(getComputedStyle(q(plain, ".change")!).backgroundColor).toBe("rgba(0, 0, 0, 0)");
  });

  it("follows the locale", async () => {
    const el = await mount<BkStat>(`<div lang="de"><bk-stat label="Nutzer" value="12940" delta="-0.02" delta-format='{"style":"percent"}'></bk-stat></div>`, "bk-stat");
    expect(q(el, ".value")!.textContent).toBe("12.940");
    expect(q(el, ".change")!.textContent!.replace(/\s+/g, " ").trim()).toMatch(/^Gesunken -2\s%$/);
  });
  it("puts the value first with order=value-first, in reading order too", async () => {
    const el = await mount<BkStat>(`<bk-stat label="Spools" value="48" order="value-first"></bk-stat>`, "bk-stat");
    const stat = q(el, ".stat")!;
    expect(stat.firstElementChild!.classList.contains("figure")).toBe(true);
    expect(stat.children[1].getAttribute("part")).toBe("label");
    const lf = await mount<BkStat>(`<bk-stat label="Spools" value="48"></bk-stat>`, "bk-stat");
    expect(q(lf, ".stat")!.firstElementChild!.getAttribute("part")).toBe("label");
  });

  it("puts the change first with order=delta-first; tone colours the value", async () => {
    const el = await mount<BkStat>(`<bk-stat label="Downloads" value="9" delta="2" order="delta-first" tone="danger" style="--bk-danger-text: rgb(1, 2, 3)"></bk-stat>`, "bk-stat");
    const rows = [...q(el, ".stat")!.children].map((c) => c.getAttribute("part") ?? c.className);
    expect(rows.slice(0, 3)).toEqual(["delta", "figure", "label"]);
    expect(getComputedStyle(q(el, ".value")!).color).toBe("rgb(1, 2, 3)");
  });

  it("shows the start slot only when filled, before the figures", async () => {
    const plain = await mount<BkStat>(`<bk-stat label="Spools" value="48"></bk-stat>`, "bk-stat");
    expect((q(plain, "[part=start]") as HTMLElement).hidden).toBe(true);
    const el = await mount<BkStat>(`<bk-stat label="Spools" value="48"><span slot="start" style="display:block;width:40px;height:40px"></span></bk-stat>`, "bk-stat");
    const start = q(el, "[part=start]") as HTMLElement;
    expect(start.hidden).toBe(false);
    expect(start.getBoundingClientRect().right).toBeLessThanOrEqual(q(el, ".value")!.getBoundingClientRect().left);
  });

  it("in a row the charts stand on one line; a unit does not make the stat taller", async () => {
    const row = document.createElement("div");
    row.style.cssText = "display: flex; width: 320px";
    row.innerHTML = `<bk-stat style="flex: 1 1 0" label="Sign-ups" value="2650" delta="0.12" delta-label="against the period before this one"><i slot="chart" style="display:block;height:20px"></i></bk-stat>
      <bk-stat style="flex: 1 1 0" label="Rate" value="3.4" unit="%" delta="0.3"><i slot="chart" style="display:block;height:20px"></i></bk-stat>
      <bk-stat style="flex: 1 1 0" label="Rate" value="3.4" delta="0.3"><i slot="chart" style="display:block;height:20px"></i></bk-stat>`;
    document.body.append(row);
    const [tall, unit, plain] = [...row.querySelectorAll<BkStat>("bk-stat")];
    for (const el of [tall, unit, plain]) await el.updateComplete;
    const bottom = (el: BkStat) => Math.round(q(el, "[part=chart]")!.getBoundingClientRect().bottom);
    const delta = (el: BkStat) => Math.round(q(el, ".delta")!.getBoundingClientRect().top);
    expect(delta(tall)).toBe(delta(plain));
    expect(bottom(unit)).toBe(bottom(tall));
    expect(delta(unit)).toBe(delta(plain));
  });

  it("size=xl shows a value of twice the display size and the label in the lead register", async () => {
    const lg = await mount<BkStat>(`<bk-stat size="lg" label="Fewer tickets" value="39"></bk-stat>`, "bk-stat");
    const lgSize = parseFloat(getComputedStyle(q(lg, ".value")!).fontSize);
    const el = await mount<BkStat>(`<bk-stat size="xl" order="value-first" label="fewer support tickets in the first month." value="0.39" value-format='{"style":"percent"}'></bk-stat>`, "bk-stat");
    expect(el.getAttribute("size")).toBe("xl");
    const value = q(el, ".value")!;
    const probe = document.createElement("div");
    probe.style.cssText = "font-size: calc(2 * var(--bk-type-display))";
    const lead = document.createElement("div");
    lead.style.cssText = "font-size: var(--bk-type-lead)";
    document.body.append(probe, lead);
    expect(getComputedStyle(value).fontSize).toBe(getComputedStyle(probe).fontSize);
    expect(parseFloat(getComputedStyle(value).fontSize)).toBeGreaterThan(lgSize);
    expect(getComputedStyle(q(el, ".label")!).fontSize).toBe(getComputedStyle(lead).fontSize);
    expect(q(el, ".label")!.getBoundingClientRect().top).toBeGreaterThanOrEqual(value.getBoundingClientRect().bottom);
  });

  it("centres the value, the label and the change in a centred bk-page-section", async () => {
    document.body.innerHTML = `<div style="width: 1000px"><bk-page-section align="center"><bk-stat size="lg" label="Requests per day, across all regions" value="1200000"
      unit="req" delta="0.1" delta-format='{"style":"percent"}' delta-label="since last year"></bk-stat></bk-page-section></div>`;
    const el = document.querySelector("bk-stat") as BkStat;
    await customElements.whenDefined("bk-page-section");
    await (document.querySelector("bk-page-section") as unknown as { updateComplete: Promise<boolean> }).updateComplete;
    await el.updateComplete;
    const centre = (sel: string) => { const r = q(el, sel)!.getBoundingClientRect(); return r.left + r.width / 2; };
    const host = el.getBoundingClientRect();
    const mid = host.left + host.width / 2;
    expect(Math.abs(centre(".figure") - mid)).toBeLessThanOrEqual(1);
    expect(Math.abs(centre(".label") - mid)).toBeLessThanOrEqual(1);
    expect(Math.abs(centre(".delta") - mid)).toBeLessThanOrEqual(1);
    expect(q(el, ".figure")!.getBoundingClientRect().width).toBeLessThan(host.width / 2);
  });

  it("keeps the rows at the start outside a centred section", async () => {
    const el = await mount<BkStat>(`<bk-stat label="Users" value="10"></bk-stat>`, "bk-stat");
    expect(Math.abs(q(el, ".figure")!.getBoundingClientRect().left - el.getBoundingClientRect().left)).toBeLessThanOrEqual(1);
  });

  it("shows value-text and delta-text as they are, and the numbers still set the direction", async () => {
    const el = await mount<BkStat>(`<bk-stat label="Models" value="345867" value-text="345.867" delta="-12" delta-text="12,0 Prozent" inverted></bk-stat>`, "bk-stat");
    expect(q(el, ".value")!.textContent).toBe("345.867");
    const change = q(el, ".change")!;
    expect(change.textContent!.replace(/\s+/g, " ").trim()).toBe("Down 12,0 Prozent");
    expect(change.classList.contains("good")).toBe(true);
    expect(q(el, "bk-icon")!.getAttribute("name")).toBe("trending-down");
  });

  it("still formats a plain numeric string in value", async () => {
    const el = await mount<BkStat>(`<bk-stat label="Models" value="345867"></bk-stat>`, "bk-stat");
    expect(q(el, ".value")!.textContent).toBe("345,867");
  });
});

describe("bk-stat label tokens", () => {
  it("transforms and spaces the label only with the tokens", async () => {
    const plain = await mount<BkStat>(`<bk-stat label="Users" value="1"></bk-stat>`, "bk-stat");
    expect(getComputedStyle(q(plain, ".label")!).textTransform).toBe("none");
    const set = await mount<BkStat>(`<bk-stat label="Users" value="1" style="--bk-stat-label-transform: uppercase; --bk-stat-label-tracking: 0.1em"></bk-stat>`, "bk-stat");
    expect(getComputedStyle(q(set, ".label")!).textTransform).toBe("uppercase");
    expect(parseFloat(getComputedStyle(q(set, ".label")!).letterSpacing)).toBeGreaterThan(0);
  });
});
