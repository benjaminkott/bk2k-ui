import { afterEach, describe, expect, it } from "vitest";
import "./bk-pagination.js";
import type { BkPagination, PaginationChangeDetail, PaginationSelectDetail } from "./bk-pagination.js";

async function mount(markup: string): Promise<BkPagination> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const p = host.querySelector("bk-pagination")!;
  await p.updateComplete;
  return p;
}
const items = (p: BkPagination) => [...p.shadowRoot!.querySelectorAll<HTMLElement>("ul > li")];
/** The visible row: page numbers, "…" for gaps, < and > for previous/next. */
const row = (p: BkPagination) => items(p).map((li) => {
  const c = li.firstElementChild as HTMLElement;
  if (c.classList.contains("previous")) return "<";
  if (c.classList.contains("next")) return ">";
  return (c.getAttribute("aria-current") ? "[" : "") + c.textContent!.trim() + (c.getAttribute("aria-current") ? "]" : "");
}).join(" ");
const control = (p: BkPagination, sel: string) => p.shadowRoot!.querySelector<HTMLElement>(sel)!;
const page = (p: BkPagination, n: number) => items(p).map((li) => li.firstElementChild as HTMLElement).find((c) => c.textContent!.trim() === String(n))!;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-pagination", () => {
  it("is a named nav landmark with a list; the current page has aria-current", async () => {
    const p = await mount(`<bk-pagination page="2" pages="5"></bk-pagination>`);
    const nav = control(p, "nav");
    expect(nav.getAttribute("aria-label")).toBe("Pagination");
    expect(row(p)).toBe("< 1 [2] 3 4 5 >");
    expect(page(p, 2).getAttribute("aria-label")).toBe("Page 2");
    expect(page(p, 2).localName).toBe("button");
  });

  it("pages come from total and page-size; ellipsis keeps the count of buttons constant", async () => {
    const p = await mount(`<bk-pagination page="1" total="200" page-size="10"></bk-pagination>`);
    expect(p.pageCount).toBe(20);
    expect(row(p)).toBe("< [1] 2 3 4 5 … 20 >");
    p.page = 10;
    await p.updateComplete;
    expect(row(p)).toBe("< 1 … 9 [10] 11 … 20 >");
    p.page = 19;
    await p.updateComplete;
    expect(row(p)).toBe("< 1 … 16 17 18 [19] 20 >");
    p.siblings = 2;
    p.page = 10;
    await p.updateComplete;
    expect(row(p)).toBe("< 1 … 8 9 [10] 11 12 … 20 >");
    // gaps are hidden from assistive tech
    expect(items(p).filter((li) => li.getAttribute("aria-hidden") === "true").length).toBe(2);
  });

  it("choosing fires a cancelable select, then change; previous/next step and stay focusable at the ends", async () => {
    const p = await mount(`<bk-pagination page="1" pages="3"></bk-pagination>`);
    const log: string[] = [];
    p.addEventListener("select", (e) => log.push(`select ${(e as CustomEvent<PaginationSelectDetail>).detail.page}`));
    p.addEventListener("change", (e) => log.push(`change ${p.page} ${(e as CustomEvent<PaginationChangeDetail>).detail.page}`));
    const prev = control(p, ".previous");
    expect(prev.getAttribute("aria-disabled")).toBe("true");
    prev.click();
    expect(log).toEqual([]);
    control(p, ".next").click();
    await p.updateComplete;
    expect(log).toEqual(["select 2", "change 2 2"]);
    page(p, 3).click();
    await p.updateComplete;
    expect(p.page).toBe(3);
    expect(p.getAttribute("page")).toBe("3");
    expect(control(p, ".next").getAttribute("aria-disabled")).toBe("true");
    // the clicked button stays the same element, so focus stays on it
    const three = page(p, 3);
    three.focus();
    page(p, 1).click();
    await p.updateComplete;
    expect(page(p, 3)).toBe(three);
    p.addEventListener("select", (e) => e.preventDefault());
    page(p, 2).click();
    await p.updateComplete;
    expect(p.page).toBe(1);
  });

  it("href renders links; a cancelled select stops the navigation", async () => {
    const p = await mount(`<bk-pagination page="2" pages="4" href="?page={page}"></bk-pagination>`);
    const three = page(p, 3) as HTMLAnchorElement;
    expect(three.localName).toBe("a");
    expect(three.getAttribute("href")).toBe("?page=3");
    expect(page(p, 2).getAttribute("aria-current")).toBe("page");
    expect(control(p, ".previous").getAttribute("href")).toBe("?page=1");
    p.addEventListener("select", (e) => e.preventDefault());
    const click = new MouseEvent("click", { bubbles: true, cancelable: true, composed: true });
    three.dispatchEvent(click);
    expect(click.defaultPrevented).toBe(true);
    p.page = 1;
    await p.updateComplete;
    const prev = control(p, ".previous");
    expect(prev.hasAttribute("href")).toBe(false);
    expect(prev.getAttribute("aria-disabled")).toBe("true");
  });

  it("summary: the item range, formatted in the element's language", async () => {
    const p = await mount(`<bk-pagination page="2" total="312" page-size="20" show-summary></bk-pagination>`);
    expect(control(p, "[part=summary]").textContent).toBe("21–40 of 312");
    p.page = 16;
    await p.updateComplete;
    expect(control(p, "[part=summary]").textContent).toBe("301–312 of 312");
    const de = await mount(`<div lang="de"><bk-pagination page="2" total="12480" page-size="1000" show-summary></bk-pagination></div>`);
    expect(control(de, "[part=summary]").textContent).toBe("1.001–2.000 von 12.480");
    expect(control(de, "nav").getAttribute("aria-label")).toBe("Seitennavigation");
    expect(control(de, ".next").textContent!.trim()).toBe("Weiter");
  });

  it("per-instance labels win over the catalog", async () => {
    const p = await mount(`<bk-pagination pages="3" label="Results pages" previous-label="Back" next-label="More"></bk-pagination>`);
    expect(control(p, "nav").getAttribute("aria-label")).toBe("Results pages");
    expect(control(p, ".previous").textContent!.trim()).toBe("Back");
    expect(control(p, ".next").textContent!.trim()).toBe("More");
  });

  it("size sets the height from the control tokens", async () => {
    const p = await mount(`<bk-pagination pages="3" size="sm" style="--bk-control-sm: 22px"></bk-pagination>`);
    expect(getComputedStyle(page(p, 1)).height).toBe("22px");
  });
  it("narrow: the compact form takes the place of the page buttons, and the full form comes back with room", async () => {
    const p = await mount(`<div style="width: 220px"><bk-pagination page="5" pages="12"></bk-pagination></div>`);
    const settle = async () => { for (let i = 0; i < 4; i++) { await new Promise((r) => requestAnimationFrame(r)); await p.updateComplete; } };
    const shown = () => [...p.shadowRoot!.querySelectorAll<HTMLElement>("nav > .row li")].map((li) => li.firstElementChild as HTMLElement);
    await settle();
    expect(shown().map((c) => c.textContent!.trim())).toEqual(["", "Page 5 of 12", ""]);
    expect(shown().map((c) => c.getAttribute("aria-label"))).toEqual(["Previous", null, "Next"]);
    expect(p.scrollWidth).toBeLessThanOrEqual(p.clientWidth);
    expect(p.matches(":state(compact)")).toBe(true);
    let changes = 0;
    p.addEventListener("change", () => changes++);
    shown()[2].click();
    await settle();
    expect([p.page, changes, shown()[1].textContent!.trim()]).toEqual([6, 1, "Page 6 of 12"]);
    // The full form out of view takes no focus and no name.
    expect(p.shadowRoot!.querySelector(".probe")!.hasAttribute("inert")).toBe(true);
    p.parentElement!.style.width = "800px";
    await settle();
    expect(shown().length).toBe(9);
    expect(p.shadowRoot!.querySelector(".probe")).toBeNull();
    expect(p.matches(":state(compact)")).toBe(false);
  });

  it("narrow: a pagination that is as wide as its content goes compact and grows back", async () => {
    const p = await mount(`<div style="display: flex; justify-content: flex-end; width: 220px"><bk-pagination page="5" pages="12"></bk-pagination></div>`);
    const settle = async () => { for (let i = 0; i < 4; i++) { await new Promise((r) => requestAnimationFrame(r)); await p.updateComplete; } };
    const shown = () => p.shadowRoot!.querySelectorAll("nav > .row li").length;
    await settle();
    expect(shown()).toBe(3);
    expect(p.getBoundingClientRect().width).toBeLessThanOrEqual(220);
    p.parentElement!.style.width = "800px";
    await settle();
    expect(shown()).toBe(9);
    expect(p.getBoundingClientRect().width).toBeLessThan(800);
  });

  it("narrow: previous and next first lose their text, then the compact form shows", async () => {
    const p = await mount(`<div style="width: 800px"><bk-pagination page="5" pages="12"></bk-pagination></div>`);
    const settle = async () => { for (let i = 0; i < 4; i++) { await new Promise((r) => requestAnimationFrame(r)); await p.updateComplete; } };
    const arrows = () => [...p.shadowRoot!.querySelectorAll<HTMLElement>("nav > .row :is(.previous, .next)")];
    await settle();
    expect(arrows().map((a) => a.textContent!.trim())).toEqual(["Previous", "Next"]);
    // Narrow the row step by step until the arrows lose their text.
    let width = 800;
    while (!p.matches(":state(icons)") && !p.matches(":state(compact)") && width > 100) {
      width -= 10;
      p.parentElement!.style.width = `${width}px`;
      await settle();
    }
    expect(p.matches(":state(icons)")).toBe(true);
    expect(arrows().map((a) => a.textContent!.trim())).toEqual(["", ""]);
    expect(arrows().map((a) => a.getAttribute("aria-label"))).toEqual(["Previous", "Next"]);
    expect(p.shadowRoot!.querySelectorAll("nav > .row li").length).toBe(9);
    expect(p.scrollWidth).toBeLessThanOrEqual(p.clientWidth);
    p.parentElement!.style.width = "800px";
    await settle();
    expect(p.matches(":state(icons)")).toBe(false);
    expect(arrows().map((a) => a.textContent!.trim())).toEqual(["Previous", "Next"]);
  });

  it("the summary stands at the start, the buttons at the end", async () => {
    const p = await mount(`<div style="width: 900px"><bk-pagination page="2" total="100" page-size="10" show-summary></bk-pagination></div>`);
    const box = p.getBoundingClientRect();
    const summary = p.shadowRoot!.querySelector("[part=summary]")!.getBoundingClientRect();
    const list = p.shadowRoot!.querySelector("[part=list]")!.getBoundingClientRect();
    expect(Math.abs(summary.left - box.left)).toBeLessThan(1);
    expect(Math.abs(list.right - box.right)).toBeLessThan(1);
  });

  it("shows only the summary with one page, and nothing without it", async () => {
    document.body.insertAdjacentHTML("beforeend", `<bk-pagination id="one" total="12" page-size="25" show-summary></bk-pagination><bk-pagination id="none" total="12" page-size="25"></bk-pagination>`);
    const one = document.getElementById("one") as HTMLElement & { updateComplete: Promise<unknown> };
    const none = document.getElementById("none") as HTMLElement & { updateComplete: Promise<unknown> };
    await one.updateComplete; await none.updateComplete;
    expect(one.shadowRoot!.querySelector("[part=summary]")).not.toBeNull();
    expect(one.shadowRoot!.querySelector("ul")).toBeNull();
    expect(none.shadowRoot!.querySelector("nav")).toBeNull();
    one.remove(); none.remove();
  });
});

describe("bk-pagination announcements", () => {
  it("announces the new page", async () => {
    const p = await mount(`<bk-pagination page="1" pages="5"></bk-pagination>`);
    control(p, ".next").click();
    await new Promise((r) => setTimeout(r, 80));
    expect(document.querySelector("[data-bk-announcer]")!.textContent).toBe("Page 2 of 5");
  });
});
