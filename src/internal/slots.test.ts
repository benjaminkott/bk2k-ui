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
