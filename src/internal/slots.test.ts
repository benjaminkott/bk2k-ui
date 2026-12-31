import { LitElement, html } from "lit";
import { expect, it } from "vitest";
import { SlotController } from "./slots.js";

class SlotProbe extends LitElement {
  slots = new SlotController(this);
  render() {
    return html`<slot></slot><slot name="footer"></slot><p id="state">${this.slots.has("") ? "body" : ""}|${this.slots.has("footer") ? "footer" : ""}</p>`;
  }
}
customElements.define("slot-probe", SlotProbe);

it("SlotController tracks filled slots and re-renders", async () => {
  const el = document.createElement("slot-probe") as SlotProbe;
  el.innerHTML = "  ";
  document.body.append(el);
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  expect(el.shadowRoot!.getElementById("state")!.textContent).toBe("|");
  const f = document.createElement("span");
  f.slot = "footer";
  f.textContent = "x";
  el.append(f, "text");
  await new Promise((r) => setTimeout(r, 0));
  await el.updateComplete;
  expect(el.shadowRoot!.getElementById("state")!.textContent).toBe("body|footer");
});

it("SlotController does not count a hidden element as content", async () => {
  const el = document.createElement("slot-probe") as SlotProbe;
  const f = document.createElement("span");
  f.slot = "footer";
  f.hidden = true;
  el.append(f);
  document.body.append(el);
  const state = async () => {
    await new Promise((r) => setTimeout(r, 0));
    await el.updateComplete;
    return el.shadowRoot!.getElementById("state")!.textContent;
  };
  expect(await state()).toBe("|");
  f.hidden = false;
  expect(await state()).toBe("|footer");
  f.hidden = true;
  expect(await state()).toBe("|");
  el.remove();
});


it("SlotController restores slot state and hidden observers after reconnecting", async () => {
  const el = document.createElement("slot-probe") as SlotProbe;
  const footer = document.createElement("span");
  footer.slot = "footer";
  el.append(footer);
  const state = async () => {
    await new Promise(r => setTimeout(r, 0));
    await el.updateComplete;
    return el.slots.has("footer");
  };
  document.body.append(el);
  expect(await state()).toBe(true);
  el.remove();
  footer.hidden = true;
  document.body.append(el);
  expect(await state()).toBe(false);
  footer.hidden = false;
  expect(await state()).toBe(true);
  el.remove();
  document.body.append(el);
  await state();
  footer.hidden = true;
  expect(await state()).toBe(false);
  el.remove();
});

it("SlotController knows the content at the first render, and the fallback content of a slot is no content", async () => {
  const seen: string[] = [];
  class FirstProbe extends LitElement {
    slots = new SlotController(this);
    render() {
      seen.push(`${this.slots.has("footer")} ${this.slots.has("empty")}`);
      return html`<slot name="footer"></slot><slot name="empty"><b>Fallback</b></slot>`;
    }
  }
  customElements.define("first-probe", FirstProbe);
  document.body.innerHTML = `<first-probe><span slot="footer">Text</span></first-probe>`;
  await new Promise((r) => setTimeout(r, 20));
  expect(seen).toEqual(["true false"]);
  document.body.innerHTML = "";
});
