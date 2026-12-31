import { LitElement, html } from "lit";
import { describe, expect, it } from "vitest";
import { dataChanged } from "./same-data.js";

class DataProbe extends LitElement {
  static properties = { items: { attribute: false, hasChanged: dataChanged } };
  declare items: unknown;
  renders = 0;
  render() { this.renders++; return html`${JSON.stringify(this.items)}`; }
}
customElements.define("data-probe", DataProbe);

const start = async (items: unknown) => {
  const el = document.body.appendChild(document.createElement("data-probe")) as DataProbe;
  el.items = items;
  await el.updateComplete;
  return { el, set: async (next: unknown) => { const before = el.renders; el.items = next; await el.updateComplete; return el.renders - before; } };
};

describe("dataChanged", () => {
  it("the same content in a new object does not render again, and the element keeps the new object", async () => {
    const make = () => [{ value: "a", tags: ["x"], at: new Date(5) }, { value: "b", tags: [], at: new Date(6) }];
    const { el, set } = await start(make());
    const next = make();
    expect(await set(next)).toBe(0);
    expect(el.items).toBe(next);
    expect(await set([...make(), { value: "c", tags: [], at: new Date(7) }])).toBe(1);
  });

  it("a list that the app changed in place renders when the app sets a copy of it", async () => {
    const list = ["a"], items = [{ value: "a" }];
    const one = await start(list), two = await start(items);
    list.push("b");
    expect(await one.set([...list])).toBe(1);
    items[0].value = "z";
    expect(await two.set([...items])).toBe(1);
  });

  it("another function, element or class instance is a change; a long list always is", async () => {
    const { set } = await start({ run: () => 1 });
    expect(await set({ run: () => 1 })).toBe(1);
    const long = () => Array.from({ length: 3000 }, (_, i) => i);
    expect(await set(long())).toBe(1);
    expect(await set(long())).toBe(1);
    expect(await set(undefined)).toBe(1);
    expect(await set(undefined)).toBe(0);
  });
});
