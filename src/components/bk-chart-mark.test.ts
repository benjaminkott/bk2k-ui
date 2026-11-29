import { afterEach, describe, expect, it } from "vitest";
import "./bk-chart-mark.js";
import "./bk-chart-line.js";
import type { BkChartLine } from "./bk-chart-line.js";
import type { BkChartMark } from "./bk-chart-mark.js";
import { readMarks } from "../charts/marks.js";
import { mount, until } from "../charts/test-utils.js";

afterEach(() => (document.body.innerHTML = ""));

describe("bk-chart-mark", () => {
  it("draws nothing itself and has the defaults of a neutral value mark", async () => {
    const el = document.createElement("bk-chart-mark") as BkChartMark;
    document.body.append(el);
    await el.updateComplete;
    expect(el.axis).toBe("value");
    expect(el.tone).toBe("neutral");
    expect(getComputedStyle(el).display).toBe("none");
  });

  it("is read by its chart: a mark without a position is ignored; a change of an attribute redraws the chart", async () => {
    const chart = await mount<BkChartLine>(`<bk-chart-line x="m"><bk-chart-mark label="No position"></bk-chart-mark><bk-chart-mark value="5" label="Goal"></bk-chart-mark></bk-chart-line>`, "bk-chart-line", (e) => {
      e.data = [{ m: "Jan", v: 1 }, { m: "Feb", v: 8 }];
    });
    await until(() => chart.shadowRoot!.querySelector(".mark-line"));
    expect(readMarks(chart).map((m) => m.label)).toEqual(["Goal"]);
    chart.querySelector("bk-chart-mark[value]")!.setAttribute("label", "Target");
    await until(() => [...chart.shadowRoot!.querySelectorAll(".mark-label")].some((t) => t.textContent === "Target 5"));
    chart.querySelector("bk-chart-mark[value]")!.remove();
    await until(() => !chart.shadowRoot!.querySelector(".mark-line"));
  });
});
