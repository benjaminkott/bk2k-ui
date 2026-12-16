import { afterEach, describe, expect, it } from "vitest";
import "./bk-number.js";
import type { BkNumber } from "./bk-number.js";

async function mount(attributes: string, content = ""): Promise<BkNumber> {
  const host = document.createElement("div");
  host.innerHTML = `<bk-number ${attributes}>${content}</bk-number>`;
  document.body.append(host);
  const el = host.querySelector("bk-number")!;
  await el.updateComplete;
  return el;
}
const data = (el: BkNumber) => el.shadowRoot!.querySelector("data");
/** The text with plain spaces: Intl writes "46 %" with a no-break space. */
const text = async (attributes: string) => data(await mount(attributes))!.textContent!.replace(/\s/g, " ");

afterEach(() => { document.body.innerHTML = ""; });

describe("bk-number", () => {
  it("shows a number, a percentage, money and a measure in the locale", async () => {
    expect(await text(`lang="en" value="12400"`)).toBe("12,400");
    expect(await text(`lang="de" value="12400.5"`)).toBe("12.400,5");
    expect(await text(`lang="de" value="0.463" percent`)).toBe("46 %");
    expect(await text(`lang="en" value="19.9" currency="EUR"`)).toBe("€19.90");
    expect(await text(`lang="de" value="19.9" currency="EUR"`)).toBe("19,90 €");
    expect(await text(`lang="en" value="12" unit="kilometer"`)).toBe("12 km");
    expect(await text(`lang="en" value="0"`)).toBe("0");
    expect(await text(`lang="en" value="-3"`)).toBe("-3");
  });

  it("digits sets the number of decimals", async () => {
    expect(await text(`lang="en" value="0.46" percent digits="1"`)).toBe("46.0%");
    expect(await text(`lang="en" value="1299" currency="EUR" digits="0"`)).toBe("€1,299");
    expect(await text(`lang="en" value="1.25" digits="1"`)).toBe("1.3");
  });

  it("compact shortens from 10,000 and keeps the exact number for the tooltip and screen readers", async () => {
    const el = data(await mount(`lang="en" value="12400" notation="compact"`))!;
    expect(el.title).toBe("12,400");
    expect(el.querySelector("[aria-hidden]")!.textContent).toBe("12.4K");
    expect(el.querySelector(".sr-only")!.textContent).toBe("12,400");
    const money = data(await mount(`lang="en" value="3200000" currency="EUR" notation="compact"`))!;
    expect(money.querySelector("[aria-hidden]")!.textContent).toBe("€3.2M");
    const small = data(await mount(`lang="en" value="9999" notation="compact"`))!;
    expect([small.textContent, small.hasAttribute("title")]).toEqual(["9,999", false]);
  });

  it("renders <data value> with the plain number", async () => {
    expect(data(await mount(`value="12400.5"`))!.value).toBe("12400.5");
  });

  it("shows the default slot for a missing or invalid number, currency or unit", async () => {
    for (const attributes of ["", `value=""`, `value="many"`, `value="1" currency="EURO"`, `value="1" unit="parsnip"`]) {
      const el = await mount(attributes, "unknown");
      expect(data(el), attributes).toBeNull();
      expect(el.shadowRoot!.querySelector("slot")!.assignedNodes()[0].textContent).toBe("unknown");
    }
  });

  it("updates with the property", async () => {
    const el = await mount(`lang="en"`);
    el.value = 5;
    await el.updateComplete;
    expect(data(el)!.textContent).toBe("5");
  });
});
