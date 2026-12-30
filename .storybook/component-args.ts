import { html, nothing } from "lit";
import { Directive, directive, type ChildPart } from "lit/directive.js";
import type { ArgTypesEnhancer, Decorator, StoryContext } from "@storybook/web-components-vite";
import manifest from "../custom-elements.json";

/**
 * Controls that do something, and only those.
 *
 * The manifest gives each component a row per property, attribute, event, slot, part and token.
 * `componentArgTypes` keeps all rows as documentation but gives a control only to properties a
 * control can drive (booleans, numbers, strings, string-literal unions) and that show on screen;
 * attribute rows that only repeat a property are hidden (the property row names the attribute).
 * A story's render function applies the args it declares. `applyComponentArgs` sets the other
 * controlled properties on every element of the story's component. A reset sets the documented default.
 * `scripts/controls.mjs` checks that every control of every Playground changes the picture.
 */

const APPLIED = new WeakMap<Element, Set<string>>();
const camel = (s: string) => s.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());

function defaultOf(summary: unknown) {
  if (typeof summary !== "string") return undefined;
  try {
    return JSON.parse(summary);
  } catch {
    return undefined;
  }
}

type ArgType = { control?: unknown; table?: { category?: string; defaultValue?: { summary?: unknown } } };
const TYPES = new Map<string, Record<string, ArgType>>();

/**
 * The arg types of a component as the Controls panel shows them. Storybook 11 no longer passes
 * `argTypes` in the story context, so the decorator builds them from the manifest with the same enhancer.
 * A control that a story switches off never changes its arg, so the story's own arg types are not needed.
 */
function argTypesOf(tag: string) {
  let types = TYPES.get(tag);
  if (!types) {
    types = componentArgTypes({ argTypes: extractArgTypes(tag) ?? {}, initialArgs: {} } as unknown as Parameters<ArgTypesEnhancer>[0]) as Record<string, ArgType>;
    TYPES.set(tag, types);
  }
  return types;
}

function apply(root: ParentNode | null, ctx: StoryContext) {
  const tag = typeof ctx.component === "string" ? ctx.component : undefined;
  if (!root || !tag) return;
  const own = new Set(Object.keys(ctx.initialArgs));
  const types = argTypesOf(tag);
  for (const el of root.querySelectorAll<HTMLElement>(tag)) {
    let applied = APPLIED.get(el);
    if (!applied) APPLIED.set(el, (applied = new Set()));
    for (const [key, type] of Object.entries(types)) {
      const category = type.table?.category;
      if (own.has(key) || category !== "properties" || !type.control || (typeof type.control === "object" && type.control.disable)) continue;
      const value = ctx.args[key];
      const set = value !== undefined && value !== "";
      if (!set && !applied.has(key)) continue;
      (el as unknown as Record<string, unknown>)[key] = set ? value : defaultOf(type.table?.defaultValue?.summary);
      if (set) applied.add(key);
      else applied.delete(key);
    }
  }
}

class ApplyArgs extends Directive {
  render(_ctx: StoryContext) {
    return nothing;
  }
  update(part: ChildPart, [ctx]: [StoryContext]) {
    // After the story's own content is committed (it comes first in the template).
    const root = part.parentNode as ParentNode | null;
    queueMicrotask(() => apply(root, ctx));
    return nothing;
  }
}
const applyArgs = directive(ApplyArgs);

export const applyComponentArgs: Decorator = (story, ctx) => html`${story()}${applyArgs(ctx)}`;

/** Literal values of a union type text such as `"sm" | "md" | "lg" | undefined`; null if it is anything else. */
function literals(text: string) {
  const parts = text.split("|").map((p) => p.trim()).filter((p) => p && p !== "undefined" && p !== "null");
  if (!parts.length || !parts.every((p) => /^(["'`]).*\1$/.test(p))) return null;
  return parts.map((p) => p.slice(1, -1));
}

/**
 * A control only for what a control can drive: booleans, numbers, strings and string-literal unions.
 * Everything else (objects, arrays, functions, read-only state, tokens, events, slots, parts) stays
 * in the table as documentation without a control, instead of a control that does nothing.
 */
function controlFor(typeText: string) {
  const text = typeText.trim();
  const bare = text.replace(/\s*\|\s*(undefined|null)\b/g, "").trim();
  // Objects, as Storybook keeps them after normalising: enhancers run after that step.
  if (bare === "boolean") return { control: { type: "boolean" as const } };
  if (bare === "number") return { control: { type: "number" as const } };
  if (bare === "string") return { control: { type: "text" as const } };
  const options = literals(text);
  if (options) return { control: { type: options.length <= 5 ? ("inline-radio" as const) : ("select" as const) }, options };
  return null;
}

/**
 * Keys with nothing to see when set in a story: they only matter across reloads (`persistKey`), to
 * a form (`name`, `value`, `htmlFor`, the reset defaults `defaultValue`/`defaultChecked`), are results rather
 * than settings (`returnValue`, and `invalid`, which validation sets and clears), or accessible names
 * that override a built-in text (`closeLabel`), or an id of another element (`resultsId`).
 */
const INVISIBLE = /^(persistKey|scrollKey|storageKey|name|value|form|htmlFor|resultsId|returnValue|invalid)$|^default[A-Z]|.Label$/;

/**
 * The order of the properties in the table: what the element says, how it looks, its state; then
 * everything else in source order; then links and form wiring; read-only members last. Inherited
 * members (a form field's `label`, `size`, `disabled`) so stand where they belong, not at the end.
 */
const FIRST = [
  // Content
  "label", "heading", "level", "hint", "description", "value", "placeholder",
  // Look
  "variant", "tone", "size",
  // State
  "disabled", "disabledReason", "readonly", "required", "optional", "invalid", "error", "loading",
  "checked", "indeterminate", "selected", "pressed", "current", "open",
];
const LAST = ["href", "target", "rel", "download", "name", "form", "htmlFor", "persistKey"];

function rank(key: string, type: { description?: unknown }) {
  const description = typeof type.description === "string" ? type.description : "";
  if (/\bread-only\b/i.test(description)) return 3000;
  const first = FIRST.indexOf(key);
  if (first >= 0) return first;
  const last = LAST.indexOf(key);
  if (last >= 0) return 2000 + last;
  return 1000;
}

/** Properties in the order of `rank`; the rows of the other categories keep theirs. Stable: equal ranks keep source order. */
function ordered<T extends Record<string, { description?: unknown; table?: { category?: string } }>>(types: T): T {
  const entries = Object.entries(types).map(([key, type], i) => ({ key, type, i, r: type.table?.category === "properties" ? rank(key, type) : 0 }));
  entries.sort((a, b) => a.r - b.r || a.i - b.i);
  return Object.fromEntries(entries.map((e) => [e.key, e.type])) as T;
}

interface Item { name?: string; kind?: string; static?: boolean; description?: string; type?: { text?: string }; default?: string; fieldName?: string }
interface Declaration { tagName?: string; members?: Item[]; attributes?: Item[]; events?: Item[]; slots?: Item[]; cssProperties?: Item[]; cssParts?: Item[] }

const declarations = ((manifest as { modules?: { declarations?: Declaration[] }[] }).modules ?? []).flatMap((m) => m.declarations ?? []);
const declarationOf = (tag: string) => declarations.find((d) => d.tagName === tag);

/** The group of a property in the table, from its rank (FIRST, LAST, read-only). */
function subcategory(key: string, description: string) {
  const r = rank(key, { description });
  if (r >= 2000) return "Link and form";
  if (r >= 1000) return "Behaviour";
  if (r < FIRST.indexOf("variant")) return "Content";
  if (r < FIRST.indexOf("disabled")) return "Look";
  return "State";
}

/**
 * The properties of a component, from the manifest: the rows of the table and the args of its stories.
 *
 * Storybook's own extractor keys every row by its name alone, so a row of a later category replaces
 * a property of the same name: the attribute `size` replaced the property (and its control), the part
 * `label` replaced the property `label`. Here the table holds the properties only, in the order of
 * `rank` and grouped by it; the attribute of a property is a line of its description. Slots, events,
 * parts and tokens are reference: `apiOf` gives them to the closed API section of the docs page.
 * Families (`subcomponents`) go through this function too, so their tabs have the same order.
 */
export function extractArgTypes(tag: string) {
  const decl = declarationOf(tag);
  if (!decl) return null;
  const out: Record<string, object> = {};
  const fields = (decl.members ?? []).filter((m) => m.kind === "field" && !m.static && m.name);
  const rows = fields.map((f, i) => {
    const attr = (decl.attributes ?? []).find((a) => a.fieldName === f.name);
    // The attribute is named only where its name differs from the property (`icon-end`).
    const description = `${attr?.name && attr.name !== f.name ? `Attribute \`${attr.name}\`. ` : ""}${f.description ?? ""}`.trim();
    return { key: f.name!, i, r: rank(f.name!, { description }), description, f };
  });
  rows.sort((a, b) => a.r - b.r || a.i - b.i);
  // Read-only state (validity, selection) is reference, not a setting: it stands in the API section.
  for (const { key, description, f } of rows.filter((r) => r.r < 3000)) {
    out[key] = {
      name: key,
      description,
      type: { name: f.type?.text ?? "" },
      table: { category: "properties", subcategory: subcategory(key, description), type: { summary: f.type?.text ?? "" }, defaultValue: { summary: f.default } },
    };
  }
  // Events log to the Actions panel; the table lists them in the API section.
  for (const e of decl.events ?? []) {
    if (!e.name) continue;
    const handler = `on${camel(e.name.replace(/[_:.\s]+/g, "-")).replace(/^./, (c) => c.toUpperCase())}`;
    out[handler] = { name: handler, action: { name: e.name }, table: { disable: true } };
  }
  return out;
}

export interface ApiRow { name: string; description: string }

/** The description of a component: its first paragraph leads the docs page, the rest stands in the API section. */
export function descriptionOf(tag: string) {
  const text = (declarationOf(tag) as { description?: string } | undefined)?.description?.trim() ?? "";
  const [lead = "", ...rest] = text.split(/\n\s*\n/);
  return { lead, details: rest.join("\n\n") };
}

/** The `@keyboard` rows of a component (custom-elements-manifest.config.mjs keeps them): keys and what they do. */
export function keyboardOf(tag: string): { keys: string; action: string }[] {
  return (declarationOf(tag) as { keyboard?: { keys: string; action: string }[] } | undefined)?.keyboard ?? [];
}

/** The `@a11y` notes of a component: one paragraph each. */
export function a11yOf(tag: string): string[] {
  return (declarationOf(tag) as { a11y?: string[] } | undefined)?.a11y ?? [];
}

/** Read-only properties, slots, events, parts, tokens and attributes without a property: the reference of a component. */
export function apiOf(tag: string) {
  const decl = declarationOf(tag);
  const rows = (items: Item[] | undefined, name = (i: Item) => i.name ?? "") =>
    (items ?? []).filter((i) => name(i)).map((i) => ({ name: name(i), description: i.description ?? "" }));
  const fields = new Set((decl?.members ?? []).map((m) => m.name));
  const readonly = (decl?.members ?? []).filter((m) => m.kind === "field" && !m.static && /\bread-only\b/i.test(m.description ?? ""));
  return {
    readonly: rows(readonly),
    slots: rows(decl?.slots, (i) => i.name || "(default)"),
    events: rows(decl?.events),
    parts: rows(decl?.cssParts),
    tokens: rows(decl?.cssProperties),
    attributes: rows((decl?.attributes ?? []).filter((a) => !(a.fieldName && fields.has(a.fieldName)))),
  };
}

export const componentArgTypes: ArgTypesEnhancer = (ctx) => {
  const out = { ...ctx.argTypes };
  // Args the story declares itself are wired by its render function: leave them as the story set them.
  const own = new Set(Object.keys(ctx.initialArgs ?? {}));
  for (const [key, type] of Object.entries(out)) {
    const category = type.table?.category;
    // A story that switched a control off means it.
    if (!category || type.control === false || (typeof type.control === "object" && type.control?.disable)) continue;
    if (own.has(key)) {
      // The story wires it; without a control of its own, take one from the type of its value.
      const v = ctx.initialArgs?.[key];
      if (!type.control && (typeof v === "boolean" || typeof v === "number")) out[key] = { ...type, control: { type: typeof v as "boolean" | "number" } };
      continue;
    }
    const description = typeof type.description === "string" ? type.description : "";
    const typeText = String(type.table?.type?.summary ?? "");
    const control = category === "properties" && !/\bread-only\b/i.test(description) && !INVISIBLE.test(key) ? controlFor(typeText) : null;
    out[key] = control ? { ...type, ...control } : { ...type, control: false };
  }
  return ordered(out);
};
