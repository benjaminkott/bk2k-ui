import { afterEach, describe, expect, it } from "vitest";
import "./bk-cluster.js";
import "./bk-text.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "240px";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  return host;
}
const cut = (el: Element) => el.scrollWidth > el.clientWidth;
const width = (el: Element) => el.getBoundingClientRect().width;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-cluster nowrap", () => {
  it("the text that may be cut gives way; the rest keeps its width", async () => {
    const host = await mount(`<bk-cluster nowrap>
      <bk-text class="name" variant="inherit" strong>bk2k-ui</bk-text>
      <bk-text class="path" overflow="ellipsis">/home/me/projects/some/very/long/path/to/the/bk2k-ui</bk-text>
      <bk-text class="count">12 sessions</bk-text></bk-cluster>`);
    const [name, path, count] = ["name", "path", "count"].map((c) => host.querySelector(`.${c}`)!);
    const free = document.createElement("span");
    free.style.cssText = "position: absolute; white-space: nowrap; font-weight: 600";
    free.textContent = "bk2k-ui";
    host.append(free);
    expect(cut(path)).toBe(true);
    expect(getComputedStyle(name).flexShrink).toBe("0");
    expect(getComputedStyle(count).flexShrink).toBe("0");
    expect(width(name)).toBeGreaterThanOrEqual(Math.floor(width(free)));
    expect(name.getBoundingClientRect().height).toBeLessThan(2 * parseFloat(getComputedStyle(name).lineHeight || "24") || 40);
    expect(count.getBoundingClientRect().right).toBeLessThanOrEqual(host.getBoundingClientRect().right + 0.5);
  });

  it("a text that is cut last (data-bar-uncut) stays whole while another one can give way", async () => {
    const host = await mount(`<bk-cluster nowrap>
      <bk-text class="name" variant="inherit" strong overflow="ellipsis" data-bar-uncut>Unify the session rows</bk-text>
      <bk-text class="path" variant="small" overflow="ellipsis">in /home/me/projects/backoffice on the branch main</bk-text></bk-cluster>`);
    const name = host.querySelector(".name")!;
    // Its width on its own: a loss of a fraction of a pixel already shows an ellipsis.
    const free = name.cloneNode(true) as HTMLElement;
    free.style.cssText = "position: absolute; inline-size: max-content";
    host.append(free);
    await settle();
    expect(cut(host.querySelector(".path")!)).toBe(true);
    expect(width(free) - width(name)).toBeLessThan(0.01);
  });

  it("the text that is cut last gives way too when the row has no room for it", async () => {
    const host = await mount(`<div style="width: 90px"><bk-cluster nowrap>
      <bk-text class="name" variant="inherit" strong overflow="ellipsis" data-bar-uncut>Unify the session rows</bk-text>
      <bk-text class="path" variant="small" overflow="ellipsis">in /home/me/projects/backoffice</bk-text></bk-cluster></div>`);
    const cluster = host.querySelector("bk-cluster")!;
    expect(cut(host.querySelector(".name")!)).toBe(true);
    expect(cluster.scrollWidth).toBeLessThanOrEqual(cluster.clientWidth);
    expect(host.querySelector(".name")!.getBoundingClientRect().right).toBeLessThanOrEqual(cluster.getBoundingClientRect().right + 0.5);
  });

  it("without a text that may be cut, the children shrink as before", async () => {
    const host = await mount(`<bk-cluster nowrap><span class="a">one two three four five six seven</span><span class="b">eight nine ten eleven twelve</span></bk-cluster>`);
    expect(getComputedStyle(host.querySelector(".a")!).flexShrink).toBe("1");
    expect(host.querySelector("bk-cluster")!.scrollWidth).toBeLessThanOrEqual(240);
  });
});
