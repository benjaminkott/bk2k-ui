import { afterEach, describe, expect, it } from "vitest";
import "./bk-shell-sites.js";

afterEach(() => {
  document.body.innerHTML = "";
});

const render = async (html: string) => {
  document.body.innerHTML = html;
  const el = document.querySelector("bk-shell-sites")!;
  await el.updateComplete;
  return el;
};

describe("bk-shell-sites", () => {
  it("is a named navigation landmark and a scope", async () => {
    const el = await render(`<bk-shell-sites><a href="#a" aria-current="page">A</a></bk-shell-sites>`);
    const nav = el.shadowRoot!.querySelector("nav")!;
    expect(nav.getAttribute("aria-label")).toBe("Sites");
    expect((el as unknown as { internals: ElementInternals }).internals.states.has("bk-scope")).toBe(true);
    expect(el.hasAttribute("data-bk-scope")).toBe(false);
    el.label = "Our sites";
    await el.updateComplete;
    expect(nav.getAttribute("aria-label")).toBe("Our sites");
  });

  it("puts the sites at the start and the end links at the end of one row", async () => {
    const el = await render(`<bk-shell-sites style="width: 600px"><a href="#a">Alpha</a><a href="#b">Beta</a><a slot="end" href="#c">Account</a></bk-shell-sites>`);
    const row = el.shadowRoot!.querySelector(".row")!.getBoundingClientRect();
    const [a, b, end] = [...el.querySelectorAll("a")].map((x) => x.getBoundingClientRect());
    expect(a.top).toBe(b.top);
    expect(end.top).toBe(a.top);
    expect(b.left).toBeGreaterThan(a.right - 1);
    expect(Math.round(row.right - end.right)).toBeGreaterThan(0);
    expect(end.left).toBeGreaterThan(b.right + 100);
  });

  it("stays one line and scrolls when the links do not fit", async () => {
    const links = Array.from({ length: 8 }, (_, i) => `<a href="#${i}">Site number ${i}</a>`).join("");
    const el = await render(`<bk-shell-sites style="width: 320px">${links}<a slot="end" href="#e">Account</a></bk-shell-sites>`);
    const row = el.shadowRoot!.querySelector<HTMLElement>(".row")!;
    const tops = new Set([...el.querySelectorAll("a")].map((x) => Math.round(x.getBoundingClientRect().top)));
    expect(tops.size).toBe(1);
    expect(row.scrollWidth).toBeGreaterThan(row.clientWidth);
  });

  it("links are at least the minimum target high and the current one is bold", async () => {
    const el = await render(`<bk-shell-sites><a href="#a" aria-current="page">A</a><a href="#b">B</a></bk-shell-sites>`);
    const [current, other] = [...el.querySelectorAll("a")];
    expect(current.getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
    expect(Number(getComputedStyle(current).fontWeight)).toBeGreaterThan(Number(getComputedStyle(other).fontWeight));
  });
});
