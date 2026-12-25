import { afterEach, describe, expect, it } from "vitest";
import "../icons/core.js";
import "./bk-card.js";
import "./bk-dialog.js";
import "./bk-drawer.js";
import "./bk-meter.js";
import "./bk-pane.js";
import "./bk-panel.js";
import "./bk-progress.js";

describe("footer region", () => {
  afterEach(() => (document.body.innerHTML = ""));

  it.each(["bk-card", "bk-panel", "bk-pane", "bk-dialog", "bk-drawer"])("in %s, a bar of progress or a meter fills the row, a ring does not", async (tag) => {
    document.body.innerHTML = `<${tag} style="inline-size: 320px">Content
      <bk-progress slot="footer" value="40" label="Checked"></bk-progress><bk-meter slot="footer" value="0.4" label="Disk"></bk-meter>
      <bk-progress slot="footer" variant="ring" value="40" label="Checked"></bk-progress><bk-meter slot="footer" variant="ring" value="0.4" label="Disk"></bk-meter></${tag}>`;
    const el = document.body.firstElementChild as HTMLElement & { updateComplete: Promise<boolean>; show?: () => void };
    await el.updateComplete;
    el.show?.();
    await new Promise(requestAnimationFrame);
    await el.updateComplete;
    const footer = el.shadowRoot!.querySelector<HTMLElement>(".footer")!;
    const style = getComputedStyle(footer);
    const room = footer.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd);
    const widths = [...el.querySelectorAll<HTMLElement>("[slot=footer]")].map((c) => c.offsetWidth);
    expect(room).toBeGreaterThan(100);
    expect(widths[0]).toBeCloseTo(room, -0.5);
    expect(widths[1]).toBeCloseTo(room, -0.5);
    expect(widths[2]).toBeLessThan(room / 2);
    expect(widths[3]).toBeLessThan(room / 2);
  });
});
