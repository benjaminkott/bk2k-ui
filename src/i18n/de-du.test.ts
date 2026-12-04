import { describe, expect, test } from "vitest";
import { de as deCatalog } from "./de.js";
import { deDu as duCatalog } from "./de-du.js";

const de: Record<string, unknown> = deCatalog;
const deDu: Record<string, unknown> = duCatalog;

const texts = (value: unknown): string[] =>
  typeof value === "string" ? [value] : Object.entries(value as Record<string, string>).filter(([k]) => k !== "by").map(([, v]) => v);
const placeholders = (value: unknown) => texts(value).flatMap((t) => t.match(/\{\w+\}/g) ?? []).sort().join(",");

describe("German catalog in the du form", () => {
  test("has the keys of the formal catalog", () => {
    expect(Object.keys(deDu).sort()).toEqual(Object.keys(de).sort());
  });
  test("keeps the placeholders and the plural structure", () => {
    for (const key of Object.keys(de)) {
      expect(typeof deDu[key], key).toBe(typeof de[key]);
      if (typeof de[key] !== "string") expect(Object.keys(deDu[key] as object).sort(), key).toEqual(Object.keys(de[key] as object).sort());
      expect(placeholders(deDu[key]), key).toBe(placeholders(de[key]));
    }
  });
  test("has no formal address", () => {
    for (const [key, value] of Object.entries(deDu)) {
      for (const t of texts(value)) expect(t, key).not.toMatch(/\bSie\b|\bIhnen\b|\bIhr(e|en|em|er|es)?\b/);
    }
  });
});
