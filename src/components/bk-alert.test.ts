import { afterEach, describe, expect, it } from "vitest";
import "./bk-alert.js";
import type { BkAlert } from "./bk-alert.js";

async function mount(markup: string): Promise<BkAlert> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  const el = host.querySelector("bk-alert")!;
  await el.updateComplete;
  return el;
}
const box = (el: BkAlert) => getComputedStyle(el.shadowRoot!.querySelector(".box")!);

afterEach(() => (document.body.innerHTML = ""));

describe("bk-alert", () => {
  it("plain: the raised layer; soft: the box in the tone's tint", async () => {
    const plain = await mount(`<bk-alert tone="danger" style="--bk-layer-raised-bg: rgb(1, 2, 3); --bk-danger-soft: rgb(4, 5, 6)">x</bk-alert>`);
    expect(box(plain).backgroundColor).toBe("rgb(1, 2, 3)");
    const soft = await mount(`<bk-alert tone="danger" variant="soft" style="--bk-layer-raised-bg: rgb(1, 2, 3); --bk-danger-soft: rgb(4, 5, 6)">x</bk-alert>`);
    expect(box(soft).backgroundColor).toBe("rgb(4, 5, 6)");
  });

  it("the component tokens win over the variant", async () => {
    const el = await mount(`<bk-alert tone="warning" variant="soft" style="--bk-alert-bg: rgb(7, 8, 9)">x</bk-alert>`);
    expect(box(el).backgroundColor).toBe("rgb(7, 8, 9)");
  });
});
