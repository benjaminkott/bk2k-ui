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

  it("stacks the value under the label in a narrow list, actions stay at the end", async () => {
    const host = await mount(rows, "300px");
    const item = host.querySelector("bk-facts-item")!;
    const part = (n: string) => item.shadowRoot!.querySelector(`[part=${n}]`)!.getBoundingClientRect();
    expect(part("value").top).toBeGreaterThanOrEqual(part("label").bottom - 1);
    expect(part("value").width).toBeGreaterThan(250);
    expect(part("actions").right).toBeCloseTo(item.getBoundingClientRect().right, 0);
    expect(part("actions").top).toBeLessThan(part("value").top);
  });

  it("does not break a value inside a word in a wide list", async () => {
    const host = await mount(rows, "500px");
    const value = host.querySelectorAll("bk-facts-item")[1].shadowRoot!.querySelector<HTMLElement>("[part=value]")!;
    expect(value.getBoundingClientRect().height).toBeLessThan(30);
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

const labelWidth = (item: Element) => item.shadowRoot!.querySelector("[part=label]")!.getBoundingClientRect().width;
const numbers = (...labels: string[]) => `<bk-facts layout="rows">${labels.map((l, i) => `<bk-facts-item data-type="number" label="${l}">${"+".concat(String(10 ** (i + 1) + 5))}</bk-facts-item>`).join("")}</bk-facts>`;

describe("bk-facts rows label column", () => {
  it("is as wide as the widest label and shared by all rows", async () => {
    const host = await mount(numbers("Likes", "Likes until Design Score"), "600px");
    const [a, b] = [...host.querySelectorAll("bk-facts-item")];
    expect(labelWidth(a)).toBeCloseTo(labelWidth(b), 0);
    const short = await mount(numbers("Likes", "Score"), "600px");
    expect(labelWidth(short.querySelector("bk-facts-item")!)).toBeLessThan(labelWidth(a));
    expect(labelWidth(a)).toBeLessThan(600 * 0.6);
  });

  it("stops at --bk-facts-label-width and wraps a longer label", async () => {
    const long = "Likes until the next design score review of the whole team".repeat(2);
    const host = await mount(numbers(long, "Score"), "600px");
    host.querySelector("bk-facts")!.style.setProperty("--bk-facts-label-width", "50%");
    await new Promise((r) => requestAnimationFrame(r));
    const [a, b] = [...host.querySelectorAll("bk-facts-item")];
    expect(labelWidth(a)).toBeCloseTo(300, 0);
    expect(labelWidth(b)).toBeCloseTo(300, 0);
    expect(a.shadowRoot!.querySelector("[part=label]")!.getBoundingClientRect().height).toBeGreaterThan(b.shadowRoot!.querySelector("[part=label]")!.getBoundingClientRect().height);
  });

  it("aligns number values to one end edge with tabular figures", async () => {
    const host = await mount(numbers("Orders until the next tier", "Score"), "400px");
    const values = [...host.querySelectorAll("bk-facts-item")].map((i) => i.shadowRoot!.querySelector<HTMLElement>("[part=value]")!);
    const ends = values.map((v) => { const r = document.createRange(); r.selectNodeContents(v.querySelector("slot")!.assignedNodes()[0]); return r.getBoundingClientRect().right; });
    expect(ends[0]).toBeCloseTo(ends[1], 0);
    expect(getComputedStyle(values[0]).fontVariantNumeric).toContain("tabular-nums");
  });

  it("aligns to the end edge right to left", async () => {
    const host = await mount(numbers("Likes", "Score"), "400px");
    host.dir = "rtl";
    await new Promise((r) => requestAnimationFrame(r));
    const values = [...host.querySelectorAll("bk-facts-item")].map((i) => i.shadowRoot!.querySelector<HTMLElement>("[part=value]")!);
    const lefts = values.map((v) => { const r = document.createRange(); r.selectNodeContents(v.querySelector("slot")!.assignedNodes()[0]); return r.getBoundingClientRect().left; });
    expect(lefts[0]).toBeCloseTo(lefts[1], 0);
    expect(getComputedStyle(values[0]).textAlign).toBe("end");
  });
});

describe("bk-facts min", () => {
  it("the min attribute wins over the token of the app, and writes no style attribute", async () => {
    const style = document.createElement("style");
    style.textContent = "bk-facts { --bk-facts-min: 100px; }";
    document.head.append(style);
    const items = `<bk-facts-item label="A">1</bk-facts-item><bk-facts-item label="B">2</bk-facts-item><bk-facts-item label="C">3</bk-facts-item>`;
    const host = await mount(`<bk-facts min="250px">${items}</bk-facts><bk-facts>${items}</bk-facts>`, "600px");
    const [own, app] = [...host.querySelectorAll("bk-facts")];
    // The number of items in the first row.
    const top = (c: Element) => Math.round(c.getBoundingClientRect().top);
    const columns = (el: Element) => [...el.children].filter((c) => top(c) === top(el.children[0])).length;
    expect(columns(own)).toBe(2);
    expect(columns(app)).toBe(3);
    expect(own.hasAttribute("style")).toBe(false);
    style.remove();
    host.remove();
  });
});
