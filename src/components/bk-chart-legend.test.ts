import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-legend.js";
import type { BkChartLegend } from "./bk-chart-legend.js";
import { mount } from "../charts/test-utils.js";

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-legend", () => {
  it("lists the entries with slot swatches and a translated name", async () => {
    const el = await mount<BkChartLegend>(`<div lang="de"><bk-chart-legend></bk-chart-legend></div>`, "bk-chart-legend", (e) => {
      e.items = [{ label: "Web" }, { label: "Rest", color: "var(--bk-chart-other)" }, { label: "Pinned", slot: 5 }];
    });
    await el.updateComplete;
    const list = el.shadowRoot!.querySelector("ul")!;
    expect(list.getAttribute("aria-label")).toBe("Legende");
    const items = [...list.querySelectorAll("li")];
    expect(items.map((i) => i.textContent!.trim())).toEqual(["Web", "Rest", "Pinned"]);
    const sw = items.map((i) => i.querySelector(".sw")!.getAttribute("style"));
    expect(sw[0]).toContain("--bk-chart-1");
    expect(sw[1]).toContain("--bk-chart-other");
    expect(sw[2]).toContain("--bk-chart-5");
  });
});
