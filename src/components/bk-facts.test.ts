import { afterEach, describe, expect, it } from "vitest";
import "./bk-facts.js";
import "./bk-facts-item.js";
import "./bk-button.js";

async function mount(markup: string, width = "600px") {
  const host = document.createElement("div");
  host.style.width = width;
  host.innerHTML = markup;
  document.body.append(host);
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host;
}
const rows = `<bk-facts layout="rows">
  <bk-facts-item label="Name">Alex Rivera<bk-button slot="actions" variant="link" size="sm" label="Change name">Change</bk-button></bk-facts-item>
  <bk-facts-item label="Email">alex@example.com</bk-facts-item>
</bk-facts>`;

afterEach(() => (document.body.innerHTML = ""));

describe("bk-facts layout rows", () => {
  it("puts label, value and actions on one line, actions at the end", async () => {
    const host = await mount(rows);
    const item = host.querySelector("bk-facts-item")!;
    const [label, value, actions] = ["label", "value", "actions"].map((p) => item.shadowRoot!.querySelector(`[part=${p}]`)!.getBoundingClientRect());
    expect(Math.abs(label.top - value.top)).toBeLessThan(label.height);
    expect(actions.left).toBeGreaterThan(value.left);
    expect(actions.right).toBeCloseTo(item.getBoundingClientRect().right, 0);
    const btn = host.querySelector("bk-button")!;
    btn.focus();
    expect(document.activeElement).toBe(btn);
  });

  it("empty actions take no space and rows have a hairline", async () => {
    const host = await mount(rows);
    const [, second] = host.querySelectorAll("bk-facts-item");
    expect((second.shadowRoot!.querySelector("[part=actions]") as HTMLElement).hidden).toBe(true);
    expect(getComputedStyle(second).borderBlockStartWidth).not.toBe("0px");
  });

  it("stacks when the list is narrow", async () => {
    const host = await mount(rows, "200px");
    const item = host.querySelector("bk-facts-item")!;
    const label = item.shadowRoot!.querySelector("[part=label]")!.getBoundingClientRect();
    const value = item.shadowRoot!.querySelector("[part=value]")!.getBoundingClientRect();
    expect(value.top).toBeGreaterThanOrEqual(label.bottom - 1);
  });

  it("breaks a long German compound inside the label column", async () => {
    const host = await mount(`<bk-facts layout="rows" lang="de"><bk-facts-item label="Beitragsbemessungsgrenze">7.550 €</bk-facts-item></bk-facts>`, "260px");
    const item = host.querySelector("bk-facts-item")!;
    const label = item.shadowRoot!.querySelector<HTMLElement>("[part=label]")!;
    const value = item.shadowRoot!.querySelector("[part=value]")!.getBoundingClientRect();
    expect(label.scrollWidth).toBeLessThanOrEqual(label.clientWidth);
    const range = document.createRange();
    range.selectNodeContents(item.shadowRoot!.querySelector("slot[name=label]")!);
    const text = [...range.getClientRects()];
    expect(Math.max(...text.map((r) => r.right))).toBeLessThanOrEqual(label.getBoundingClientRect().right + 0.5);
    if (Math.abs(value.top - label.getBoundingClientRect().top) < 1) expect(value.left).toBeGreaterThanOrEqual(label.getBoundingClientRect().right - 0.5);
  });
});

describe("bk-facts layout", () => {
  it("columns is the default; rows switches to one line for each fact", async () => {
    const host = await mount(rows);
    const facts = host.querySelector<HTMLElement & { layout: string }>("bk-facts")!;
    expect(facts.layout).toBe("rows");
    facts.layout = "columns";
    await new Promise((r) => requestAnimationFrame(r));
    expect(getComputedStyle(facts).display).toBe("grid");
  });
});
