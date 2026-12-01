import { afterEach, describe, expect, it } from "vitest";
import "./bk-message-tool-group.js";
import "./bk-message-tool.js";
import "./bk-message-reasoning.js";
import type { BkMessageToolGroup } from "./bk-message-tool-group.js";
import type { BkDisclosure } from "./bk-disclosure.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
afterEach(() => (document.body.innerHTML = ""));

const disclosure = (el: BkMessageToolGroup) => el.shadowRoot!.querySelector<BkDisclosure>("bk-disclosure")!;

describe("bk-message-tool-group", () => {
  it("opens to its steps, each a task of its own, in a group named by the line", async () => {
    const el = await mount<BkMessageToolGroup>(`<bk-message-tool-group label="Ran 2 commands">
      <bk-message-tool name="a" state="done"></bk-message-tool><bk-message-reasoning>x</bk-message-reasoning></bk-message-tool-group>`);
    const toggles: string[] = [];
    el.addEventListener("toggle", (e) => toggles.push((e as ToggleEvent).newState));
    disclosure(el).shadowRoot!.querySelector("button")!.click();
    await el.updateComplete;
    expect(el.open).toBe(true);
    expect(toggles).toEqual(["open"]);
    const group = el.shadowRoot!.querySelector("[part=steps]")!;
    expect(group.getAttribute("role")).toBe("group");
    expect(group.getAttribute("aria-label")).toBe("Ran 2 commands");
    expect(group.getBoundingClientRect().height).toBeGreaterThan(0);
  });

  it("takes its state from its steps: a pulse while one runs, the count of failed ones", async () => {
    const el = await mount<BkMessageToolGroup>(`<bk-message-tool-group label="Ran 3 commands">
      <bk-message-tool name="a" state="error"></bk-message-tool><bk-message-tool name="b" state="running"></bk-message-tool></bk-message-tool-group>`);
    const root = el.shadowRoot!;
    expect(root.querySelector("bk-spinner")).not.toBeNull();
    expect(root.querySelector("[part=failed]")!.getAttribute("title")).toBe("1 step failed");
    el.querySelector("[name=b]")!.setAttribute("state", "error");
    await new Promise((r) => setTimeout(r, 20));
    await el.updateComplete;
    expect(root.querySelector("bk-spinner")).toBeNull();
    expect(root.querySelector("[part=failed]")!.getAttribute("title")).toBe("2 steps failed");
  });

  it("keeps its label and the failed count whole when a long text of its own end is cut", async () => {
    const el = await mount<BkMessageToolGroup>(`<div style="width: 320px"><bk-message-tool-group label="Ran 3 commands">
      <bk-text slot="end" variant="inherit" overflow="ellipsis">Running sed -i 's/ icon: "paintbrush",\\n items: [{ value: "default" }]/' a very long command</bk-text>
      <span slot="end" style="white-space: nowrap">12 s</span>
      <bk-message-tool name="a" state="error"></bk-message-tool><bk-message-tool name="b" state="running"></bk-message-tool></bk-message-tool-group></div>`);
    await settle();
    const group = el.querySelector<BkMessageToolGroup>("bk-message-tool-group")!;
    const text = disclosure(group).shadowRoot!.querySelector<HTMLElement>(".text")!;
    expect(text.scrollWidth).toBeLessThanOrEqual(text.clientWidth);
    const failed = group.shadowRoot!.querySelector<HTMLElement>("[part=failed]")!;
    const icon = failed.querySelector("bk-icon")!.getBoundingClientRect();
    const count = failed.querySelector("span")!.getBoundingClientRect();
    expect(Math.abs(icon.top + icon.height / 2 - (count.top + count.height / 2))).toBeLessThan(2);
    const cut = el.querySelector<HTMLElement>("bk-text")!;
    expect(cut.scrollWidth).toBeGreaterThan(cut.clientWidth);
  });

  it("keeps the triangle right after the text", async () => {
    const el = await mount<BkMessageToolGroup>(`<div style="width: 600px"><bk-message-tool-group label="Ran 2 commands"></bk-message-tool-group></div>`);
    const d = disclosure(el.querySelector<BkMessageToolGroup>("bk-message-tool-group")!);
    await d.updateComplete;
    expect(d.shadowRoot!.querySelector("button")!.getBoundingClientRect().width).toBeLessThan(300);
  });
});
