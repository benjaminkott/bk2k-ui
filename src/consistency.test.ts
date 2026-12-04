import { render } from "lit";
import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
// The icons that the tests name as an app would: the whole set.
import "./icons/core.js";
import { SIZES, controlRow } from "./stories/consistency.js";
import "./components/bk-input-number.js";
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
      const controls = [...host.querySelectorAll("bk-input-text, bk-select, bk-input-date, bk-segmented, bk-button")];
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
      const mids = [textMid(button), textMid(host.querySelector("bk-segmented-item")!)];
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
      const controls = [...host.querySelectorAll("bk-input-text, bk-select, bk-input-date, bk-segmented, bk-button")];
      const icons = controls.flatMap((el) => [...el.querySelectorAll("bk-icon"), ...el.shadowRoot!.querySelectorAll("bk-icon")]
        .filter((i) => i.getBoundingClientRect().width > 0)
        .map((i) => `${el.localName}:${Math.round(i.getBoundingClientRect().width)}`));
      expect(icons.length).toBeGreaterThan(5);
      expect(icons).toEqual(icons.map((i) => `${i.split(":")[0]}:${expected}`));
    });

    it(`every ${size} control with a frame has the border colour of the text field`, async () => {
      const host = document.createElement("div");
      host.style.width = "1600px";
      // No transitions: a border that is still fading in has a colour between two values.
      host.style.setProperty("--bk-motion", "0");
      host.dataset.bkScope = "";
      document.body.append(host);
      render(controlRow(size), host);
      // The pointer of an earlier test can rest on a control: a hovered field has a stronger border.
      await userEvent.hover(document.body, { position: { x: 1, y: 1 } });
      await settled();
      const frame = (el: Element) => {
        const inner = el.shadowRoot?.querySelector("[part=box], [part=control], [part=group]") ?? el;
        return getComputedStyle(inner).borderTopColor;
      };
      // The solid button has no frame; every other control in the row frames itself like a field.
      const controls = [...host.querySelectorAll("bk-input-text, bk-select, bk-input-date, bk-segmented, bk-button:not([variant=solid])")];
      const field = frame(controls[0]);
      expect(field).not.toBe("rgba(0, 0, 0, 0)");
      expect(controls.map((el) => `${el.localName}:${frame(el)}`)).toEqual(controls.map((el) => `${el.localName}:${field}`));
    });
  }
});

describe("consistency: buttons inside a field", () => {
  const fields = (size: string) => `
    <bk-input-date size="${size}" aria-label="Date" value="2026-11-03"></bk-input-date>
    <bk-input-text size="${size}" aria-label="Name" value="Alex" clearable></bk-input-text>
    <bk-input-text size="${size}" aria-label="Password" type="password" value="secret"></bk-input-text>
    <bk-input-number size="${size}" aria-label="Count" value="3"></bk-input-number>`;
  for (const size of SIZES) {
    for (const radius of ["", "--bk-radius-scale: 3"]) {
      it(`every button inside a ${size} field has the same gap on every side and a concentric corner${radius ? " (round look)" : ""}`, async () => {
        const host = document.createElement("div");
        host.setAttribute("style", radius);
        host.innerHTML = fields(size);
        document.body.append(host);
        await settled();
        const rows: string[] = [];
        const expected: string[] = [];
        for (const field of host.children) {
          const box = field.shadowRoot!.querySelector<HTMLElement>("[part=box]")!;
          const b = box.getBoundingClientRect();
          const cs = getComputedStyle(box);
          const bw = parseFloat(cs.borderTopWidth);
          const outer = parseFloat(cs.borderTopRightRadius);
          const buttons = [...box.querySelectorAll<HTMLElement>("button")].filter((el) => el.getBoundingClientRect().width > 0);
          expect(buttons.length, field.localName).toBeGreaterThan(0);
          const last = buttons.at(-1)!.getBoundingClientRect();
          const top = Math.round(last.top - b.top - bw);
          const bottom = Math.round(b.bottom - last.bottom - bw);
          const end = Math.round(b.right - last.right - bw);
          rows.push(`${field.localName}: gaps ${top} ${bottom} ${end}, radius ${Math.round(parseFloat(getComputedStyle(buttons.at(-1)!).borderTopRightRadius))}`);
          expected.push(`${field.localName}: gaps ${top} ${top} ${top}, radius ${Math.round(Math.max(0, outer - bw - top))}`);
        }
        expect(rows).toEqual(expected);
      });
    }
  }
});

describe("consistency: a segmented control keeps the inset of a field", () => {
  for (const size of SIZES) {
    it(`the selected ${size} segment has the gap of the calendar button in a ${size} date field`, async () => {
      const host = document.createElement("div");
      host.innerHTML = `<bk-input-date size="${size}" aria-label="Date" value="2026-11-03"></bk-input-date>
        <bk-segmented size="${size}" aria-label="View" value="grid"><bk-segmented-item value="grid">Grid</bk-segmented-item><bk-segmented-item value="list">List</bk-segmented-item></bk-segmented>`;
      document.body.append(host);
      await settled();
      await new Promise((r) => setTimeout(r, 50));
      const gap = (outer: Element, inner: Element) => {
        const o = outer.getBoundingClientRect(), i = inner.getBoundingClientRect();
        const bw = parseFloat(getComputedStyle(outer).borderTopWidth);
        return [Math.round(i.top - o.top - bw), Math.round(o.bottom - i.bottom - bw)];
      };
      const date = host.querySelector("bk-input-date")!.shadowRoot!;
      const seg = host.querySelector("bk-segmented")!.shadowRoot!;
      const field = gap(date.querySelector("[part=box]")!, date.querySelector("[part=trigger]")!);
      const track = gap(seg.querySelector(".group")!, seg.querySelector(".thumb")!);
      expect(track).toEqual(field);
    });
  }
});
