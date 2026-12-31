import { afterEach, describe, expect, it } from "vitest";
import { userEvent } from "vitest/browser";
import "./bk-listbox-columns.js";
import "./bk-select-cascade.js";
import type { BkListboxColumns } from "./bk-listbox-columns.js";
import type { BkSelectCascade } from "./bk-select-cascade.js";

const settle = () => new Promise((r) => setTimeout(r, 0));
async function mount<T extends HTMLElement>(markup: string, sel: string): Promise<T> {
  const host = document.createElement("div");
  host.innerHTML = markup;
  document.body.append(host);
  await settle();
  const el = host.querySelector(sel) as T & { updateComplete: Promise<unknown> };
  await el.updateComplete;
  return el;
}

const data = `
  <bk-listbox-item value="de" label="Germany">
    <bk-listbox-item value="by" label="Bavaria">
      <bk-listbox-item value="muc" label="Munich"></bk-listbox-item>
      <bk-listbox-item value="nue" label="Nuremberg"></bk-listbox-item>
    </bk-listbox-item>
    <bk-listbox-item value="sn" label="Saxony"><bk-listbox-item value="dre" label="Dresden"></bk-listbox-item></bk-listbox-item>
  </bk-listbox-item>
  <bk-listbox-item value="fr" label="France"><bk-listbox-item value="idf" label="Ile-de-France"><bk-listbox-item value="par" label="Paris"></bk-listbox-item></bk-listbox-item></bk-listbox-item>`;

const columns = (el: BkListboxColumns) => [...el.shadowRoot!.querySelectorAll<HTMLElement>(".col")];
const rows = (col: HTMLElement) => [...col.querySelectorAll<HTMLElement>("[role=option]")].map((o) => o.querySelector(".label")!.textContent);
const focusedLevel = (el: BkListboxColumns) => Number((el.shadowRoot!.activeElement as HTMLElement | null)?.dataset.level ?? -1);
async function press(el: BkListboxColumns, keys: string) {
  await userEvent.keyboard(keys);
  await el.updateComplete;
  await settle();
  await el.updateComplete;
}

afterEach(() => {
  document.body.innerHTML = "";
});

describe("bk-listbox-columns", () => {
  it("shows the top level and one more column for each entry on the path", async () => {
    const el = await mount<BkListboxColumns>(`<bk-listbox-columns label="Location">${data}</bk-listbox-columns>`, "bk-listbox-columns");
    expect(columns(el).length).toBe(1);
    expect(rows(columns(el)[0])).toEqual(["Germany", "France"]);
    expect(columns(el)[0].getAttribute("role")).toBe("listbox");
    expect(columns(el)[0].getAttribute("aria-label")).toBe("Location, Level 1");
  });

  it("shows the path of the value and exposes it", async () => {
    const el = await mount<BkListboxColumns>(`<bk-listbox-columns value="muc">${data}</bk-listbox-columns>`, "bk-listbox-columns");
    expect(el.path).toEqual(["de", "by", "muc"]);
    expect(el.pathLabels).toEqual(["Germany", "Bavaria", "Munich"]);
    expect(columns(el).length).toBe(3);
    expect(rows(columns(el)[2])).toEqual(["Munich", "Nuremberg"]);
    const chosen = columns(el)[2].querySelector("[role=option]")!;
    expect(chosen.getAttribute("aria-selected")).toBe("true");
  });

  it("moves with Down and Right across columns, goes back with Left, and chooses a leaf with Enter", async () => {
    const el = await mount<BkListboxColumns>(`<form><bk-listbox-columns name="loc">${data}</bk-listbox-columns></form>`, "bk-listbox-columns");
    let changes = 0;
    el.addEventListener("change", () => changes++);
    el.focus();
    await el.updateComplete;
    await settle();
    expect(focusedLevel(el)).toBe(0);
    await press(el, "{ArrowRight}");
    expect(focusedLevel(el)).toBe(1);
    expect(rows(columns(el)[1])).toEqual(["Bavaria", "Saxony"]);
    await press(el, "{ArrowDown}");
    expect(rows(columns(el)[2])).toEqual(["Dresden"]);
    await press(el, "{ArrowLeft}");
    expect(focusedLevel(el)).toBe(0);
    await press(el, "{ArrowRight}");
    await press(el, "{ArrowUp}");
    await press(el, "{ArrowRight}");
    expect(focusedLevel(el)).toBe(2);
    await press(el, "{ArrowDown}");
    await press(el, "{Enter}");
    expect(el.value).toBe("nue");
    expect(el.path).toEqual(["de", "by", "nue"]);
    expect(changes).toBe(1);
    expect(new FormData(el.form!).get("loc")).toBe("nue");
  });

  it("opens a branch with Enter instead of choosing it, and the active descendant points at the highlighted entry", async () => {
    const el = await mount<BkListboxColumns>(`<bk-listbox-columns>${data}</bk-listbox-columns>`, "bk-listbox-columns");
    el.focus();
    await el.updateComplete;
    await settle();
    await press(el, "{Enter}");
    expect(el.value).toBe("");
    expect(focusedLevel(el)).toBe(1);
    const col = columns(el)[focusedLevel(el)];
    const id = col.getAttribute("aria-activedescendant")!;
    expect(el.shadowRoot!.getElementById(id)!.textContent).toContain("Bavaria");
  });

  it("mirrors Left and Right in right-to-left text", async () => {
    const el = await mount<BkListboxColumns>(`<bk-listbox-columns dir="rtl">${data}</bk-listbox-columns>`, "bk-listbox-columns");
    el.focus();
    await el.updateComplete;
    await settle();
    await press(el, "{ArrowLeft}");
    expect(focusedLevel(el)).toBe(1);
    await press(el, "{ArrowRight}");
    expect(focusedLevel(el)).toBe(0);
  });

  it("is required until a leaf is chosen", async () => {
    const el = await mount<BkListboxColumns>(`<bk-listbox-columns required>${data}</bk-listbox-columns>`, "bk-listbox-columns");
    expect(el.checkValidity()).toBe(false);
    el.value = "par";
    await el.updateComplete;
    expect(el.checkValidity()).toBe(true);
  });

  it("shows one column at a time with a back button in a narrow container", async () => {
    const host = document.createElement("div");
    host.style.cssText = "container-type: inline-size; width: 300px";
    host.innerHTML = `<bk-listbox-columns value="muc">${data}</bk-listbox-columns>`;
    document.body.append(host);
    await settle();
    const el = host.firstElementChild as BkListboxColumns;
    await el.updateComplete;
    const shown = columns(el).filter((c) => getComputedStyle(c).display !== "none");
    expect(shown.length).toBe(1);
    expect(shown[0].dataset.level).toBe("2");
    const back = shown[0].querySelector<HTMLElement>(".back")!;
    expect(getComputedStyle(back).display).not.toBe("none");
    back.click();
    await el.updateComplete;
    expect(columns(el).filter((c) => getComputedStyle(c).display !== "none")[0].dataset.level).toBe("1");
  });
});

describe("bk-select-cascade", () => {
  const field = (el: BkSelectCascade) => el.shadowRoot!.querySelector<HTMLElement>(".trigger")!;

  it("shows the path in the box and submits the leaf", async () => {
    const el = await mount<BkSelectCascade>(`<form><bk-select-cascade name="loc" label="Location" value="muc">${data}</bk-select-cascade></form>`, "bk-select-cascade");
    expect(el.shadowRoot!.querySelector(".value-text")!.textContent).toBe("Germany / Bavaria / Munich");
    expect(el.path).toEqual(["de", "by", "muc"]);
    expect(new FormData(el.form!).get("loc")).toBe("muc");
    expect(field(el).getAttribute("role")).toBe("combobox");
  });

  it("opens into the columns, chooses a leaf with the keys, closes and returns focus", async () => {
    const el = await mount<BkSelectCascade>(`<bk-select-cascade label="Location">${data}</bk-select-cascade>`, "bk-select-cascade");
    let changes = 0;
    el.addEventListener("change", () => changes++);
    field(el).focus();
    await userEvent.keyboard("{Enter}");
    await el.updateComplete;
    await settle();
    expect(field(el).getAttribute("aria-expanded")).toBe("true");
    const cols = el.shadowRoot!.querySelector("bk-listbox-columns")!;
    expect(cols.shadowRoot!.activeElement?.getAttribute("role")).toBe("listbox");
    await userEvent.keyboard("{ArrowRight}{ArrowRight}{Enter}");
    await el.updateComplete;
    await settle();
    expect(el.value).toBe("muc");
    expect(changes).toBe(1);
    expect(field(el).getAttribute("aria-expanded")).toBe("false");
    expect(el.shadowRoot!.activeElement).toBe(field(el));
  });

  it("closes with Escape and keeps the value", async () => {
    const el = await mount<BkSelectCascade>(`<bk-select-cascade label="Location" value="par">${data}</bk-select-cascade>`, "bk-select-cascade");
    el.showPicker();
    await el.updateComplete;
    await settle();
    await userEvent.keyboard("{Escape}");
    await el.updateComplete;
    expect(field(el).getAttribute("aria-expanded")).toBe("false");
    expect(el.value).toBe("par");
  });

  it("is required and resets", async () => {
    const el = await mount<BkSelectCascade>(`<form><bk-select-cascade required value="par">${data}</bk-select-cascade></form>`, "bk-select-cascade");
    expect(el.checkValidity()).toBe(true);
    el.value = "";
    await el.updateComplete;
    expect(el.checkValidity()).toBe(false);
    el.form!.reset();
    await el.updateComplete;
    expect(el.value).toBe("par");
  });
});

describe("bk-listbox-columns data-value", () => {
  it("puts each entry value on its row", async () => {
    const el = await mount<BkListboxColumns>(`<bk-listbox-columns label="Place">${data}</bk-listbox-columns>`, "bk-listbox-columns");
    const first = columns(el)[0];
    expect([...first.querySelectorAll<HTMLElement>("[role=option]")].map((o) => o.dataset.value)).toEqual(["de", "fr"]);
  });

  it("the focus that goes to another column renders no state without a focus", async () => {
    const el = await mount<BkListboxColumns>(`<bk-listbox-columns label="Location" value="muc">${data}</bk-listbox-columns>`, "bk-listbox-columns");
    columns(el)[0].focus();
    await el.updateComplete;
    const states: unknown[] = [], update = (el as unknown as { willUpdate(c: Map<string, unknown>): void }).willUpdate;
    Object.assign(el, { willUpdate(c: Map<string, unknown>) { states.push((el as unknown as { hasFocus: boolean }).hasFocus); update.call(el, c); } });
    await userEvent.click(columns(el)[1]);
    await settle();
    expect(focusedLevel(el)).toBe(1);
    expect(states).not.toContain(false);
    (el.shadowRoot!.activeElement as HTMLElement).blur();
    await settle();
    expect(states.at(-1)).toBe(false);
  });
});
