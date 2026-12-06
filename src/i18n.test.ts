import { afterEach, describe, expect, it, vi } from "vitest";
// The tests of the catalog read every English text, not only the texts of the elements that they load.
import "./i18n/en.js";
import { localeOf, missingTexts, pluralCategory, registerTranslations, translate, type MessageKey } from "./i18n.js";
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
    const close = d.shadowRoot!.querySelector("bk-button")!;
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

describe("plural messages", () => {
  it("English: one and other", () => {
    expect(translate("en", "comboboxResults", { count: 1 })).toBe("1 result");
    expect(translate("en", "comboboxResults", { count: 0 })).toBe("0 results");
    expect(translate("en", "comboboxResults", { count: 5 })).toBe("5 results");
    expect(translate("en", "filesSelected", { count: 0 })).toBe("No file selected");
    expect(translate("en", "filesSelected", { count: 1 })).toBe("1 file selected");
    expect(translate("en", "diffCounts", { added: 1, removed: 3 })).toBe("1 line added, 3 removed");
    expect(translate("en", "checkAtMost", { max: 1 })).toBe("Check at most 1 option.");
    expect(translate("en", "charactersLeft", { count: 1200, left: "1,200" })).toBe("1,200 characters left");
    expect(translate("en", "characterCountLabel", { count: 1, max: "" })).toBe("1 character");
    expect(translate("en", "characterCountLabel", { count: 3, max: 10 })).toBe("3 of 10 characters");
  });

  it("German: one and other, exact values first", () => {
    expect(translate("de", "newMessages", { count: 1 })).toBe("1 neue Nachricht");
    expect(translate("de", "newMessages", { count: 2 })).toBe("2 neue Nachrichten");
    expect(translate("de-AT", "filesSelected", { count: 0 })).toBe("Keine Datei ausgewählt");
    expect(translate("de", "comboboxResults", { count: 1 })).toBe("1 Treffer");
  });

  it("French: 0 is one, in the rules of the catalog that has the message", () => {
    expect(pluralCategory("fr", 0)).toBe("one");
    registerTranslations("fr", { comboboxResults: { one: "{count} résultat", other: "{count} résultats" } });
    expect(translate("fr", "comboboxResults", { count: 0 })).toBe("0 résultat");
    expect(translate("fr-CA", "comboboxResults", { count: 2 })).toBe("2 résultats");
    // Without a French text, the English message keeps the English rules: 0 is other.
    expect(translate("fr", "newMessages", { count: 0 })).toBe("0 new messages");
  });

  it("Polish: one, few, many", () => {
    registerTranslations("pl", { comboboxResults: { one: "{count} wynik", few: "{count} wyniki", many: "{count} wyników", other: "{count} wyniku" } });
    expect(translate("pl", "comboboxResults", { count: 1 })).toBe("1 wynik");
    expect(translate("pl", "comboboxResults", { count: 3 })).toBe("3 wyniki");
    expect(translate("pl", "comboboxResults", { count: 22 })).toBe("22 wyniki");
    expect(translate("pl", "comboboxResults", { count: 5 })).toBe("5 wyników");
    expect(translate("pl", "comboboxResults", { count: 12 })).toBe("12 wyników");
    expect(translate("pl", "comboboxResults", { count: 1.5 })).toBe("1.5 wyniku");
  });

  it("a plain string still works for a plural key", () => {
    registerTranslations("nl", { comboboxResults: "{count} resultaten" });
    expect(translate("nl", "comboboxResults", { count: 1 })).toBe("1 resultaten");
  });

  it("components resolve the plural in their locale", async () => {
    document.body.innerHTML = `<div lang="de"><bk-chip removable>Lit</bk-chip></div>`;
    const chip = document.querySelector("bk-chip")!;
    await chip.updateComplete;
    const i18n = new (await import("./i18n.js")).LocalizeController(chip);
    expect(i18n.t("newMessages", { count: 1 })).toBe("1 neue Nachricht");
  });

  it("a partial override of a registered locale keeps every other key", () => {
    const close = translate("de", "close");
    registerTranslations("de", { notifications: "Mitteilungen" });
    expect(translate("de", "notifications")).toBe("Mitteilungen");
    expect(translate("de", "close")).toBe(close);
    expect(translate("de", "removeItem", { item: "Tag" })).toBe("Tag entfernen");
  });

  // A bundle with the condition `bk-static` has no built-in English: a text that no loaded catalog contains shows its key.
  it("a text that no catalog contains shows its key and warns once", () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const key = "noSuchText" as MessageKey;
    expect(translate("fr", key)).toBe("noSuchText");
    expect(translate("fr", key)).toBe("noSuchText");
    expect(warn.mock.calls.filter((c) => String(c[0]).includes('"noSuchText"'))).toHaveLength(1);
    warn.mockRestore();
    missingTexts.clear();
  });
});
