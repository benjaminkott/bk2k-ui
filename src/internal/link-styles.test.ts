import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "../components/bk-breadcrumbs.js";
import "../components/bk-facts.js";
import "../components/bk-facts-item.js";
import "../components/bk-link.js";
import "../components/bk-page-footer-column.js";
import "../components/bk-shell-sites.js";
import "../components/bk-table.js";
import { base } from "../base.js";
import { settled } from "../testing.js";

/** The look of a link. The offset of the underline follows the size of the text, so it is a factor here. */
const look = (el: Element) => {
  const s = getComputedStyle(el);
  const offset = Math.round((parseFloat(s.textUnderlineOffset) / parseFloat(s.fontSize)) * 100) / 100;
  return [s.color, s.textDecorationLine, s.textDecorationColor, offset, s.borderRadius];
};
const inner = (el: Element) => el.shadowRoot!.querySelector("a")!;

async function mount(markup: string) {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settled(host);
  return host;
}
/** Adds a style of an app to the page until the test ends. */
const appStyle = (css: string) => {
  const style = document.createElement("style");
  style.dataset.test = "";
  style.textContent = css;
  document.head.append(style);
};

afterEach(() => {
  document.body.innerHTML = "";
  document.head.querySelectorAll("style[data-test]").forEach((s) => s.remove());
  document.documentElement.removeAttribute("data-theme");
});

describe("a plain link", () => {
  const PLACES = {
    page: '<p><a id="x" href="#x">anna</a></p>',
    "bk-table": '<bk-table><table><tbody><tr><td><a id="x" href="#x">anna</a></td></tr></tbody></table></bk-table>',
    "bk-facts": '<bk-facts><bk-facts-item label="Owner"><a id="x" href="#x">anna</a></bk-facts-item></bk-facts>',
  };
  // Before the tests that move the pointer: it stays over the page.
  it("the links with a look of their own do not change", async () => {
    const host = await mount(`<bk-table><table><tbody><tr><td><a data-row-link href="#r">row</a></td></tr></tbody></table></bk-table>
      <bk-breadcrumbs><a href="#a">Home</a><span>Here</span></bk-breadcrumbs>
      <bk-shell-sites><a href="#b">Docs</a></bk-shell-sites>
      <bk-page-footer-column heading="More"><a href="#c">Terms</a></bk-page-footer-column>`);
    const style = (selector: string) => getComputedStyle(host.querySelector(selector)!);
    expect(style("[data-row-link]").color).toBe(style("td").color);
    expect(style("[data-row-link]").textDecorationLine).toBe("none");
    const accent = getComputedStyle(inner((await mount('<bk-link href="#y">anna</bk-link>')).querySelector("bk-link")!)).color;
    for (const tag of ["bk-breadcrumbs", "bk-shell-sites", "bk-page-footer-column"]) expect(style(`${tag} > a`).color, tag).not.toBe(accent);
    expect(style("bk-breadcrumbs > a").textDecorationLine).toBe("none");
  });

  it("has the same look in a shadow root with `base`", async () => {
    const host = await mount('<div id="own"></div><bk-link href="#y">anna</bk-link>');
    const root = host.querySelector("#own")!.attachShadow({ mode: "open" });
    root.adoptedStyleSheets = [base.styleSheet!];
    root.innerHTML = '<a href="#x">anna</a>';
    expect(look(root.querySelector("a")!)).toEqual(look(inner(host.querySelector("bk-link")!)));
  });

  for (const theme of ["light", "dark"]) {
    for (const [place, markup] of Object.entries(PLACES)) {
      it(`looks like bk-link in ${place}, ${theme}`, async () => {
        document.documentElement.setAttribute("data-theme", theme);
        const host = await mount(`${markup}<bk-link href="#y">anna</bk-link>`);
        const link = host.querySelector("#x")!;
        expect(look(link)).toEqual(look(inner(host.querySelector("bk-link")!)));
        (link as HTMLElement).focus();
        await userEvent.keyboard("{Shift}");
        expect(getComputedStyle(link).outlineStyle).toBe("solid");
      });
    }
  }

  it("reads the tokens of bk-link, and has its hover", async () => {
    const host = await mount('<div style="--bk-link-fg: rgb(1, 2, 3); --bk-link-hover-fg: rgb(4, 5, 6); --bk-link-underline: rgb(7, 8, 9)"><a href="#x">anna</a></div>');
    const link = host.querySelector("a")!;
    expect(getComputedStyle(link).color).toBe("rgb(1, 2, 3)");
    expect(getComputedStyle(link).textDecorationColor).toBe("rgb(7, 8, 9)");
    await userEvent.hover(link);
    expect(getComputedStyle(link).color).toBe("rgb(4, 5, 6)");
    expect(getComputedStyle(link).textDecorationColor).toBe("rgb(4, 5, 6)");
  });

  it("a style of the app wins, also in a layer and under the pointer", async () => {
    appStyle("a { color: rgb(10, 20, 30); } @layer app { a { text-decoration: none; } }");
    const host = await mount(PLACES["bk-table"]);
    const link = host.querySelector("a")!;
    await userEvent.hover(link);
    expect(getComputedStyle(link).color).toBe("rgb(10, 20, 30)");
    expect(getComputedStyle(link).textDecorationLine).toBe("none");
  });

  it("an anchor without href is no link", async () => {
    const host = await mount('<p><a id="x">anna</a></p>');
    expect(getComputedStyle(host.querySelector("a")!).textDecorationLine).toBe("none");
  });
});
