import { afterEach, describe, expect, it } from "vitest";
import { page } from "vitest/browser";
import "./bk-page-pager.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  await new Promise((r) => setTimeout(r, 0));
  return host.firstElementChild as HTMLElement;
}

describe("bk-page-pager", () => {
  afterEach(() => {
    document.body.innerHTML = "";
    document.documentElement.lang = "";
  });

  it("is a landmark with two real links, named by direction and title", async () => {
    const el = await mount(`<bk-page-pager previous-href="/install" previous-label="Install the library" next-href="/tokens" next-label="Set the tokens"></bk-page-pager>`);
    await expect.element(page.getByRole("navigation", { name: "More pages" })).toBeInTheDocument();
    await expect.element(page.getByRole("link", { name: "Previous Install the library" })).toBeInTheDocument();
    await expect.element(page.getByRole("link", { name: "Next Set the tokens" })).toBeInTheDocument();
    const [prev, next] = [...el.shadowRoot!.querySelectorAll("a")];
    expect([prev.getAttribute("href"), prev.rel, next.getAttribute("href"), next.rel]).toEqual(["/install", "prev", "/tokens", "next"]);
  });

  it("without titles the direction word is the link; a missing side takes no link and next keeps the end", async () => {
    const el = await mount(`<bk-page-pager next-href="/b"></bk-page-pager>`);
    const links = el.shadowRoot!.querySelectorAll("a");
    expect(links.length).toBe(1);
    expect(links[0].textContent!.trim()).toBe("Next");
    expect(el.shadowRoot!.querySelector<HTMLElement>(".title")!.hidden).toBe(true);
    const nav = el.shadowRoot!.querySelector("nav")!.getBoundingClientRect();
    expect(Math.round(links[0].getBoundingClientRect().right)).toBe(Math.round(nav.right));
  });

  it("takes a slotted title, translated words and its own label", async () => {
    document.documentElement.lang = "de";
    const el = await mount(`<bk-page-pager previous-href="/a" label="Kapitel"><span slot="previous">Kapitel <em>2</em></span></bk-page-pager>`);
    await expect.element(page.getByRole("navigation", { name: "Kapitel" })).toBeInTheDocument();
    await expect.element(page.getByRole("link", { name: "Zurück Kapitel 2" })).toBeInTheDocument();
    expect(el.shadowRoot!.querySelector<HTMLElement>(".title")!.hidden).toBe(false);
  });
});
