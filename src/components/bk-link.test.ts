import { afterEach, describe, expect, it } from "vitest";
import { page, userEvent } from "vitest/browser";
import { setTriggerAria } from "../internal/anchor.js";
import "./bk-link.js";
import type { BkLink } from "./bk-link.js";

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  for (const el of host.querySelectorAll("*")) await (el as unknown as { updateComplete?: Promise<boolean> }).updateComplete;
  return host;
}
const a = (l: Element) => l.shadowRoot!.querySelector("a")!;

describe("bk-link", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it("is a real link named by its text; a new tab gets rel noopener", async () => {
    const host = await mount(`<bk-link href="#usage" target="_blank">See all usage</bk-link><bk-link href="#b" rel="me">B</bk-link>`);
    await expect.element(page.getByRole("link", { name: "See all usage (opens in a new tab)" })).toBeInTheDocument();
    const [one, two] = [...host.querySelectorAll("bk-link")];
    expect(a(one).getAttribute("href")).toBe("#usage");
    expect(a(one).rel).toBe("noopener noreferrer");
    expect(a(two).rel).toBe("me");
  });

  it("a link to a new tab shows the external icon after the text and says that it opens a new tab", async () => {
    const host = await mount(`<p><bk-link href="https://example.com" target="_blank">Source</bk-link> <bk-link href="#b">Same tab</bk-link></p>`);
    const [blank, same] = [...host.querySelectorAll("bk-link")];
    await expect.element(page.getByRole("link", { name: "Source (opens in a new tab)", exact: true })).toBeInTheDocument();
    const icon = blank.shadowRoot!.querySelector<HTMLElement>(".new-tab")!;
    expect(icon.getAttribute("name")).toBe("external");
    // After the text, on its line, at the size of an extra-small icon.
    const text = document.createRange();
    text.selectNodeContents(blank);
    const t = text.getBoundingClientRect(), i = icon.getBoundingClientRect();
    expect(i.left).toBeGreaterThan(t.right);
    expect(i.width).toBeGreaterThan(0);
    expect(i.bottom).toBeLessThanOrEqual(a(blank).getBoundingClientRect().bottom + 1);
    expect(same.shadowRoot!.querySelector(".new-tab")).toBeNull();
    expect(same.shadowRoot!.querySelector(".sr-only")).toBeNull();
  });

  it("standalone is in the accent colour with a faint underline; inline takes the text's colour, fully underlined", async () => {
    const host = await mount(`<p style="color: rgb(10, 20, 30)"><bk-link href="#">A</bk-link> <bk-link href="#" variant="inline">B</bk-link></p>`);
    const [s, i] = [...host.querySelectorAll("bk-link")].map((l) => getComputedStyle(a(l)));
    expect(s.color).not.toBe("rgb(10, 20, 30)");
    expect(s.textDecorationLine).toBe("underline");
    expect(s.textDecorationColor).not.toBe(s.color);
    expect(i.color).toBe("rgb(10, 20, 30)");
    expect(i.textDecorationLine).toBe("underline");
    expect(i.textDecorationColor).toBe(i.color);
  });

  it("quiet is in the muted text colour and shows no underline at rest", async () => {
    const host = await mount(`<p style="color: rgb(10, 20, 30)"><bk-link href="#">A</bk-link> <bk-link href="#" variant="quiet" style="--bk-link-quiet-fg: rgb(90, 90, 90)">B</bk-link>
      <bk-link href="#" variant="quiet">C</bk-link></p>`);
    const [s, q, d] = [...host.querySelectorAll("bk-link")].map((l) => getComputedStyle(a(l)));
    expect(q.color).toBe("rgb(90, 90, 90)");
    expect(q.textDecorationColor).toBe("rgba(0, 0, 0, 0)");
    expect(d.color).not.toBe(s.color);
    expect(d.color).not.toBe("rgb(10, 20, 30)");
  });

  it("an inline link wraps as its text, and the icon of a new tab stays with the last word", async () => {
    const host = await mount(`<p style="margin: 0"><bk-link variant="inline" href="#" target="_blank"></bk-link></p><bk-link href="#">Two words</bk-link>`);
    const box = host.querySelector("p")!, [link, other] = host.querySelectorAll<BkLink>("bk-link");
    expect(getComputedStyle(other).whiteSpace).toBe("nowrap");
    for (const [text, wrap] of [["a link of several short words in a text", "normal"], ["https://example.com/" + "path-without-a-space".repeat(6), "anywhere"]]) {
      link.textContent = text;
      box.style.overflowWrap = wrap;
      for (let width = 120; width < 200; width++) {
        box.style.width = `${width}px`;
        const icon = link.shadowRoot!.querySelector(".new-tab")!.getBoundingClientRect(), range = document.createRange();
        range.selectNodeContents(link.firstChild!);
        const rects = [...range.getClientRects()], last = rects.at(-1)!;
        expect(rects.length, `${text} ${width}`).toBeGreaterThan(1);
        expect(icon.top < last.bottom && icon.bottom > last.top, `the icon at ${width} px`).toBe(true);
        expect(box.scrollWidth, `${width} px`).toBeLessThanOrEqual(width);
      }
    }
  });

  it("a hidden icon of a new tab leaves no room", async () => {
    const host = await mount(`<style>.plain::part(new-tab) { display: none }</style>${["standalone", "inline", "quiet", "title"].map((v) =>
      `<p><bk-link class="plain" variant="${v}" href="#" target="_blank">Word</bk-link> <bk-link variant="${v}" href="#">Word</bk-link></p>`).join("")}`);
    for (const p of host.querySelectorAll("p")) {
      const [hidden, without] = [...p.querySelectorAll("bk-link")].map((l) => a(l).getBoundingClientRect().width);
      expect(hidden).toBeCloseTo(without, 1);
    }
  });

  it("takes keyboard focus on the inner link and shows the ring", async () => {
    await mount(`<button>before</button><bk-link href="#">Go</bk-link>`);
    (document.querySelector("button") as HTMLButtonElement).focus();
    await userEvent.tab();
    const link = document.querySelector<BkLink>("bk-link")!;
    expect(link.shadowRoot!.activeElement).toBe(a(link));
    expect(getComputedStyle(a(link)).outlineStyle).not.toBe("none");
  });

  it("trigger ARIA goes on the inner link", async () => {
    const host = await mount(`<bk-link href="#">Menu</bk-link>`);
    const link = host.querySelector<BkLink>("bk-link")!;
    setTriggerAria(link, { haspopup: "dialog", expanded: true, description: "Opens the menu" });
    await link.updateComplete;
    expect(a(link).getAttribute("aria-haspopup")).toBe("dialog");
    expect(a(link).getAttribute("aria-expanded")).toBe("true");
    expect(a(link).getAttribute("aria-description")).toBe("Opens the menu");
  });
});
