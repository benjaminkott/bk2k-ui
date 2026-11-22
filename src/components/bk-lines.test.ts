import { afterEach, describe, expect, it } from "vitest";
import "./bk-lines.js";
import "./bk-stack.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
afterEach(() => (document.body.innerHTML = ""));

describe("bk-lines", () => {
  it("puts its lines closer than a stack puts its parts, by the role token", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-lines><p style="margin: 0">One</p><p style="margin: 0">Two</p></bk-lines>
      <bk-stack><p style="margin: 0">One</p><p style="margin: 0">Two</p></bk-stack>
      <bk-lines style="--bk-space-lines: 10px"><p style="margin: 0">One</p><p style="margin: 0">Two</p></bk-lines>`;
    document.body.append(host);
    await settle();
    const gap = (el: Element) => el.children[1].getBoundingClientRect().top - el.children[0].getBoundingClientRect().bottom;
    const [lines, stack, own] = [...host.children];
    expect(gap(lines)).toBe(4);
    expect(gap(stack)).toBeGreaterThan(gap(lines));
    expect(gap(own)).toBe(10);
  });
});
