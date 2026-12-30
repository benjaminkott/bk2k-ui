import { afterEach, describe, expect, it, vi } from "vitest";
import "./components/bk-grid.js";
import "./components/bk-shell-app.js";
import { transition } from "./transition.js";

afterEach(() => {
  vi.restoreAllMocks();
  document.body.innerHTML = "";
});

/** The parts of the page that the running transition animates or names. */
const groups = () => new Set(document.getAnimations().map((a) => (a.effect as KeyframeEffect).pseudoElement));
const picture = (id: string, size: number) => {
  const el = document.createElement("div");
  el.id = id;
  el.style.cssText = `width: ${size}px; height: ${size}px; background: teal`;
  return el;
};
const nameOf = (el: HTMLElement) => el.style.getPropertyValue("view-transition-name");
const frame = () => new Promise((r) => requestAnimationFrame(r));

describe("transition()", () => {
  it("runs the update and resolves when the DOM is updated", async () => {
    let ran = false;
    await transition(() => { ran = true; });
    expect(ran).toBe(true);
  });

  it("waits for an async update", async () => {
    const order: string[] = [];
    await transition(async () => { await new Promise((r) => setTimeout(r, 10)); order.push("updated"); });
    order.push("done");
    expect(order).toEqual(["updated", "done"]);
  });

  it("resolves before the end of the animation, and `finished` at its end", async () => {
    const small = picture("a", 40);
    document.body.append(small);
    const change = transition(() => small.replaceWith(picture("b", 200)), { from: small, to: () => document.querySelector<HTMLElement>("#b") });
    await change;
    const large = document.querySelector<HTMLElement>("#b")!;
    expect(nameOf(large)).toBe("bk-shared");
    await vi.waitFor(() => expect([...groups()]).toContain("::view-transition-group(bk-shared)"));
    // Two pictures with different ratios fill one box: the browser lets the image overflow by default.
    const image = getComputedStyle(document.documentElement, "::view-transition-old(bk-shared)");
    expect([image.objectFit, image.overflow]).toEqual(["cover", "clip"]);
    await change.finished;
    expect(nameOf(large)).toBe("");
    expect(groups().size).toBe(0);
  });

  it("cross-fades the content of the shell, and the header stands still above it", async () => {
    document.body.innerHTML = `<bk-shell-app transitions><b slot="header">App</b><p>One</p></bk-shell-app>`;
    const shell = document.querySelector("bk-shell-app")!;
    await shell.updateComplete;
    const styles = document.adoptedStyleSheets.length;
    const change = transition(() => { shell.querySelector("p")!.textContent = "Two"; });
    await change;
    await vi.waitFor(() => expect([...groups()]).toContain("::view-transition-new(bk-content)"));
    expect([...groups()]).not.toContain("::view-transition-new(bk-frame-header)");
    const style = (pseudo: string) => getComputedStyle(document.documentElement, pseudo);
    expect(style("::view-transition-group(bk-frame-header)").zIndex).toBe("2");
    await change.finished;
    expect(document.adoptedStyleSheets.length).toBe(styles);
  });

  it("the update can wait for an element that measures its layout", async () => {
    let ready = false;
    const change = transition(async () => {
      document.body.innerHTML = `<bk-grid min="sm"><p>One</p><p>Two</p></bk-grid>`;
      await document.querySelector("bk-grid")!.updateComplete;
      ready = true;
    });
    // The browser runs no frames here and cancels an update after 4 s.
    await Promise.race([change, new Promise((_, reject) => setTimeout(() => reject(new Error("the update waits")), 1500))]);
    expect(ready).toBe(true);
    await change.finished;
  });

  it("restores an inline name of the app", async () => {
    const el = picture("a", 40);
    el.style.setProperty("view-transition-name", "own");
    document.body.append(el);
    const change = transition(() => { el.style.width = "80px"; }, { from: el, to: () => el });
    expect(nameOf(el)).toBe("bk-shared");
    await change.finished;
    expect(nameOf(el)).toBe("own");
  });

  it("a second call during a transition runs both updates and leaves no name behind", async () => {
    const el = picture("a", 40);
    document.body.append(el);
    const order: string[] = [];
    const first = transition(() => { order.push("first"); }, { from: el, to: () => el });
    await frame();
    const second = transition(() => { order.push("second"); }, { from: el, to: () => el });
    const third = transition(() => { order.push("third"); }, { from: el, to: () => el });
    await Promise.all([first, second, third]);
    expect(order).toEqual(["first", "second", "third"]);
    await Promise.all([first.finished, second.finished, third.finished]);
    expect(nameOf(el)).toBe("");
    expect(document.documentElement.matches(":active-view-transition")).toBe(false);
  });

  it("without an element on the new page it only cross-fades", async () => {
    const el = picture("a", 40);
    document.body.append(el);
    const change = transition(() => el.remove(), { from: el, to: () => null });
    await change.finished;
    expect(el.isConnected).toBe(false);
    expect(nameOf(el)).toBe("");
  });

  it("passes an error of the update on and cleans up", async () => {
    const el = picture("a", 40);
    document.body.append(el);
    const change = transition(() => { throw new Error("no page"); }, { from: el, to: () => el });
    await expect(change).rejects.toThrow("no page");
    await change.finished;
    expect(nameOf(el)).toBe("");
  });

  it("with reduced motion only the update runs", async () => {
    vi.spyOn(window, "matchMedia").mockReturnValue({ matches: true } as MediaQueryList);
    const start = vi.spyOn(document, "startViewTransition");
    const el = picture("a", 40);
    let ran = false;
    const change = transition(() => { ran = true; }, { from: el, to: () => el });
    await change;
    await change.finished;
    expect(ran).toBe(true);
    expect(start).not.toHaveBeenCalled();
    expect(nameOf(el)).toBe("");
  });
});
