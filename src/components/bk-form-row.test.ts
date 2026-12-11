import { afterEach, describe, expect, it } from "vitest";
import { settled } from "../testing.js";
import "./bk-button.js";
import "./bk-checkbox.js";
import "./bk-form-row.js";
import "./bk-input-text.js";
import "./bk-radio.js";
import "./bk-select.js";
import "./bk-switch.js";

afterEach(() => (document.body.innerHTML = ""));

type Size = "sm" | "md" | "lg";

async function mount(width: number, content: string) {
  const host = document.createElement("div");
  host.style.width = `${width}px`;
  host.innerHTML = `<bk-form-row>${content}</bk-form-row>`;
  document.body.append(host);
  for (const el of host.querySelectorAll("bk-form-row > *")) await settled(el as HTMLElement);
  return host.querySelector("bk-form-row")!;
}

const filter = (size: Size) => `
  <bk-select label="Owner" size="${size}"><option value="a">Alex Rivera</option></bk-select>
  <bk-select label="Status" size="${size}"><option value="open">Open</option></bk-select>
  <bk-input-text label="Project" size="${size}"></bk-input-text>
  <bk-checkbox size="${size}">Only with errors</bk-checkbox>
  <bk-button type="submit" size="${size}">Show</bk-button>`;

const rect = (el: Element) => el.getBoundingClientRect();
const middle = (el: Element) => (rect(el).top + rect(el).bottom) / 2;
const box = (el: Element) => el.shadowRoot!.querySelector("[part='box']")!;

describe("bk-form-row", () => {
  it("fills its container: the fields share the free room, a toggle and a button keep their width", async () => {
    const row = await mount(1200, filter("sm"));
    const [owner, status, project, checkbox, button] = [...row.children];
    expect(rect(owner).left).toBe(rect(row).left);
    expect(rect(button).right).toBeCloseTo(rect(row).right, 0);
    expect(new Set([...row.children].map((el) => rect(el).bottom)).size).toBe(1);
    expect(rect(owner).width).toBeGreaterThan(300);
    expect(rect(status).width).toBeCloseTo(rect(owner).width, 0);
    expect(rect(project).width).toBeCloseTo(rect(owner).width, 0);
    // The toggle and the button are as wide as outside the row.
    const free = document.createElement("div");
    free.innerHTML = `<bk-checkbox size="sm">Only with errors</bk-checkbox><bk-button size="sm">Show</bk-button>`;
    document.body.append(free);
    await settled(free.children[0] as HTMLElement);
    await settled(free.children[1] as HTMLElement);
    expect(rect(checkbox).width).toBeCloseTo(rect(free.children[0]).width, 0);
    expect(rect(button).width).toBeCloseTo(rect(free.children[1]).width, 0);
  });

  it("wraps in a narrow container: each field fills a line of its own", async () => {
    const row = await mount(300, filter("sm"));
    const [owner, status, project, checkbox, button] = [...row.children];
    for (const field of [owner, status, project]) expect(rect(field).width).toBe(300);
    expect(rect(status).top).toBeGreaterThan(rect(owner).bottom);
    expect(rect(project).top).toBeGreaterThan(rect(status).bottom);
    expect(rect(checkbox).top).toBeGreaterThan(rect(project).bottom);
    expect(rect(checkbox).left).toBe(rect(row).left);
    // The button follows the toggle on its line, level with it.
    expect(rect(button).left).toBeGreaterThan(rect(checkbox).right);
    expect(middle(button)).toBe(middle(checkbox.shadowRoot!.querySelector("label")!));
  });

  it("wraps as many fields into a line as have room, and each line fills the row", async () => {
    const row = await mount(400, filter("md"));
    const [owner, status, project] = [...row.children];
    expect(rect(status).top).toBe(rect(owner).top);
    expect(rect(status).right).toBeCloseTo(rect(row).right, 0);
    expect(rect(project).top).toBeGreaterThan(rect(owner).bottom);
  });

  it("a field is at least --bk-form-row-field-min wide", async () => {
    const row = await mount(400, filter("md"));
    row.style.setProperty("--bk-form-row-field-min", "250px");
    const [owner, status] = [...row.children];
    expect(rect(status).top).toBeGreaterThan(rect(owner).bottom);
    expect(rect(owner).width).toBe(400);
  });

  for (const size of ["sm", "md", "lg"] as const) {
    it(`a checkbox and a switch are on the middle line of the ${size} fields and the button`, async () => {
      const row = await mount(1200, `${filter(size)}<bk-switch size="${size}">Archived</bk-switch>`);
      const line = middle(box(row.querySelector("bk-select")!));
      expect(middle(box(row.querySelector("bk-input-text")!))).toBe(line);
      expect(middle(row.querySelector("bk-button")!)).toBe(line);
      for (const tag of ["bk-checkbox", "bk-switch"]) {
        const indicator = row.querySelector(tag)!.shadowRoot!.querySelector(".indicator")!;
        expect(middle(indicator), tag).toBe(line);
        // Whole pixels: the control does not stand on a fraction of a pixel.
        expect(rect(indicator).top % 1, tag).toBe(0);
      }
    });
  }

  it("a radio is on the middle line of the fields", async () => {
    const row = await mount(1200, `<bk-input-text label="Project"></bk-input-text><bk-radio value="a">All</bk-radio>`);
    const circle = row.querySelector("bk-radio")!.shadowRoot!.querySelector(".control")!;
    expect(middle(circle)).toBe(middle(box(row.querySelector("bk-input-text")!)));
  });

  it("a toggle outside a form row keeps its height", async () => {
    const host = document.createElement("div");
    host.innerHTML = `<bk-checkbox>Only with errors</bk-checkbox><bk-form-row><bk-checkbox>Only with errors</bk-checkbox></bk-form-row>`;
    document.body.append(host);
    const [free, inRow] = [...host.querySelectorAll("bk-checkbox")];
    await settled(free);
    await settled(inRow);
    expect(rect(inRow).height).toBeGreaterThan(rect(free).height);
    expect(rect(free.shadowRoot!.querySelector(".indicator")!).top - rect(free).top)
      .toBeLessThan(rect(inRow.shadowRoot!.querySelector(".indicator")!).top - rect(inRow).top);
  });
});
