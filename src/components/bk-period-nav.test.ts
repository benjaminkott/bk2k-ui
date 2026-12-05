import { afterEach, describe, expect, it } from "vitest";
import "./bk-period-nav.js";
import type { BkPeriodNav } from "./bk-period-nav.js";
import { setLinkResolver } from "../internal/link.js";

async function mount(markup: string): Promise<BkPeriodNav> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const p = host.querySelector("bk-period-nav")!;
  await p.updateComplete;
  for (const b of p.shadowRoot!.querySelectorAll("bk-button")) await (b as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
  return p;
}
const part = (p: BkPeriodNav, name: string) => p.shadowRoot!.querySelector<HTMLElement>(`bk-button[part='${name}']`);
const control = (p: BkPeriodNav, name: string) => part(p, name)?.shadowRoot!.querySelector<HTMLElement>("[part='control']") ?? null;

afterEach(() => { document.body.innerHTML = ""; setLinkResolver(undefined); });

describe("bk-period-nav", () => {
  it("is a named navigation landmark with real links and named buttons", async () => {
    const p = await mount(`<bk-period-nav previous-href="/w/1" next-href="/w/3">Week 2</bk-period-nav>`);
    expect(p.shadowRoot!.querySelector("nav")!.getAttribute("aria-label")).toBe("Period navigation");
    expect(control(p, "previous")!.localName).toBe("a");
    expect(control(p, "previous")!.getAttribute("href")).toBe("/w/1");
    expect(control(p, "previous")!.getAttribute("aria-label")).toBe("Previous period");
    expect(control(p, "next")!.getAttribute("href")).toBe("/w/3");
    expect(control(p, "next")!.getAttribute("aria-label")).toBe("Next period");
  });

  it("passes the hrefs through the link resolver", async () => {
    setLinkResolver((h) => `/de${h}`);
    const p = await mount(`<bk-period-nav previous-href="/w/1" next-href="/w/3" current-href="/w/now">Week 2</bk-period-nav>`);
    expect(control(p, "previous")!.getAttribute("href")).toBe("/de/w/1");
    expect(control(p, "current")!.getAttribute("href")).toBe("/de/w/now");
  });

  it("disables the next button without next-href and keeps it in place", async () => {
    const p = await mount(`<bk-period-nav previous-href="/w/1">Week 2</bk-period-nav>`);
    const next = control(p, "next")!;
    expect(next.localName).toBe("button");
    expect((next as HTMLButtonElement).disabled).toBe(true);
    expect(next.getAttribute("aria-label")).toBe("Next period");
  });

  it("shows the current button only with current-href", async () => {
    const p = await mount(`<bk-period-nav previous-href="/a" next-href="/b">Week 2</bk-period-nav>`);
    expect(part(p, "current")).toBeNull();
    p.currentHref = "/now";
    await p.updateComplete;
    expect(part(p, "current")!.textContent!.trim()).toBe("Current period");
  });

  it("fires a cancelable navigate event on a plain click", async () => {
    const p = await mount(`<bk-period-nav previous-href="/w/1">Week 2</bk-period-nav>`);
    let href = "";
    p.addEventListener("navigate", (e) => { e.preventDefault(); href = (e as CustomEvent).detail.href; });
    control(p, "previous")!.click();
    expect(href).toBe("/w/1");
  });

  it("hides the note region until the slot has content", async () => {
    const p = await mount(`<bk-period-nav>Week 2</bk-period-nav>`);
    expect(p.shadowRoot!.querySelector<HTMLElement>(".note")!.hidden).toBe(true);
    const note = document.createElement("span");
    note.slot = "note";
    note.textContent = "Week still running";
    p.append(note);
    await new Promise((r) => setTimeout(r, 50));
    expect(p.shadowRoot!.querySelector<HTMLElement>(".note")!.hidden).toBe(false);
  });

  it("uses the German names and the label overrides", async () => {
    const p = await mount(`<bk-period-nav lang="de" previous-href="/a" next-href="/b" current-href="/c">Woche 2</bk-period-nav>`);
    expect(p.shadowRoot!.querySelector("nav")!.getAttribute("aria-label")).toBe("Zeitraum-Navigation");
    expect(control(p, "previous")!.getAttribute("aria-label")).toBe("Vorheriger Zeitraum");
    expect(control(p, "next")!.getAttribute("aria-label")).toBe("Nächster Zeitraum");
    expect(part(p, "current")!.textContent!.trim()).toBe("Aktueller Zeitraum");
    p.previousLabel = "Earlier";
    await p.updateComplete;
    await (part(p, "previous") as HTMLElement & { updateComplete: Promise<unknown> }).updateComplete;
    expect(control(p, "previous")!.getAttribute("aria-label")).toBe("Earlier");
  });

  it("mirrors the arrows right to left", async () => {
    const p = await mount(`<bk-period-nav dir="rtl" previous-href="/a" next-href="/b">Week 2</bk-period-nav>`);
    const icon = part(p, "previous")!.querySelector("bk-icon")!;
    expect(getComputedStyle(icon).scale).toBe("-1 1");
  });
});
