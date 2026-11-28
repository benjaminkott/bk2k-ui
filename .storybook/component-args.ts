import { html, nothing } from "lit";
import { Directive, directive, type ChildPart } from "lit/directive.js";
import type { ArgTypesEnhancer, Decorator, StoryContext } from "@storybook/web-components-vite";

/**
 * Controls that do something, and only those.
 *
 * The manifest gives each component a row per property, attribute, event, slot, part and token.
 * `componentArgTypes` keeps all rows as documentation but gives a control only to properties a
 * control can drive (booleans, numbers, strings, string-literal unions) and that show on screen;
 * attribute rows that only repeat a property are hidden (the property row names the attribute).
 * A story's render function applies the args it declares; `applyComponentArgs` sets the other
 * controlled properties on every element of the story's component (reset: the documented default).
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

function apply(root: ParentNode | null, ctx: StoryContext) {
  const tag = typeof ctx.component === "string" ? ctx.component : undefined;
  if (!root || !tag) return;
  const own = new Set(Object.keys(ctx.initialArgs));
  for (const el of root.querySelectorAll<HTMLElement>(tag)) {
    let applied = APPLIED.get(el);
    if (!applied) APPLIED.set(el, (applied = new Set()));
    for (const [key, type] of Object.entries(ctx.argTypes)) {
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
 * a form (`name`, `value`, the reset defaults `defaultValue`/`defaultChecked`), are results rather
 * than settings (`returnValue`), or accessible names that override a built-in text (`closeLabel`).
 */
const INVISIBLE = /^(persistKey|scrollKey|storageKey|name|value|form|htmlFor|returnValue)$|^default[A-Z]|.Label$/;

/**
 * The order of the properties in the table: what the element says, how it looks, its state; then
 * everything else in source order; then links and form wiring; read-only members last. Inherited
 * members (a form field's `label`, `size`, `disabled`) so stand where they belong, not at the end.
 */
const FIRST = [
  // Content
  "label", "heading", "level", "hint", "description", "value", "placeholder",
  // Look
  "variant", "tone", "size", "density",
  // State
  "disabled", "disabledReason", "readonly", "required", "optional", "invalid", "error", "loading",
  "checked", "indeterminate", "selected", "pressed", "current", "open",
];
const LAST = ["href", "target", "rel", "download", "name", "form", "htmlFor", "persistKey"];

function rank(key: string, type: { description?: unknown; table?: { readonly?: boolean } }) {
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
    if (category === "attributes") {
      const prop = out[camel(key)];
      if (prop?.table?.category === "properties") {
        out[key] = { ...type, table: { ...type.table, disable: true } };
        const propDescription = typeof prop.description === "string" ? prop.description : "";
        out[camel(key)] = { ...prop, description: `Attribute \`${key}\`. ${propDescription}` };
        continue;
      }
    }
    const typeText = String(type.table?.type?.summary ?? "");
    const control = category === "properties" && !/\bread-only\b/i.test(description) && !INVISIBLE.test(key) ? controlFor(typeText) : null;
    out[key] = control ? { ...type, ...control } : { ...type, control: false };
  }
  return ordered(out);
};
