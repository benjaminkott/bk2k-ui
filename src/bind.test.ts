import { describe, expect, it } from "vitest";
import { bind } from "./bind.js";

class BindProbe extends HTMLElement {
  search?: (query: string) => string[];
  rows: number[] = [];
}
customElements.define("bind-probe", BindProbe);

describe("bind", () => {
  it("assigns the values to the element", () => {
    const el = document.createElement("bind-probe") as BindProbe;
    const search = (query: string) => [query];
    bind<BindProbe>({ search, rows: [1, 2] })(el);
    expect(el.search).toBe(search);
    expect(el.rows).toEqual([1, 2]);
  });

  it("adds the listeners, and the cleanup removes them", () => {
    const el = document.createElement("bind-probe") as BindProbe;
    const seen: string[] = [];
    const off = bind<BindProbe>({}, {
      change: (event) => seen.push(event.type),
      sort: (event: CustomEvent<{ key: string }>) => seen.push(event.detail.key),
    })(el);
    el.dispatchEvent(new Event("change"));
    el.dispatchEvent(new CustomEvent("sort", { detail: { key: "name" } }));
    expect(seen).toEqual(["change", "name"]);
    expect(typeof off).toBe("function");
    off?.();
    el.dispatchEvent(new Event("change"));
    el.dispatchEvent(new CustomEvent("sort", { detail: { key: "name" } }));
    expect(seen).toEqual(["change", "name"]);
  });

  it("does nothing for null", () => {
    expect(bind<BindProbe>({ rows: [1] }, { change: () => {} })(null)).toBeUndefined();
  });
});
