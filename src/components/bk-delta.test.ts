import { afterEach, describe, expect, it } from "vitest";
import "./bk-delta.js";
import type { BkDelta } from "./bk-delta.js";
import "../i18n/de.js";
import { mount } from "../charts/test-utils.js";

afterEach(() => (document.body.innerHTML = ""));
const q = (el: BkDelta, sel: string) => el.shadowRoot!.querySelector(sel);
const text = (el: Element | null) => el!.textContent!.replace(/\s+/g, " ").trim();
const shown = (el: BkDelta) => text(q(el, "[aria-hidden='true']"));
const spoken = (el: BkDelta) => text(q(el, ".sr-only"));
const delta = (markup: string) => mount<BkDelta>(markup, "bk-delta");

describe("bk-delta", () => {
  it("shows a change with a mark and says the direction to screen readers", async () => {
    const up = await delta(`<bk-delta value="12"></bk-delta>`);
    expect(shown(up)).toBe("12");
    expect(q(up, ".mark.up")).not.toBeNull();
    expect(spoken(up)).toBe("Up 12");
    const down = await delta(`<bk-delta value="-3"></bk-delta>`);
    expect(shown(down)).toBe("3");
    expect(q(down, ".mark.down")).not.toBeNull();
    expect(spoken(down)).toBe("Down 3");
  });

  it("draws the mark on whole pixels, raised to the middle of the figures", async () => {
    const el = await delta(`<bk-delta value="12"></bk-delta>`);
    el.parentElement!.style.fontSize = "15px";
    await el.updateComplete;
    const mark = q(el, ".mark") as HTMLElement;
    const r = mark.getBoundingClientRect();
    expect(Number.isInteger(r.width) && Number.isInteger(r.height)).toBe(true);
    expect(parseFloat(getComputedStyle(mark).verticalAlign)).toBeGreaterThan(0);
    expect(Number.isInteger(parseFloat(getComputedStyle(mark).verticalAlign))).toBe(true);
  });

  it("colours the change by whether it is good, and inverted makes down good", async () => {
    expect(q(await delta(`<bk-delta value="12"></bk-delta>`), ".change")!.classList.contains("good")).toBe(true);
    expect(q(await delta(`<bk-delta value="-3"></bk-delta>`), ".change")!.classList.contains("bad")).toBe(true);
    expect(q(await delta(`<bk-delta value="-3" inverted></bk-delta>`), ".change")!.classList.contains("good")).toBe(true);
    expect(q(await delta(`<bk-delta value="5" inverted></bk-delta>`), ".change")!.classList.contains("bad")).toBe(true);
    const good = getComputedStyle(q(await delta(`<bk-delta value="12"></bk-delta>`), ".change")!).color;
    const bad = getComputedStyle(q(await delta(`<bk-delta value="-12"></bk-delta>`), ".change")!).color;
    expect(good).not.toBe(bad);
  });

  it("shortens with notation=compact and keeps the exact value for screen readers and the tooltip", async () => {
    const el = await delta(`<bk-delta value="12345" notation="compact"></bk-delta>`);
    expect(shown(el)).toBe("12.3K");
    expect(spoken(el)).toBe("Up 12,345");
    expect(q(el, "[aria-hidden='true']")!.getAttribute("title")).toBe("+12,345");
    const small = await delta(`<bk-delta value="1234" notation="compact"></bk-delta>`);
    expect(shown(small)).toBe("1,234");
    expect(q(small, "[aria-hidden='true']")!.hasAttribute("title")).toBe(false);
  });

  it("formats with the Intl options in format", async () => {
    const el = await delta(`<bk-delta value="0.084" format='{"style":"percent","maximumFractionDigits":1}'></bk-delta>`);
    expect(shown(el)).toBe("8.4%");
    expect(spoken(el)).toBe("Up 8.4%");
  });

  it("shows a quiet dash for no change, named no change", async () => {
    const el = await delta(`<bk-delta value="0"></bk-delta>`);
    expect(shown(el)).toBe("–");
    expect(q(el, ".change")!.classList.contains("flat")).toBe(true);
    expect(q(el, ".mark")).toBeNull();
    expect(spoken(el)).toBe("No change");
  });

  it("shows New without a previous value", async () => {
    const el = await delta(`<bk-delta new></bk-delta>`);
    expect(text(el.shadowRoot!.querySelector(".new"))).toBe("New");
  });

  it("shows a count with a plus sign and a label, without a tone", async () => {
    const el = await delta(`<bk-delta variant="count" value="12" label="since midnight"></bk-delta>`);
    expect(shown(el)).toBe("+12");
    expect(q(el, ".mark")).toBeNull();
    expect(q(el, ".change")!.classList.contains("count")).toBe(true);
    expect(text(q(el, ".label"))).toBe("since midnight");
  });

  it("shows the move between ranks: a lower rank is a move up", async () => {
    const up = await delta(`<bk-delta variant="rank" value="5" previous="12"></bk-delta>`);
    expect([".from", ".to", ".change"].map((sel) => text(q(up, sel)))).toEqual(["#12", "#5", "7"]);
    expect(q(up, ".change")!.classList.contains("good")).toBe(true);
    expect(q(up, ".mark.up")).not.toBeNull();
    expect(spoken(up)).toBe("Rank 5, up 7 places from rank 12");
    const down = await delta(`<bk-delta variant="rank" value="13" previous="12"></bk-delta>`);
    expect(q(down, ".change")!.classList.contains("bad")).toBe(true);
    expect(spoken(down)).toBe("Rank 13, down one place from rank 12");
    const same = await delta(`<bk-delta variant="rank" value="7" previous="7"></bk-delta>`);
    expect(spoken(same)).toBe("Rank 7, no change");
    const fresh = await delta(`<bk-delta variant="rank" value="9"></bk-delta>`);
    expect([".to", ".new"].map((sel) => text(q(fresh, sel)))).toEqual(["#9", "New"]);
    expect(spoken(fresh)).toBe("Rank 9, new");
  });

  it("gives the new rank the tone of its tier", async () => {
    const tier = async (rank: number) => {
      const el = await delta(`<bk-delta variant="rank" value="${rank}" previous="70" tiers="10 3 50"></bk-delta>`);
      return { cls: q(el, ".to")!.className.replace("to", "").trim(), said: spoken(el) };
    };
    expect(await tier(2)).toEqual({ cls: "tier-1", said: "Rank 2, up 68 places from rank 70, in the top 3" });
    expect((await tier(5)).cls).toBe("tier-2");
    expect((await tier(50)).cls).toBe("tier-3");
    expect(await tier(60)).toEqual({ cls: "tier-rest", said: "Rank 60, up 10 places from rank 70" });
    const plain = await delta(`<bk-delta variant="rank" value="2" previous="4"></bk-delta>`);
    expect(q(plain, ".to")!.className.trim()).toBe("to");
  });

  it("follows the locale", async () => {
    const wrap = (inner: string) => mount<BkDelta>(`<div lang="de">${inner}</div>`, "bk-delta");
    const compact = await wrap(`<bk-delta value="12345" notation="compact"></bk-delta>`);
    expect(shown(compact)).toBe(new Intl.NumberFormat("de", { notation: "compact", maximumFractionDigits: 1 }).format(12345));
    expect(spoken(compact)).toBe("Gestiegen um 12.345");
    expect(text((await wrap(`<bk-delta new></bk-delta>`)).shadowRoot!.querySelector(".new"))).toBe("Neu");
    expect(spoken(await wrap(`<bk-delta value="0"></bk-delta>`))).toBe("Unverändert");
    expect(spoken(await wrap(`<bk-delta variant="rank" value="5" previous="12" tiers="3 10 50"></bk-delta>`)))
      .toBe("Platz 5, 7 Plätze höher als Platz 12, unter den besten 10");
  });

  it("shows value-text as it is, says it to screen readers, and takes direction and tone from value", async () => {
    const down = await delta(`<bk-delta value="-1234" value-text="1.234" inverted></bk-delta>`);
    expect(shown(down)).toBe("1.234");
    expect(spoken(down)).toBe("Down 1.234");
    expect(q(down, ".mark.down")).not.toBeNull();
    expect(q(down, ".change")!.classList.contains("good")).toBe(true);
    const count = await delta(`<bk-delta variant="count" value="1234" value-text="+1.234"></bk-delta>`);
    expect(shown(count)).toBe("+1.234");
    expect(spoken(count)).toBe("+1.234");
    const rank = await delta(`<bk-delta variant="rank" value="5" previous="12" value-text="x"></bk-delta>`);
    expect(shown(rank)).not.toContain("x");
  });
});
