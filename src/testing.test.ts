import { afterEach, describe, expect, it } from "vitest";
import { chooseOption, fill, fillDate, frames, nextEvent, settled, toggle, updated } from "./testing.js";
import "./components/bk-select.js";
import "./components/bk-combobox.js";
import "./components/bk-input-date.js";
import "./components/bk-input-text.js";
import "./components/bk-checkbox.js";
import "./components/bk-switch.js";
import type { BkSelect } from "./components/bk-select.js";
import type { BkCombobox } from "./components/bk-combobox.js";
import type { BkInputDate } from "./components/bk-input-date.js";
import type { BkInputText } from "./components/bk-input-text.js";
import type { BkCheckbox } from "./components/bk-checkbox.js";
import type { BkSwitch } from "./components/bk-switch.js";

afterEach(() => {
  document.body.innerHTML = "";
});

const COUNTRIES = `<option value="de">Germany</option><option value="fr">France</option><option value="it">Italy</option>`;

describe("@bk2k/ui/testing.js", () => {
  it("settled waits for the element itself and for the elements in its shadow root", async () => {
    const done: string[] = [];
    // An element that loads a part late: its update ends after some frames.
    const late = (name: string, n: number) => class extends HTMLElement {
      updateComplete = frames(n).then(() => { done.push(name); return true; });
    };
    customElements.define("test-settled-host", late("host", 5));
    customElements.define("test-settled-part", late("part", 8));
    const host = document.createElement("test-settled-host");
    host.attachShadow({ mode: "open" }).append(document.createElement("test-settled-part"));
    document.body.append(host);
    await settled(host);
    expect(done).toEqual(["host", "part"]);
    host.remove();
  });

  it("chooseOption picks an option of a select by label or value, with input and change", async () => {
    document.body.innerHTML = `<bk-select label="Country">${COUNTRIES}</bk-select>`;
    const select = document.querySelector<BkSelect>("bk-select")!;
    await settled();
    const change = nextEvent(select, "change");
    await chooseOption(select, "France");
    await change;
    expect(select.value).toBe("fr");
    await chooseOption(select, "it");
    expect(select.value).toBe("it");
    await expect(chooseOption(select, "Spain")).rejects.toThrow(/no option "Spain"/);
  });

  it("chooseOption finds an option of .options by its value before a label", async () => {
    document.body.innerHTML = `<bk-select label="Code"></bk-select>`;
    const select = document.querySelector<BkSelect>("bk-select")!;
    // The label of the first option is the value of the second one: the value wins.
    select.options = [{ value: "a", label: "b" }, { value: "b", label: "Beta" }, { value: "c", label: "Gamma" }];
    await settled();
    await chooseOption(select, "b");
    expect(select.value).toBe("b");
    await chooseOption(select, "Gamma");
    expect(select.value).toBe("c");
    const rows = [...select.shadowRoot!.querySelectorAll<HTMLElement>("[role='option']")];
    expect(rows.map((r) => r.dataset.value)).toEqual(["a", "b", "c"]);
  });

  it("chooseOption picks an option of a combobox", async () => {
    document.body.innerHTML = `<bk-combobox label="Country">${COUNTRIES}</bk-combobox>`;
    const combobox = document.querySelector<BkCombobox>("bk-combobox")!;
    await settled();
    const change = nextEvent(combobox, "change");
    await chooseOption(combobox, "Italy");
    await change;
    expect(combobox.value).toBe("it");
  });

  it("fillDate sets the value from ISO and from the locale's text", async () => {
    document.body.innerHTML = `<bk-input-date label="Start" lang="de"></bk-input-date>`;
    const date = document.querySelector<BkInputDate>("bk-input-date")!;
    await settled();
    const change = nextEvent(date, "change");
    await fillDate(date, "2026-11-01");
    await change;
    expect(date.value).toBe("2026-11-01");
    await fillDate(date, "05.03.2027");
    expect(date.value).toBe("2027-03-05");
  });

  it("fill types into a text field", async () => {
    document.body.innerHTML = `<bk-input-text label="Name"></bk-input-text>`;
    const field = document.querySelector<BkInputText>("bk-input-text")!;
    await settled();
    const input = nextEvent(field, "input");
    await fill(field, "Alex Rivera");
    await input;
    expect(field.value).toBe("Alex Rivera");
  });

  it("toggle flips a checkbox and a switch, and leaves a disabled one", async () => {
    document.body.innerHTML = `<bk-checkbox>Terms</bk-checkbox><bk-switch>Digest</bk-switch><bk-checkbox disabled>Off</bk-checkbox>`;
    const [checkbox, , disabled] = document.querySelectorAll<BkCheckbox>("bk-checkbox, bk-switch");
    const sw = document.querySelector<BkSwitch>("bk-switch")!;
    await settled();
    const change = nextEvent(checkbox, "change");
    await toggle(checkbox);
    await change;
    expect(checkbox.checked).toBe(true);
    await toggle(sw);
    expect(sw.checked).toBe(true);
    await toggle(disabled);
    expect(disabled.checked).toBe(false);
    await updated(checkbox);
  });
});
