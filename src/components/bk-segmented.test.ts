import { afterEach, describe, expect, it } from "vitest";
// The icons that the tests name as an app would: the whole set.
import "../icons/core.js";
import "./bk-segmented.js";
import type { BkSegmentedItem } from "./bk-segmented-item.js";
import type { BkSegmented } from "./bk-segmented.js";

/** After the first frame: the thumb gets its place at the end of the frame, before paint. */
const painted = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r)));
const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const segs = (el: Element) => [...el.querySelectorAll<BkSegmentedItem>("bk-segmented-item")];
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
/** The inner boxes of the segments (the radios), after the segments rendered the state of the group. */
async function boxes(el: Element) {
  await Promise.all(segs(el).map((s) => s.updateComplete));
  return segs(el).map((s) => s.shadowRoot!.querySelector<HTMLElement>(".item")!);
}
const tabStops = async (el: Element) => (await boxes(el)).map((b) => b.tabIndex);
async function key(el: BkSegmented, target: Element, k: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await el.updateComplete;
}

const group = (attrs = "") => `<bk-segmented ${attrs}>
  <bk-segmented-item value="a">A</bk-segmented-item><bk-segmented-item value="b">B</bk-segmented-item><bk-segmented-item value="c" disabled>C</bk-segmented-item><bk-segmented-item value="d">D</bk-segmented-item>
</bk-segmented>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-segmented", () => {
  it("block: segments that do not fit go to a new row and do not overlap", async () => {
    const items = ["Portrait", "Square", "Landscape", "Wide", "Story", "Banner"]
      .map((t) => `<bk-segmented-item value="${t}" icon="image">${t}</bk-segmented-item>`).join("");
    for (const [width, rows] of [[358, 2], [1200, 1]]) {
      const host = await mount<HTMLElement>(`<div><bk-segmented block value="Square">${items}</bk-segmented></div>`);
      host.style.width = `${width}px`;
      const el = host.firstElementChild as BkSegmented;
      await painted();
      const track = el.shadowRoot!.querySelector(".group")!.getBoundingClientRect();
      const rects = (await boxes(el)).map((b) => b.getBoundingClientRect());
      expect(track.width).toBeCloseTo(width, 0);
      const tops = new Set(rects.map((r) => r.top));
      rows === 1 ? expect(tops.size).toBe(1) : expect(tops.size).toBeGreaterThanOrEqual(rows);
      rects.forEach((r, i) => {
        expect(r.right).toBeLessThanOrEqual(track.right);
        const next = rects[i + 1];
        if (next && next.top === r.top) expect(next.left).toBeGreaterThanOrEqual(r.right);
      });
    }
  });

  it("is a radiogroup of radios with a roving tabindex", async () => {
    const el = await mount<BkSegmented>(group(`value="b" label="Mode"`));
    const b = await boxes(el);
    expect(internals(el).role).toBe("radiogroup");
    expect(internals(el).ariaLabel).toBe("Mode");
    expect(b.map((x) => x.getAttribute("role"))).toEqual(["radio", "radio", "radio", "radio"]);
    expect(b.map((x) => x.getAttribute("aria-checked"))).toEqual(["false", "true", "false", "false"]);
    expect(b.map((x) => x.tabIndex)).toEqual([-1, 0, -1, -1]);
    expect(b[2].getAttribute("aria-disabled")).toBe("true");
  });

  it("writes no attributes on the segments that the app rendered (server rendering)", async () => {
    const el = await mount<BkSegmented>(group(`value="b" label="Mode"`));
    await boxes(el);
    const s = segs(el);
    expect(s.map((x) => x.getAttributeNames().join(" "))).toEqual(["value", "value", "value disabled", "value"]);
    expect(el.getAttributeNames()).toEqual(["value", "label"]);
    expect(internals(s[1]).states.has("checked")).toBe(true);
    expect(internals(s[0]).states.has("checked")).toBe(false);
  });

  it("without a value, Tab enters at the first enabled segment", async () => {
    const el = await mount<BkSegmented>(`<bk-segmented><bk-segmented-item value="x" disabled>X</bk-segmented-item><bk-segmented-item value="y">Y</bk-segmented-item></bk-segmented>`);
    expect(el.value).toBe("");
    expect(await tabStops(el)).toEqual([-1, 0]);
  });

  it("in right-to-left, Left moves to the next segment and Right to the previous", async () => {
    const el = await mount<BkSegmented>(group(`value="a" dir="rtl"`));
    const s = segs(el);
    s[0].focus();
    await key(el, s[0], "ArrowLeft");
    expect(el.value).toBe("b");
    await key(el, s[1], "ArrowRight");
    expect(el.value).toBe("a");
  });

  it("arrow keys move and select, wrap and skip disabled; Space selects", async () => {
    const el = await mount<BkSegmented>(group(`value="a"`));
    const s = segs(el);
    const events: string[] = [];
    el.addEventListener("input", () => events.push(`input:${el.value}`));
    el.addEventListener("change", () => events.push(`change:${el.value}`));
    s[0].focus();
    await key(el, s[0], "ArrowRight");
    expect(el.value).toBe("b");
    expect(document.activeElement).toBe(s[1]);
    await key(el, s[1], "ArrowDown"); // skips disabled
    expect(el.value).toBe("d");
    await key(el, s[3], "ArrowRight"); // wraps
    expect(el.value).toBe("a");
    await key(el, s[0], "ArrowUp"); // wraps backwards
    expect(el.value).toBe("d");
    expect(events).toEqual(["input:b", "change:b", "input:d", "change:d", "input:a", "change:a", "input:d", "change:d"]);
    expect(await tabStops(el)).toEqual([-1, -1, -1, 0]);

    const empty = await mount<BkSegmented>(`<bk-segmented><bk-segmented-item value="x">X</bk-segmented-item></bk-segmented>`);
    await key(empty, segs(empty)[0], " ");
    expect(empty.value).toBe("x");
  });

  it("click selects; disabled segments and groups ignore clicks", async () => {
    const el = await mount<BkSegmented>(group(`value="a"`));
    const s = segs(el);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    s[2].click();
    await el.updateComplete;
    expect(el.value).toBe("a");
    s[1].click();
    await el.updateComplete;
    expect(el.value).toBe("b");
    expect(s[1].checked).toBe(true);
    expect(changes).toBe(1);
    el.disabled = true;
    await el.updateComplete;
    s[3].click();
    expect(el.value).toBe("b");
    expect((await tabStops(el)).every((t) => t === -1)).toBe(true);
  });

  it("takes part in FormData, validity and reset", async () => {
    const form = await mount<HTMLFormElement>(`<form>${group(`name="mode" value="a"`)}</form>`);
    const el = form.querySelector<BkSegmented>("bk-segmented")!;
    expect(new FormData(form).get("mode")).toBe("a");
    segs(el)[1].click();
    await el.updateComplete;
    expect(new FormData(form).get("mode")).toBe("b");
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("a");
    expect(new FormData(form).get("mode")).toBe("a");
  });

  it("required is invalid until a segment is chosen", async () => {
    const form = await mount<HTMLFormElement>(`<form>${group(`name="mode" required`)}</form>`);
    const el = form.querySelector<BkSegmented>("bk-segmented")!;
    expect(new FormData(form).get("mode")).toBeNull();
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    segs(el)[0].click();
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it("follows a disabled fieldset", async () => {
    const form = await mount<HTMLFormElement>(`<form><fieldset>${group(`name="m" value="a"`)}</fieldset></form>`);
    const el = form.querySelector<BkSegmented>("bk-segmented")!;
    form.querySelector("fieldset")!.disabled = true;
    await el.updateComplete;
    expect(internals(el).ariaDisabled).toBe("true");
    expect((await tabStops(el)).every((t) => t === -1)).toBe(true);
  });

  it("focus() goes to the selected segment", async () => {
    const el = await mount<BkSegmented>(group(`value="d"`));
    el.focus();
    expect(document.activeElement).toBe(segs(el)[3]);
  });

  it("names icon-only segments with label and moves the thumb under the selection", async () => {
    const el = await mount<BkSegmented>(`<bk-segmented value="b"><bk-segmented-item value="a" icon="edit" label="Edit"></bk-segmented-item><bk-segmented-item value="b" icon="link" label="Share"></bk-segmented-item></bk-segmented>`);
    const s = segs(el);
    expect(s[0].hasAttribute("aria-label")).toBe(false);
    expect((await boxes(el))[0].getAttribute("aria-label")).toBe("Edit");
    await painted();
    const thumb = el.shadowRoot!.querySelector<HTMLElement>("[part=thumb]")!;
    expect(Math.round(thumb.getBoundingClientRect().left)).toBe(Math.round(s[1].getBoundingClientRect().left));
    expect(Math.round(thumb.getBoundingClientRect().width)).toBe(Math.round(s[1].getBoundingClientRect().width));
  });
});

describe("bk-segmented additions", () => {
  it("count renders a badge", async () => {
    const el = await mount<BkSegmented>(`<bk-segmented value="a"><bk-segmented-item value="a" count="12">Open</bk-segmented-item><bk-segmented-item value="b">Closed</bk-segmented-item></bk-segmented>`);
    const s = segs(el);
    expect(s[0].shadowRoot!.querySelector("[part=count]")!.textContent).toBe("12");
    expect(s[1].shadowRoot!.querySelector("[part=count]")).toBeNull();
  });

  it("href segments are links in a navigation with aria-current", async () => {
    const el = await mount<BkSegmented>(`<bk-segmented value="b" label="View">
      <bk-segmented-item value="a" href="#a">A</bk-segmented-item><bk-segmented-item value="b" href="#b">B</bk-segmented-item><bk-segmented-item value="c" href="#c" disabled>C</bk-segmented-item>
    </bk-segmented>`);
    const s = segs(el);
    expect(internals(el).role).toBe("navigation");
    expect(s.map((x) => x.getAttribute("role"))).toEqual([null, null, null]);
    expect(s.map((x) => x.hasAttribute("tabindex"))).toEqual([false, false, false]);
    const links = s.map((x) => x.shadowRoot!.querySelector("a")!);
    expect(links.map((a) => a.getAttribute("aria-current"))).toEqual([null, "page", null]);
    expect(links[2].hasAttribute("href")).toBe(false);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    el.addEventListener("click", (e) => e.preventDefault(), { once: true });
    links[0].click();
    await el.updateComplete;
    await s[0].updateComplete;
    expect(el.value).toBe("a");
    expect(changes).toBe(1);
    expect(links[0].getAttribute("aria-current")).toBe("page");
    s[1].focus();
    expect(s[1].shadowRoot!.activeElement).toBe(links[1]);
  });

  it("wrap breaks segments into rows and the thumb follows to the second row", async () => {
    const el = await mount<BkSegmented>(`<div style="width: 200px"><bk-segmented wrap value="f">
      <bk-segmented-item value="a">Alpha one</bk-segmented-item><bk-segmented-item value="b">Bravo two</bk-segmented-item><bk-segmented-item value="c">Charlie</bk-segmented-item>
      <bk-segmented-item value="d">Delta four</bk-segmented-item><bk-segmented-item value="f">Foxtrot</bk-segmented-item>
    </bk-segmented></div>`);
    const group = el.querySelector("bk-segmented")!;
    const s = segs(group);
    await painted();
    const tops = new Set(s.map((x) => Math.round(x.getBoundingClientRect().top)));
    expect(tops.size).toBeGreaterThan(1);
    const thumb = group.shadowRoot!.querySelector<HTMLElement>("[part=thumb]")!;
    const last = s[4].getBoundingClientRect();
    expect(Math.round(thumb.getBoundingClientRect().top)).toBe(Math.round(last.top));
    expect(Math.round(thumb.getBoundingClientRect().left)).toBe(Math.round(last.left));
  });
  it("places the thumb under the selected segment inside a scaled container", async () => {
    const el = await mount<HTMLElement>(`<div style="transform: scale(0.5); transform-origin: 0 0"><bk-segmented value="b">
      <bk-segmented-item value="a">Alpha</bk-segmented-item><bk-segmented-item value="b">Bravo with a longer label</bk-segmented-item>
    </bk-segmented></div>`);
    const group = el.querySelector("bk-segmented")!;
    await painted();
    const thumb = group.shadowRoot!.querySelector<HTMLElement>("[part=thumb]")!;
    const b = segs(group)[1].getBoundingClientRect(), t = thumb.getBoundingClientRect();
    expect(Math.round(t.width)).toBe(Math.round(b.width));
    expect(Math.round(t.left)).toBe(Math.round(b.left));
  });
  it("places the thumb right inside a container scaled unevenly", async () => {
    const el = await mount<HTMLElement>(`<div style="transform: scale(0.5, 2); transform-origin: 0 0"><bk-segmented value="b">
      <bk-segmented-item value="a">Alpha</bk-segmented-item><bk-segmented-item value="b">Bravo</bk-segmented-item>
    </bk-segmented></div>`);
    const group = el.querySelector("bk-segmented")!;
    await painted();
    const thumb = group.shadowRoot!.querySelector<HTMLElement>("[part=thumb]")!;
    const b = segs(group)[1].getBoundingClientRect(), t = thumb.getBoundingClientRect();
    for (const k of ["left", "top", "width", "height"] as const) expect(Math.abs(t[k] - b[k])).toBeLessThan(1.5);
  });
});

describe("bk-segmented: a segment with an empty value", () => {
  it("is checked by the empty value; segments without a value attribute are not", async () => {
    const el = await mount<BkSegmented>(`<bk-segmented label="Effort" value=""><bk-segmented-item value="">Default</bk-segmented-item><bk-segmented-item value="high">High</bk-segmented-item></bk-segmented>`);
    expect(el.selected).toBe(segs(el)[0]);
    expect(segs(el).map((s) => s.checked)).toEqual([true, false]);
    const links = await mount<BkSegmented>(`<bk-segmented label="Pages"><bk-segmented-item href="#a">A</bk-segmented-item><bk-segmented-item href="#b">B</bk-segmented-item></bk-segmented>`);
    expect(links.selected).toBeUndefined();
  });
});

describe("bk-segmented-item collapse", () => {
  it("folds to its start content and count in a narrow container; the label stays the name and the tooltip", async () => {
    const wrap = document.createElement("div");
    wrap.style.cssText = "container-type: inline-size; width: 900px";
    wrap.innerHTML = `<bk-segmented value="a" aria-label="Filter"><bk-segmented-item value="a">All</bk-segmented-item>
      <bk-segmented-item value="b" count="2" collapse><span slot="start">•</span>Needs you</bk-segmented-item></bk-segmented>`;
    document.body.append(wrap);
    await settle();
    const [all, you] = [...wrap.querySelectorAll<BkSegmentedItem>("bk-segmented-item")];
    await you.updateComplete;
    const label = (s: BkSegmentedItem) => s.shadowRoot!.querySelector(".label")!;
    expect(getComputedStyle(label(you)).position).not.toBe("absolute");
    wrap.style.width = "500px";
    await settle();
    expect(getComputedStyle(label(you)).position).toBe("absolute");
    expect(getComputedStyle(label(all)).position).not.toBe("absolute"); // no collapse: stays
    expect(you.shadowRoot!.querySelector("[part=base]")!.getAttribute("title")).toBe("Needs you");
    expect(you.textContent).toContain("Needs you");
    wrap.remove();
  });
});

describe("bk-segmented: the thumb stands out from the track", () => {
  /** Relative luminance (WCAG) of a CSS colour, read through a canvas. */
  const luminance = (colour: string) => {
    const g = document.createElement("canvas").getContext("2d")!;
    g.fillStyle = colour;
    g.fillRect(0, 0, 1, 1);
    const [r, gr, b] = [...g.getImageData(0, 0, 1, 1).data].slice(0, 3).map((v) => {
      const c = v / 255;
      return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * gr + 0.0722 * b;
  };
  const ratio = (a: number, b: number) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

  // The fill alone sets the thumb apart. In the light theme the border and the shadow add to it, so a smaller step is enough.
  for (const [theme, min] of [["light", 1.2], ["dark", 1.25]] as const) {
    it(`in the ${theme} theme`, async () => {
      const el = await mount<BkSegmented>(`<div data-theme="${theme}">${group('value="a"')}</div>`).then((d) => d.querySelector("bk-segmented")!);
      await new Promise((r) => setTimeout(r, 50));
      const track = getComputedStyle(el.shadowRoot!.querySelector(".group")!).backgroundColor;
      const thumb = getComputedStyle(el.shadowRoot!.querySelector(".thumb")!).backgroundColor;
      // The selected segment reads as a raised tile in the well of the track.
      const r = ratio(luminance(track), luminance(thumb));
      expect(r, `ratio ${r.toFixed(2)}`).toBeGreaterThanOrEqual(min);
    });
  }
});
