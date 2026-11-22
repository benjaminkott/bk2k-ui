import { render } from "lit";
import { afterEach, describe, expect, it } from "vitest";
import { SIZES, controlRow } from "./stories/consistency.js";
import { settled } from "./test-utils.js";

afterEach(() => (document.body.innerHTML = ""));

/** The visible box of a control: its inner control part, else the host. */
function box(el: Element) {
  const inner = el.shadowRoot?.querySelector("[part=box], [part=control], [part=group]");
  return (inner ?? el).getBoundingClientRect();
}

describe("consistency: controls composed in one row", () => {
  for (const size of SIZES) {
    it(`every ${size} control has the --bk-control-${size} height and sits on one line`, async () => {
      const host = document.createElement("div");
      host.style.width = "1600px"; // one line, so tops are comparable
      document.body.append(host);
      render(controlRow(size), host);
      await settled();
      const expected = parseFloat(getComputedStyle(document.documentElement).getPropertyValue(`--bk-control-${size}`)) ||
        { sm: 28, md: 36, lg: 44 }[size];
      const controls = [...host.querySelectorAll("bk-input, bk-select, bk-date-picker, bk-segmented, bk-button, bk-icon-button")];
      const rows = controls.map((el) => ({ tag: el.localName, h: Math.round(box(el).height), top: Math.round(box(el).top) }));
      expect(rows.map((r) => `${r.tag}:${r.h}`)).toEqual(rows.map((r) => `${r.tag}:${Math.round(expected)}`));
      expect(new Set(rows.map((r) => r.top)).size).toBe(1);
    });

    it(`the text of every ${size} control sits on one line, the icons beside it centred on it`, async () => {
      const host = document.createElement("div");
      host.style.width = "1600px";
      document.body.append(host);
      render(controlRow(size), host);
      await settled();
      const textMid = (el: Element) => {
        const r = document.createRange();
        r.selectNodeContents(el);
        const t = [...r.getClientRects()].find((x) => x.width > 0)!;
        return t.top + t.height / 2;
      };
      const button = host.querySelector("bk-button")!;
      const mids = [textMid(button), textMid(host.querySelector("bk-segment")!)];
      const icon = button.shadowRoot!.querySelector("bk-icon")!.getBoundingClientRect();
      mids.push(icon.top + icon.height / 2);
      expect(Math.max(...mids) - Math.min(...mids)).toBeLessThanOrEqual(1);
    });

    it(`every icon in a ${size} control has the --bk-control-icon-${size} size`, async () => {
      const host = document.createElement("div");
      host.style.width = "1600px";
      document.body.append(host);
      render(controlRow(size), host);
      await settled();
      const probe = document.createElement("div");
      probe.style.width = `var(--bk-control-icon-${size})`;
      document.body.append(probe);
      const expected = Math.round(probe.getBoundingClientRect().width);
      const controls = [...host.querySelectorAll("bk-input, bk-select, bk-date-picker, bk-segmented, bk-button, bk-icon-button")];
      const icons = controls.flatMap((el) => [...el.querySelectorAll("bk-icon"), ...el.shadowRoot!.querySelectorAll("bk-icon")]
        .filter((i) => i.getBoundingClientRect().width > 0)
        .map((i) => `${el.localName}:${Math.round(i.getBoundingClientRect().width)}`));
      expect(icons.length).toBeGreaterThan(5);
      expect(icons).toEqual(icons.map((i) => `${i.split(":")[0]}:${expected}`));
    });
  }
});
