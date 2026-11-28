/**
 * Every global token that the library reads without a fallback exists. A misspelt or invented
 * name (`--bk-weight-normal` for `--bk-weight-regular`) makes the whole declaration invalid, and
 * the property silently falls back to its inherited or initial value.
 *
 * Checked in the browser: the tokens and the chart tokens are adopted, and each name must resolve
 * on the root. Generated names (`--bk-elev-1`, `--bk-chart-3`) count as well. Only names of the
 * global families count (the first word after `--bk-` of a token in tokens.ts or chart-tokens.ts).
 * Component tokens (`--bk-<component>-…`) are left out: they are undefined on purpose and read
 * with a fallback, or a component sets them at runtime (`--bk-shell-app-sticky-top`).
 */
import { describe, expect, it } from "vitest";
import { adoptTokens } from "./tokens.js";
import { adoptChartTokens } from "./charts/chart-tokens.js";

adoptTokens();
adoptChartTokens();

const sources = import.meta.glob(["./**/*.ts", "../.storybook/*.ts", "!./**/*.test.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const tokenSources = import.meta.glob(["./tokens.ts", "./charts/chart-tokens.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;

const family = (name: string) => name.slice("--bk-".length).split("-")[0];
const components = Object.keys(sources).map((f) => /\/components\/(bk-[\w-]+)\.ts$/.exec(f)?.[1]).filter((t): t is string => !!t);
const ofComponent = (name: string) => components.some((tag) => name.startsWith(`--${tag}-`));
const families = new Set(Object.values(tokenSources).flatMap((s) => [...s.matchAll(/(--bk-[a-z][\w-]*)\s*:/g)].map((m) => family(m[1]))));

describe("token references", () => {
  it("every global token read without a fallback is defined", () => {
    const root = getComputedStyle(document.documentElement);
    const missing = Object.entries(sources).flatMap(([file, src]) =>
      [...src.matchAll(/var\((--bk-[a-z][\w-]*)\)/g)]
        .map((m) => m[1])
        .filter((name) => families.has(family(name)) && !ofComponent(name) && !root.getPropertyValue(name).trim())
        .map((name) => `${file}: ${name}`));
    expect([...new Set(missing)]).toEqual([]);
  });
});
