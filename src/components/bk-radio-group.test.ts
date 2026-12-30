import { afterEach, describe, expect, it } from "vitest";
import "./bk-radio-group.js";
import type { BkRadio } from "./bk-radio.js";
import type { BkRadioGroup } from "./bk-radio-group.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  await Promise.all([...host.querySelectorAll("*")].map((el) => (el as unknown as { updateComplete?: Promise<unknown> }).updateComplete));
  return host.firstElementChild as T;
}
const radios = (el: Element) => [...el.querySelectorAll<BkRadio>("bk-radio")];
const internals = (el: Element) => (el as unknown as { internals: ElementInternals }).internals;
async function key(el: BkRadioGroup, target: Element, k: string) {
  target.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, composed: true, cancelable: true }));
  await el.updateComplete;
}

const group = (attrs = "") => `<bk-radio-group ${attrs}>
  <bk-radio value="a">A</bk-radio><bk-radio value="b">B</bk-radio><bk-radio value="c" disabled>C</bk-radio><bk-radio value="d">D</bk-radio>
</bk-radio-group>`;

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-radio-group", () => {
  it("readonly keeps the choice at full strength, says so, and takes no new one", async () => {
    document.body.innerHTML = `<bk-radio-group label="Plan" value="a" readonly><bk-radio value="a">A</bk-radio><bk-radio value="b">B</bk-radio></bk-radio-group>`;
    const g = document.querySelector("bk-radio-group")!;
    await g.updateComplete;
    const [a, b] = [...g.querySelectorAll("bk-radio")];
    await Promise.all([a, b].map((r) => (r as unknown as { updateComplete: Promise<unknown> }).updateComplete));
    let changes = 0;
    g.addEventListener("change", () => changes++);
    (b as HTMLElement).click();
    b.dispatchEvent(new KeyboardEvent("keydown", { key: " ", bubbles: true, composed: true, cancelable: true }));
    await g.updateComplete;
    expect(g.value).toBe("a");
    expect(changes).toBe(0);
    expect(getComputedStyle(b).opacity).toBe("1");
  });

  it("is a radiogroup of radios with a roving tabindex", async () => {
    const el = await mount<BkRadioGroup>(group(`value="b" label="Mode"`));
    const r = radios(el);
    expect(internals(el).role).toBe("radiogroup");
    expect(internals(el).ariaLabel).toBe("Mode");
    expect(r.map((x) => internals(x).role)).toEqual(["radio", "radio", "radio", "radio"]);
    expect(r.map((x) => internals(x).ariaChecked)).toEqual(["false", "true", "false", "false"]);
    expect(r.map((x) => x.tabIndex)).toEqual([-1, 0, -1, -1]);
    expect(internals(r[2]).ariaDisabled).toBe("true");
  });

  it("without a value, Tab enters at the first enabled radio", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group><bk-radio value="x" disabled>X</bk-radio><bk-radio value="y">Y</bk-radio></bk-radio-group>`);
    expect(el.value).toBe("");
    expect(radios(el).map((x) => x.tabIndex)).toEqual([-1, 0]);
  });

  it("takes the initial value from a checked radio", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group><bk-radio value="x">X</bk-radio><bk-radio value="y" checked>Y</bk-radio></bk-radio-group>`);
    expect(el.value).toBe("y");
    expect(radios(el).map((x) => x.tabIndex)).toEqual([-1, 0]);
  });

  it("arrow keys move and select, wrap and skip disabled radios; Space selects", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    const r = radios(el);
    const events: string[] = [];
    el.addEventListener("input", () => events.push(`input:${el.value}`));
    el.addEventListener("change", (e) => events.push(`change:${el.value}:${e.bubbles && !e.composed}`));
    r[0].focus();
    await key(el, r[0], "ArrowDown");
    expect(el.value).toBe("b");
    expect(document.activeElement).toBe(r[1]);
    await key(el, r[1], "ArrowRight"); // skips disabled
    expect(el.value).toBe("d");
    expect(document.activeElement).toBe(r[3]);
    await key(el, r[3], "ArrowDown"); // wraps
    expect(el.value).toBe("a");
    await key(el, r[0], "ArrowLeft"); // wraps backwards
    expect(el.value).toBe("d");
    await key(el, r[3], "ArrowUp");
    expect(el.value).toBe("b");
    expect(events).toEqual(["input:b", "change:b:true", "input:d", "change:d:true", "input:a", "change:a:true", "input:d", "change:d:true", "input:b", "change:b:true"]);
    expect(r.map((x) => x.tabIndex)).toEqual([-1, 0, -1, -1]);

    const empty = await mount<BkRadioGroup>(`<bk-radio-group><bk-radio value="x">X</bk-radio></bk-radio-group>`);
    await key(empty, radios(empty)[0], " ");
    expect(empty.value).toBe("x");
  });

  it("Space on the checked radio fires nothing", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    let changes = 0;
    el.addEventListener("change", () => changes++);
    await key(el, radios(el)[0], " ");
    expect(changes).toBe(0);
  });

  it("click selects; disabled radios and groups ignore clicks", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    const r = radios(el);
    let changes = 0;
    el.addEventListener("change", () => changes++);
    r[2].click();
    await el.updateComplete;
    expect(el.value).toBe("a");
    r[1].click();
    await el.updateComplete;
    expect(el.value).toBe("b");
    expect(r[1].checked).toBe(true);
    expect(r[0].checked).toBe(false);
    expect(changes).toBe(1);
    el.disabled = true;
    await el.updateComplete;
    r[3].click();
    expect(el.value).toBe("b");
    expect(r.every((x) => x.tabIndex === -1)).toBe(true);
    expect(internals(el).ariaDisabled).toBe("true");
  });

  it("takes part in FormData and reset", async () => {
    const form = await mount<HTMLFormElement>(`<form>${group(`name="mode" value="a"`)}</form>`);
    const el = form.querySelector<BkRadioGroup>("bk-radio-group")!;
    expect(new FormData(form).get("mode")).toBe("a");
    radios(el)[1].click();
    await el.updateComplete;
    expect(new FormData(form).get("mode")).toBe("b");
    form.reset();
    await el.updateComplete;
    expect(el.value).toBe("a");
    expect(new FormData(form).get("mode")).toBe("a");
  });

  it("required is invalid until a radio is chosen", async () => {
    const form = await mount<HTMLFormElement>(`<form>${group(`name="mode" required label="Mode"`)}</form>`);
    const el = form.querySelector<BkRadioGroup>("bk-radio-group")!;
    expect(new FormData(form).get("mode")).toBeNull();
    expect(el.checkValidity()).toBe(false);
    expect(el.validity.valueMissing).toBe(true);
    expect(internals(el).ariaRequired).toBe("true");
    el.reportValidity();
    await el.updateComplete;
    expect(el.invalid).toBe(true);
    expect(el.shadowRoot!.querySelector("[part=error]")).not.toBeNull();
    radios(el)[0].click();
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
    expect(el.invalid).toBe(false);
  });

  it("follows a disabled fieldset", async () => {
    const form = await mount<HTMLFormElement>(`<form><fieldset>${group(`name="m" value="a"`)}</fieldset></form>`);
    const el = form.querySelector<BkRadioGroup>("bk-radio-group")!;
    form.querySelector("fieldset")!.disabled = true;
    await el.updateComplete;
    expect(internals(el).ariaDisabled).toBe("true");
    expect(radios(el).every((x) => x.tabIndex === -1)).toBe(true);
    expect(new FormData(form).get("m")).toBeNull();
  });

  it("focus() goes to the checked radio; an outer label for focuses it too", async () => {
    const host = await mount<HTMLDivElement>(`<div><label for="g">Mode</label>${group(`id="g" value="d"`)}</div>`);
    const el = host.querySelector<BkRadioGroup>("bk-radio-group")!;
    el.focus();
    expect(document.activeElement).toBe(radios(el)[3]);
    (document.activeElement as HTMLElement).blur();
    host.querySelector("label")!.click();
    expect(document.activeElement).toBe(radios(el)[3]);
  });

  it("restores a saved state", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    (el as unknown as { formStateRestoreCallback(s: string): void }).formStateRestoreCallback("d");
    await el.updateComplete;
    expect(el.value).toBe("d");
    expect(radios(el)[3].checked).toBe(true);
  });

  it("description is the radio's description, not part of its name", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group variant="card"><bk-radio value="a" description="Second line">A</bk-radio></bk-radio-group>`);
    const r = radios(el)[0];
    expect(internals(r).ariaDescription).toBe("Second line");
    expect(r.shadowRoot!.querySelector("[part=description]")!.getAttribute("aria-hidden")).toBe("true");
    expect(internals(r).states.has("card")).toBe(true);
  });

  it("the radio circle matches the checkbox box", async () => {
    await import("./bk-checkbox.js");
    const host = await mount<HTMLDivElement>(`<div><bk-checkbox>C</bk-checkbox>${group()}</div>`);
    const box = host.querySelector("bk-checkbox")!.shadowRoot!.querySelector("[part=box]")!.getBoundingClientRect();
    const circle = radios(host)[0].shadowRoot!.querySelector("[part=control]")!.getBoundingClientRect();
    expect(circle.width).toBe(box.width);
    expect(circle.height).toBe(box.height);
    expect(radios(host)[0].getBoundingClientRect().height).toBeGreaterThanOrEqual(24);
  });

  it("horizontal cards that wrap keep the columns of a grid (time slots)", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group aria-label="Time" variant="card" orientation="horizontal">
      ${["09:00", "09:30", "10:00", "10:30", "11:00"].map((t) => `<bk-radio value="${t}">${t}</bk-radio>`).join("")}
    </bk-radio-group>`);
    el.style.width = "20rem";
    el.style.setProperty("--bk-radio-group-card-min-width", "6rem");
    await new Promise((r) => requestAnimationFrame(r));
    const boxes = radios(el).map((r) => r.getBoundingClientRect());
    // Three columns of the same width; the cards of the second row are in the first two columns.
    expect(boxes[3].top).toBeGreaterThan(boxes[0].top);
    expect(boxes[3].left).toBeCloseTo(boxes[0].left, 0);
    expect(boxes[4].left).toBeCloseTo(boxes[1].left, 0);
    expect(boxes[4].width).toBeCloseTo(boxes[1].width, 0);
    expect(boxes[0].width).toBeCloseTo(boxes[2].width, 0);
  });

  it("three cards side by side share the row", async () => {
    const el = await mount<BkRadioGroup>(`<bk-radio-group aria-label="Plan" variant="card" orientation="horizontal">
      <bk-radio value="a">A</bk-radio><bk-radio value="b">B</bk-radio><bk-radio value="c">C</bk-radio>
    </bk-radio-group>`);
    el.style.width = "60rem";
    await new Promise((r) => requestAnimationFrame(r));
    const boxes = radios(el).map((r) => r.getBoundingClientRect());
    expect(boxes[0].top).toBe(boxes[2].top);
    expect(boxes[2].right).toBeCloseTo(el.getBoundingClientRect().right, 0);
  });
});


it("selects, validates, submits and resets an empty-valued radio", async () => {
  const form = await mount<HTMLFormElement>(`<form><bk-radio-group label="Mode" name="mode" required value="other">
    <bk-radio value="">Default</bk-radio><bk-radio value="other">Other</bk-radio>
  </bk-radio-group></form>`);
  const g = form.querySelector("bk-radio-group")!;
  const [empty, other] = radios(g);
  empty.click();
  await g.updateComplete;
  await empty.updateComplete;
  expect(g.selected).toBe(empty);
  expect(empty.checked).toBe(true);
  expect(g.checkValidity()).toBe(true);
  expect(new FormData(form).get("mode")).toBe("");
  other.focus();
  await key(g, other, "ArrowUp");
  expect(g.selected).toBe(empty);
  form.reset();
  await g.updateComplete;
  expect(g.selected).toBe(other);
  expect(new FormData(form).get("mode")).toBe("other");
  g.value = "";
  await g.updateComplete;
  expect(g.selected).toBe(empty);
  expect(new FormData(form).get("mode")).toBe("");
});

describe("bk-radio-group choices", () => {
  describe("pictures", () => {
    const pic = `<img slot="media" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='30'/%3E">`;
    // Three columns and two rows: a b c / d e.
    const pictures = async (attrs = "", radio = "") => {
      const el = await mount<BkRadioGroup>(`<bk-radio-group aria-label="Room" variant="card" orientation="horizontal" ${attrs}
        style="width:330px;--bk-radio-group-card-min-width:100px;--bk-radio-group-gap-inline:10px;--bk-radio-media-ratio:1">
        ${["a", "b", "c", "d", "e"].map((v) => `<bk-radio value="${v}" ${v === radio ? "disabled" : ""}>${pic}${v}</bk-radio>`).join("")}</bk-radio-group>`);
      await settle();
      await Promise.all([el, ...radios(el)].map((x) => x.updateComplete));
      return el;
    };
    const rect = (el: Element) => el.getBoundingClientRect();
    const inner = (el: Element, sel: string) => el.shadowRoot!.querySelector<HTMLElement>(sel)!;

    it("is a grid of columns of the same width, with the picture from edge to edge above the words", async () => {
      const el = await pictures(`value="b"`);
      const r = radios(el);
      expect(r.map((x) => Math.round(rect(x).width))).toEqual([103, 103, 103, 103, 103].map(() => Math.round(rect(r[0]).width)));
      expect(rect(r[3]).left).toBe(rect(r[0]).left);
      expect(rect(r[3]).top).toBeGreaterThan(rect(r[0]).top);
      const card = rect(inner(r[0], ".base"));
      const media = rect(inner(r[0], ".media"));
      expect(media.width).toBe(card.width - 2);
      expect(media.height).toBeCloseTo(media.width, 0);
      expect(rect(inner(r[0], "[part=label]")).top).toBeGreaterThan(media.bottom);
      // The control is on the picture; only the chosen card has the second line of the frame.
      expect(rect(inner(r[0], ".control")).right).toBeLessThan(media.right);
      expect(rect(inner(r[0], ".control")).bottom).toBeLessThan(media.bottom);
      expect(getComputedStyle(inner(r[1], ".base"), "::after").content).toBe('""');
      expect(getComputedStyle(inner(r[0], ".base"), "::after").content).toBe("none");
    });

    it("the arrow keys move in two directions and wrap", async () => {
      const el = await pictures(`value="b"`);
      const at = (v: string) => radios(el).find((x) => x.value === v)!;
      for (const [k, to] of [["ArrowDown", "e"], ["ArrowDown", "b"], ["ArrowRight", "c"], ["ArrowDown", "e"], ["ArrowUp", "b"], ["ArrowLeft", "a"], ["ArrowLeft", "e"]]) {
        await key(el, at(el.value), k);
        expect(el.value, k).toBe(to);
        expect(document.activeElement).toBe(at(to));
      }
    });

    it("the arrow keys skip a disabled picture and follow the writing direction", async () => {
      const el = await pictures(`value="b" dir="rtl"`, "e");
      await key(el, radios(el)[1], "ArrowDown");
      expect(el.value).toBe("d");
      await key(el, radios(el)[3], "ArrowRight");
      expect(el.value).toBe("c");
    });

    it("in one row, up and down go to the radio before and after", async () => {
      const el = await pictures(`value="a"`);
      el.style.width = "800px";
      await key(el, radios(el)[0], "ArrowDown");
      expect(el.value).toBe("b");
      await key(el, radios(el)[1], "ArrowUp");
      expect(el.value).toBe("a");
    });

    it("a card with only a picture has no row of words, and a text hides the picture from assistive technology", async () => {
      const el = await mount<BkRadioGroup>(`<bk-radio-group variant="card"><bk-radio value="a" aria-label="Sea">${pic}</bk-radio><bk-radio value="b">${pic}Loft</bk-radio></bk-radio-group>`);
      await settle();
      await Promise.all(radios(el).map((x) => x.updateComplete));
      const [only, both] = radios(el);
      expect(getComputedStyle(inner(only, ".words")).display).toBe("none");
      expect(inner(only, ".media").hasAttribute("aria-hidden")).toBe(false);
      expect(inner(both, ".media").getAttribute("aria-hidden")).toBe("true");
    });

    it("a picture shows only in a card, and a card without a picture keeps its row", async () => {
      const el = await mount<BkRadioGroup>(`<bk-radio-group><bk-radio value="a">${pic}A</bk-radio></bk-radio-group>`);
      await settle();
      expect(getComputedStyle(inner(radios(el)[0], ".media")).display).toBe("none");
      const card = await mount<BkRadioGroup>(`<bk-radio-group variant="card"><bk-radio value="a">A</bk-radio></bk-radio-group>`);
      const r = radios(card)[0];
      expect(getComputedStyle(inner(r, ".words")).display).toBe("contents");
      expect(getComputedStyle(inner(r, ".base")).flexDirection).toBe("row");
    });
  });

  it("click fires for the pointer and for Space, also on the checked radio, and not for an arrow key", async () => {
    const el = await mount<BkRadioGroup>(group(`value="a"`));
    const seen: string[] = [];
    el.addEventListener("click", (e) => { if ((e.target as Element).closest("bk-radio:not([disabled])")) seen.push(el.value); });
    const r = radios(el);
    r[0].click();
    await key(el, r[0], " ");
    expect(seen).toEqual(["a", "a"]);
    await key(el, r[0], "ArrowDown");
    expect(el.value).toBe("b");
    expect(seen).toEqual(["a", "a"]);
    r[2].click();
    r[3].click();
    expect(seen).toEqual(["a", "a", "d"]);
  });

  describe("activation=manual", () => {
    it("the arrow keys move the focus only; Enter, Space and a click choose, also the checked radio", async () => {
      const el = await mount<BkRadioGroup>(group(`value="a" activation="manual"`));
      const r = radios(el);
      const seen: string[] = [];
      el.addEventListener("click", () => seen.push(`click:${el.value}`));
      el.addEventListener("change", () => seen.push(`change:${el.value}`));
      r[0].focus();
      await key(el, r[0], "ArrowDown");
      expect(document.activeElement).toBe(r[1]);
      expect(el.value).toBe("a");
      expect(internals(r[1]).ariaChecked).toBe("false");
      expect(seen).toEqual([]);
      await key(el, r[1], "Enter");
      expect(el.value).toBe("b");
      await key(el, r[1], "Enter");
      await key(el, r[1], "ArrowDown"); // skips the disabled radio
      await key(el, r[3], " ");
      r[3].click();
      expect(seen).toEqual(["change:b", "click:b", "click:b", "change:d", "click:d", "click:d"]);
    });

    it("the focused radio is the Tab stop until the focus leaves the group", async () => {
      const el = await mount<BkRadioGroup>(group(`value="a" activation="manual"`));
      const r = radios(el);
      r[0].focus();
      await key(el, r[0], "ArrowDown");
      el.requestUpdate();
      await el.updateComplete;
      expect(r.map((x) => x.tabIndex)).toEqual([-1, 0, -1, -1]);
      r[1].blur();
      await el.updateComplete;
      expect(r.map((x) => x.tabIndex)).toEqual([0, -1, -1, -1]);
    });

    it("Enter does nothing in the automatic mode, and an Enter with a modifier key is for the app", async () => {
      const el = await mount<BkRadioGroup>(group(`value="a"`));
      await key(el, radios(el)[1], "Enter");
      expect(el.value).toBe("a");
      el.activation = "manual";
      radios(el)[1].dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", ctrlKey: true, bubbles: true, cancelable: true }));
      expect(el.value).toBe("a");
    });
  });

  describe("hide-control", () => {
    const pic = `<img slot="media" alt="" src="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='40' height='40'/%3E">`;
    const shown = (r: BkRadio) => getComputedStyle(r.shadowRoot!.querySelector("[part=control]")!).display !== "none";
    const line = (r: BkRadio) => { const s = getComputedStyle(r.shadowRoot!.querySelector(".base")!, "::after"); return s.content === "none" ? 0 : parseFloat(s.borderTopWidth); };

    it("a card has no circle, and its frame shows the choice by its width without a change of size", async () => {
      const el = await mount<BkRadioGroup>(`<bk-radio-group variant="card" hide-control value="a"><bk-radio value="a">A</bk-radio><bk-radio value="b">B</bk-radio></bk-radio-group>`);
      const [a, b] = radios(el);
      expect([shown(a), shown(b)]).toEqual([false, false]);
      expect([line(a), line(b)]).toEqual([2, 0]);
      expect(a.offsetHeight).toBe(b.offsetHeight);
    });

    it("a tile with only a picture is filled by it, with concentric corners", async () => {
      const el = await mount<BkRadioGroup>(`<bk-radio-group variant="card" orientation="horizontal" hide-control value="a"
        style="width: 200px; --bk-radio-media-ratio: 1; --bk-radio-group-card-min-width: 48px; --bk-radio-group-gap-inline: 8px; --bk-radio-card-radius: 10px">
        ${["a", "b", "c"].map((v) => `<bk-radio value="${v}" aria-label="${v}">${pic}</bk-radio>`).join("")}</bk-radio-group>`);
      await settle();
      await Promise.all(radios(el).map((x) => x.updateComplete));
      const [a] = radios(el);
      const img = a.querySelector("img")!.getBoundingClientRect();
      const card = a.getBoundingClientRect();
      expect([img.left - card.left, img.top - card.top, card.right - img.right, card.bottom - img.bottom].map(Math.round)).toEqual([1, 1, 1, 1]);
      expect(getComputedStyle(a.shadowRoot!.querySelector("[part=media]")!).borderEndEndRadius).toBe("9px");
      expect(getComputedStyle(a.shadowRoot!.querySelector(".base")!, "::after").borderTopLeftRadius).toBe("9px");
      expect(line(a)).toBe(2);
    });

    it("a radio that is not a card keeps its circle", async () => {
      const el = await mount<BkRadioGroup>(`<bk-radio-group hide-control value="a"><bk-radio value="a">A</bk-radio></bk-radio-group>`);
      expect(shown(radios(el)[0])).toBe(true);
    });
  });
});
