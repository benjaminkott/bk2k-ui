import { describe, expect, it, vi } from "vitest";
import { LitElement, html } from "lit";
import { LocalizeController, translate } from "./i18n.js";
import "./components/bk-zoom.js";

// The test imports no catalog: each element loads its texts in the language of the page.
describe("texts by element", () => {
  it("brings the English texts of the element with its code", () => {
    expect(translate("en", "zoomIn")).toBe("Zoom in");
  });

  it("loads the part of another language when the first text in that language renders", async () => {
    class LateText extends LitElement {
      i18n = new LocalizeController(this);
      render() {
        return html`${this.i18n.t("zoomOut")}`;
      }
    }
    customElements.define("x-late-text", LateText);
    const el = document.createElement("x-late-text");
    el.lang = "de";
    document.body.append(el);
    // English first, then the German part loads and the element renders again.
    await vi.waitFor(() => expect(el.shadowRoot!.textContent).toBe("Verkleinern"));
    expect(translate("de", "zoomIn")).toBe("Vergrößern");
    el.remove();
  });
});
