import { afterEach, describe, expect, it, vi } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-disclosure.js";
import "./bk-text.js";
import type { BkDisclosure } from "./bk-disclosure.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount(markup: string) {
  const host = document.createElement("div");
  host.style.width = "600px";
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll<BkDisclosure>("bk-disclosure")].map((d) => d.updateComplete));
  return host;
}
const button = (d: BkDisclosure) => d.shadowRoot!.querySelector<HTMLButtonElement>("[part=button]")!;
const content = (d: BkDisclosure) => d.shadowRoot!.querySelector<HTMLElement>("[part=content]")!;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-disclosure", () => {
  it("a long text gives way before the end content: a short status stays whole", async () => {
    const long = "Running git status and many more commands that do not fit into the line at this width";
    const host = await mount(`<div style="width: 300px">
      <bk-disclosure label="${long}"><span slot="end" style="white-space: nowrap">42 s</span></bk-disclosure>
      <bk-disclosure variant="row" label="${long}"><span slot="end" style="white-space: nowrap">42 s</span></bk-disclosure></div>`);
    for (const d of host.querySelectorAll<BkDisclosure>("bk-disclosure")) {
      const end = d.shadowRoot!.querySelector<HTMLElement>(".end")!;
      const text = d.shadowRoot!.querySelector<HTMLElement>(".text")!;
      expect(end.scrollWidth, d.variant).toBeLessThanOrEqual(end.clientWidth);
      expect(text.scrollWidth, d.variant).toBeGreaterThan(text.clientWidth);
      expect(button(d).getBoundingClientRect().right, d.variant).toBeLessThanOrEqual(host.firstElementChild!.getBoundingClientRect().right + 0.5);
    }
  });

  it("size sets the line's text size, faint its colour; a nested disclosure keeps its own", async () => {
    const host = await mount(`<div style="font-size: 20px; --bk-text-sm: 13px; --bk-text-muted: rgb(1, 2, 3); --bk-text-faint: rgb(4, 5, 6)">
      <bk-disclosure class="outer" label="Steps" size="sm" faint open>
        <bk-disclosure class="inner" label="Ran git log"></bk-disclosure>
      </bk-disclosure></div>`);
    const outer = host.querySelector<BkDisclosure>(".outer")!;
    const inner = host.querySelector<BkDisclosure>(".inner")!;
    await inner.updateComplete;
    expect(getComputedStyle(button(outer)).fontSize).toBe("13px");
    expect(getComputedStyle(button(outer)).color).toBe("rgb(4, 5, 6)");
    expect(getComputedStyle(button(inner)).fontSize).toBe("20px");
    expect(getComputedStyle(button(inner)).color).toBe("rgb(1, 2, 3)");
  });

  it("opens and closes from its button and the keyboard, and fires toggle", async () => {
    const host = await mount(`<bk-disclosure label="Ran git log"><span slot="end" class="status">1</span><pre>log</pre></bk-disclosure>`);
    const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
    expect(button(d).getAttribute("aria-expanded")).toBe("false");
    expect(content(d).getAttribute("hidden")).toBe("until-found");
    expect(button(d).textContent).toContain("Ran git log");
    expect(button(d).contains(d.shadowRoot!.querySelector('slot[name="end"]'))).toBe(true);
    const toggled = vi.fn();
    d.addEventListener("toggle", toggled);
    button(d).click();
    await d.updateComplete;
    expect(d.open).toBe(true);
    expect(content(d).hasAttribute("hidden")).toBe(false);
    expect((toggled.mock.calls[0][0] as ToggleEvent).newState).toBe("open");
    button(d).focus();
    await userEvent.keyboard("{Enter}");
    await d.updateComplete;
    expect(d.open).toBe(false);
  });

  it("inline is as wide as its text, row takes the full width with a line between rows", async () => {
    const host = await mount(`<bk-disclosure label="Inline">x</bk-disclosure>
      <div><bk-disclosure variant="row" label="One">1</bk-disclosure><bk-disclosure variant="row" label="Two">2</bk-disclosure></div>`);
    const [inline, one, two] = [...host.querySelectorAll<BkDisclosure>("bk-disclosure")];
    expect(button(inline).getBoundingClientRect().width).toBeLessThan(300);
    expect(Math.round(button(one).getBoundingClientRect().width)).toBe(600);
    expect(getComputedStyle(one).borderTopWidth).toBe("0px");
    expect(getComputedStyle(two).borderTopWidth).toBe("1px");
    // The inline text lines up with the text around it: the hover reaches past it by the padding.
    const text = inline.shadowRoot!.querySelector(".text")!.getBoundingClientRect().left;
    expect(Math.abs(text - host.getBoundingClientRect().left)).toBeLessThan(1);
  });

  it("a row ends with its end content and a chevron", async () => {
    const host = await mount(`<div style="width: 600px"><bk-disclosure variant="row" label="Ran git status"><span slot="end">42 s</span></bk-disclosure></div>`);
    const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
    const at = (sel: string) => d.shadowRoot!.querySelector(sel)!.getBoundingClientRect();
    const line = at(".button");
    expect(at(".caret").left).toBeGreaterThanOrEqual(at(".end").right);
    expect(line.right - at(".caret").right).toBeLessThan(16);
    expect(at(".end").left - at(".text").right).toBeGreaterThan(300);
    expect(d.shadowRoot!.querySelector(".caret")!.getAttribute("name")).toBe("chevron-down");
  });

  it("opens when find-in-page reaches the closed content (beforematch) and fires toggle", async () => {
    const host = await mount(`<bk-disclosure label="Ran git log"><pre>log</pre></bk-disclosure>`);
    const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
    const toggled = vi.fn();
    d.addEventListener("toggle", toggled);
    content(d).dispatchEvent(new Event("beforematch", { bubbles: true }));
    await d.updateComplete;
    expect(d.open).toBe(true);
    expect((toggled.mock.calls[0][0] as ToggleEvent).newState).toBe("open");
  });

  it("a text in the end content that may be cut gives way before the rest of it", async () => {
    const host = await mount(`<div style="width: 260px"><bk-disclosure label="Ran 3 commands">
      <bk-text slot="end" variant="inherit" overflow="ellipsis">Running a very long command that does not fit into this line at all</bk-text>
      <span slot="end" class="time" style="white-space: nowrap">1 min 42 s</span></bk-disclosure></div>`);
    const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
    const cut = host.querySelector<HTMLElement>("bk-text")!;
    const time = host.querySelector<HTMLElement>(".time")!;
    const end = d.shadowRoot!.querySelector<HTMLElement>(".end")!;
    expect(cut.scrollWidth).toBeGreaterThan(cut.clientWidth);
    expect(time.getBoundingClientRect().right).toBeLessThanOrEqual(end.getBoundingClientRect().right + 0.5);
    expect(end.getBoundingClientRect().right).toBeLessThanOrEqual(host.firstElementChild!.getBoundingClientRect().right + 0.5);
    // The label stays whole: the end text takes the loss.
    const text = d.shadowRoot!.querySelector<HTMLElement>(".text")!;
    expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
  });

  it("keeps the whole width of the label, not a fraction less, when a long end text gives way", async () => {
    for (const variant of ["", "row"]) {
      const host = await mount(`<div style="width: 320px"><bk-disclosure variant="${variant}" size="sm" label="Prompt preview">
        <bk-text slot="end" variant="caption" overflow="ellipsis">${"A long prompt that the end text shows in one line ".repeat(4)}</bk-text></bk-disclosure></div>`);
      const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
      const text = d.shadowRoot!.querySelector<HTMLElement>(".text")!;
      const width = text.getBoundingClientRect().width;
      // The width that the label needs: the same box at its max-content width.
      text.style.flex = "none";
      const needed = text.getBoundingClientRect().width;
      expect(width).toBeGreaterThanOrEqual(needed);
      host.remove();
    }
  });

  it("shows a short end text whole when the line has room", async () => {
    for (const variant of ["", "row"]) {
      const host = await mount(`<div style="width: 480px"><bk-disclosure variant="${variant}" label="Tools">
        <bk-text slot="end" variant="caption" overflow="ellipsis">12 tools</bk-text></bk-disclosure></div>`);
      const cut = host.querySelector<HTMLElement>("bk-text")!;
      const inner = cut.shadowRoot!.querySelector<HTMLElement>("[part]") ?? cut;
      expect(inner.scrollWidth).toBeLessThanOrEqual(inner.clientWidth);
      expect(cut.getBoundingClientRect().width).toBeGreaterThan(30);
      host.remove();
    }
  });

  it("never runs past its line, also with a long text and end content", async () => {
    const host = await mount(`<div style="width:200px"><bk-disclosure label="${"A long summary of what happened ".repeat(4)}">
      <span slot="end" style="white-space:nowrap">12 messages · 09:34 AM</span>x</bk-disclosure></div>`);
    const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
    const line = button(d).getBoundingClientRect();
    const box = host.firstElementChild!.getBoundingClientRect();
    expect(line.right).toBeLessThanOrEqual(box.right + 1);
    expect(d.shadowRoot!.querySelector(".end")!.getBoundingClientRect().right).toBeLessThanOrEqual(box.right + 1);
  });

  it("shows the start slot only with content, and thread indents the content on a guide line", async () => {
    const host = await mount(`<bk-disclosure label="Plain">x</bk-disclosure>
      <bk-disclosure variant="thread" label="Thinking" open><span slot="start" class="icon" style="display:inline-block;width:16px;height:16px"></span><p>body</p></bk-disclosure>`);
    const [plain, thread] = host.querySelectorAll<BkDisclosure>("bk-disclosure");
    expect(plain.shadowRoot!.querySelector<HTMLElement>(".start")!.hidden).toBe(true);
    const start = thread.shadowRoot!.querySelector<HTMLElement>(".start")!;
    expect(start.hidden).toBe(false);
    const c = getComputedStyle(content(thread));
    expect(c.borderInlineStartWidth).toBe("1px");
    const icon = host.querySelector(".icon")!.getBoundingClientRect();
    const box = content(thread).getBoundingClientRect();
    // The guide line runs down from the middle of the icon.
    expect(Math.abs(box.left - (icon.left + icon.width / 2))).toBeLessThanOrEqual(1);
    expect(getComputedStyle(content(plain)).borderInlineStartWidth).toBe("0px");
  });

  it("thread runs over the full width: the text lines up with the text around it, the chevron sits at the end", async () => {
    const host = await mount(`<div style="width: 600px"><bk-disclosure variant="thread" label="Thinking"><span slot="start" class="icon" style="display:inline-block;width:16px;height:16px"></span>x</bk-disclosure></div>`);
    const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
    const box = host.firstElementChild!.getBoundingClientRect();
    const line = button(d).getBoundingClientRect();
    const icon = host.querySelector(".icon")!.getBoundingClientRect();
    const caret = d.shadowRoot!.querySelector(".caret")!.getBoundingClientRect();
    expect(Math.abs(icon.left - box.left)).toBeLessThanOrEqual(1);
    expect(line.left).toBeLessThan(box.left);
    expect(line.right).toBeGreaterThan(box.right);
    expect(caret.right).toBeGreaterThan(box.right - 16);
    expect(d.shadowRoot!.querySelector(".caret")!.getAttribute("name")).toBe("chevron-down");
  });

  it("persist-key keeps the open state that the user chose, also in a new element with the same key", async () => {
    localStorage.removeItem("bk:disclosure:job-1");
    const host = await mount(`<bk-disclosure label="Ran git log" persist-key="job-1">x</bk-disclosure>`);
    const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
    button(d).click();
    await d.updateComplete;
    expect(d.open).toBe(true);
    expect(localStorage.getItem("bk:disclosure:job-1")).toBe("true");
    // A live region replaces its markup: the new element opens in the stored state.
    host.innerHTML = `<bk-disclosure label="Ran git log" persist-key="job-1">x</bk-disclosure>`;
    const again = host.querySelector<BkDisclosure>("bk-disclosure")!;
    await again.updateComplete;
    expect(again.open).toBe(true);
    button(again).click();
    await again.updateComplete;
    expect(localStorage.getItem("bk:disclosure:job-1")).toBe("false");
    localStorage.removeItem("bk:disclosure:job-1");
  });

  it("without persist-key the element stores nothing", async () => {
    const before = localStorage.length;
    const host = await mount(`<bk-disclosure label="Ran git log">x</bk-disclosure>`);
    const d = host.querySelector<BkDisclosure>("bk-disclosure")!;
    button(d).click();
    await d.updateComplete;
    expect(d.open).toBe(true);
    expect(localStorage.length).toBe(before);
  });
});
