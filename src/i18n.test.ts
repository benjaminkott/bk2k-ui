import { afterEach, describe, expect, it } from "vitest";
import { localeOf, registerTranslations, translate } from "./i18n.js";
import "./components/bk-dialog.js";
import "./components/bk-chip.js";
import "./components/bk-progress.js";
import type { BkDialog } from "./components/bk-dialog.js";

const settle = () => new Promise((r) => setTimeout(r, 0));

afterEach(() => {
  document.body.innerHTML = "";
  document.documentElement.lang = "en";
});

describe("i18n", () => {
  it("falls back from region to language to English", () => {
    expect(translate("de-AT", "close")).toBe("Schließen");
    expect(translate("xx", "close")).toBe("Close");
    expect(translate("de", "removeItem", { item: "Tag" })).toBe("Tag entfernen");
  });

  it("resolves the closest lang through shadow roots", async () => {
    document.body.innerHTML = `<div lang="de"><bk-dialog open heading="x"></bk-dialog></div>`;
    const d = document.querySelector<BkDialog>("bk-dialog")!;
    await d.updateComplete;
    const close = d.shadowRoot!.querySelector("bk-icon-button")!;
    expect(localeOf(close)).toBe("de");
    expect(close.getAttribute("label")).toBe("Schließen");
  });

  it("re-renders when <html lang> changes or translations are registered", async () => {
    document.body.innerHTML = `<bk-chip removable>Lit</bk-chip>`;
    const chip = document.querySelector("bk-chip")!;
    await chip.updateComplete;
    const btn = () => chip.shadowRoot!.querySelector("button")!.getAttribute("aria-label");
    expect(btn()).toBe("Remove Lit");
    document.documentElement.lang = "de";
    await settle();
    await chip.updateComplete;
    expect(btn()).toBe("Lit entfernen");
    registerTranslations("fr", { removeItem: "Retirer {item}" });
    document.documentElement.lang = "fr-CA";
    await settle();
    await chip.updateComplete;
    expect(btn()).toBe("Retirer Lit");
  });

  it("per-instance labels win over the catalog", async () => {
    document.body.innerHTML = `<bk-chip removable remove-label="Weg damit">Lit</bk-chip>`;
    const chip = document.querySelector("bk-chip")!;
    await chip.updateComplete;
    expect(chip.shadowRoot!.querySelector("button")!.getAttribute("aria-label")).toBe("Weg damit");
  });

  it("formats numbers in the locale", async () => {
    document.body.innerHTML = `<bk-progress lang="de" value="62" show-value label="Upload"></bk-progress>`;
    const p = document.querySelector("bk-progress")!;
    await p.updateComplete;
    expect(p.shadowRoot!.querySelector(".value")!.textContent).toBe("62\u00a0%");
  });
});
