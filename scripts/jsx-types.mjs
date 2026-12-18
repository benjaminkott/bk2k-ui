// Writes dist/jsx.d.ts from custom-elements.json: the elements of the library as intrinsic elements of React 19 JSX.
// Then it type-checks scripts/jsx-types/sample.tsx against that file, so a change of the manifest or of the
// generator that breaks the types fails the build.
//
//   node scripts/jsx-types.mjs           write dist/jsx.d.ts and check the sample
//   node scripts/jsx-types.mjs --no-check  only write dist/jsx.d.ts
//
// The file holds types only. It imports the types of React ("react") and of the element classes (relative to dist/).
//
// What React 19 does with a custom element (measured in Chromium with react-dom 19.3):
// - A prop whose name is a property of the element sets the property. Other props set an attribute
//   (true: an empty attribute, false: no attribute, other values as text).
// - `on<event>` (the exact name of the event, for example `onchange`, `onsort`, `onloadmore`) adds a listener for
//   that event on the element. The handler gets the native event, also for an event that does not bubble.
//   React gives no warning.
// - `onChange` and `onInput` get a synthetic event for a `change` or `input` that bubbles. `onClick`, `onCopy` and
//   `onDrop` get the synthetic event of the native event (React listens for them at the root).
// - `onSelect`, `onToggle`, `onClose`, `onCancel`, `onLoad` and `onError` get nothing. `onSort` listens for `Sort`.
// - Hydration (hydrateRoot over the HTML of renderToString, react-dom 19.3.1) sets neither the properties nor the
//   `on<event>` listeners. Only the attributes of the server HTML and the handlers that React listens for at the root
//   (`onChange`, `onInput`, …) work. A later render sets only the props whose value changed. So an app that hydrates
//   gives properties and listeners through a ref: `bind()` in src/bind.ts.
// So each event of an element becomes a handler `on<event>`, with the type of `@fires {Type}` in the manifest
// (`CustomEvent<TableSortDetail>`, `ToggleEvent`). React's own camel-case handler for an event of the element goes
// away, except the ones above.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";

const manifest = JSON.parse(readFileSync("custom-elements.json", "utf8"));

// Each element of the library has an entry in the manifest. The analyzer reads `@tag` from the comment directly above
// the class: with a function or a constant between them, the element has no entry and no type.
const inManifest = new Set(manifest.modules.flatMap((m) => m.declarations ?? []).filter((d) => d.customElement).map((d) => d.tagName));
const tags = readFileSync("src/internal/elements.ts", "utf8").match(/libraryTags = "([^"]+)"/)[1].split(" ").map((t) => `bk-${t}`);
const lost = tags.filter((t) => !inManifest.has(t));
if (lost.length) {
  console.error(`✗ custom-elements.json has no entry for ${lost.join(", ")}. Put the comment with @tag directly above the class.`);
  process.exit(1);
}

// The camel-case handlers of React that work on a custom element (see above).
const reactHandlers = new Set(["onChange", "onInput", "onClick", "onCopy", "onDrop"]);
// Props that React handles itself: an element of the library does not get its own type for them.
const reactProps = new Set(["children", "key", "ref", "style", "className", "class", "dangerouslySetInnerHTML"]);
// Read-only members of Element and Node. React 19 sets a prop with such a name as a property and throws
// ("Cannot set property prefix"). An attribute with such a name (`prefix`) gets no prop, also not the one of React:
// the app gives the property (`prefixText`).
const readonlyMembers = new Set(["prefix", "localName", "namespaceURI", "tagName", "attributes", "classList", "shadowRoot", "nodeName", "nodeType", "ownerDocument", "childNodes", "firstChild", "lastChild", "parentNode", "parentElement", "baseURI", "isConnected"]);
// Names that TypeScript knows without an import, in the type of an event.
const globals = new Set(["Event", "CustomEvent", "ToggleEvent", "UIEvent", "FocusEvent", "KeyboardEvent", "MouseEvent", "PointerEvent", "DragEvent", "InputEvent", "SubmitEvent", "ClipboardEvent", "Record", "unknown", "any", "string", "number", "boolean", "null", "undefined", "void"]);

const quote = (s) => JSON.stringify(s);
const capital = (s) => s[0].toUpperCase() + s.slice(1);

const imports = new Map(); // module path -> Set of names
const use = (path, name) => {
  const from = `./${path.replace(/^src\//, "").replace(/\.ts$/, ".js")}`;
  if (!imports.has(from)) imports.set(from, new Set());
  imports.get(from).add(name);
};

// The names that a module exports: the exports in the manifest, and the types and interfaces in the source
// (the manifest does not list `export type X = …` and `export interface X`).
const exportsOf = new Map();
const exportedBy = (path) => {
  if (exportsOf.has(path)) return exportsOf.get(path);
  const mod = manifest.modules.find((m) => m.path === path);
  const names = new Set((mod?.exports ?? []).filter((e) => e.kind === "js").map((e) => e.name));
  for (const m of readFileSync(path, "utf8").matchAll(/^export (?:declare )?(?:type|interface) ([A-Za-z_$][\w$]*)/gm)) names.add(m[1]);
  exportsOf.set(path, names);
  return names;
};

// The module that declares a type: a re-export (`export type { X } from "./y.js"`) leads to the module it names.
// So each type comes in once, from one module, also when several modules re-export it.
const originOf = (path, name) => {
  for (const m of readFileSync(path, "utf8").matchAll(/^export (?:type )?\{([^}]*)\} from "([^"]+)"/gm)) {
    const names = m[1].split(",").map((n) => n.trim().replace(/^type\s+/, ""));
    if (names.includes(name)) return originOf(join(dirname(path), m[2]).replace(/\.js$/, ".ts"), name);
  }
  return path;
};
const typeFrom = new Map(); // type name -> module path
const useType = (path, name) => {
  if (!exportedBy(path).has(name)) return false;
  const origin = originOf(path, name);
  if (typeFrom.has(name) && typeFrom.get(name) !== origin) throw new Error(`two types have the name ${name}: in ${typeFrom.get(name)} and in ${origin}`);
  if (!typeFrom.has(name)) { typeFrom.set(name, origin); use(origin, name); }
  return true;
};

const elements = [];
for (const mod of manifest.modules) {
  const exported = exportedBy(mod.path);
  for (const decl of mod.declarations ?? []) {
    if (!decl.tagName?.startsWith("bk-") || !decl.customElement) continue;
    const cls = decl.name;
    if (!exported.has(cls)) throw new Error(`${mod.path} does not export ${cls} (the class of <${decl.tagName}>)`);
    use(mod.path, cls);
    const rows = [];
    const own = new Set();
    const add = (name, type, doc) => {
      if (own.has(name) || reactProps.has(name)) return;
      own.add(name);
      if (doc) rows.push(`    /** ${doc.replace(/\*\//g, "*\\/").replace(/\s+/g, " ").trim()} */`);
      rows.push(`    ${quote(name)}?: ${type};`);
    };
    const blocked = [];
    const fields = new Map((decl.members ?? []).filter((m) => m.kind === "field").map((m) => [m.name, m]));
    // Attributes. A name that is also the name of the property sets the property; another name sets the attribute,
    // so a value that is not text, a number or a boolean goes in as text (BkAttr).
    const camel = [];
    for (const attr of decl.attributes ?? []) {
      const field = attr.fieldName && fields.get(attr.fieldName);
      if (!field || (field.privacy && field.privacy !== "public")) continue; // `hidden`, `role`: React has them
      if (readonlyMembers.has(attr.name)) {
        blocked.push(attr.name);
        add(attr.fieldName, `${cls}[${quote(attr.fieldName)}]`, attr.description);
        continue;
      }
      const type = attr.name === attr.fieldName ? `${cls}[${quote(attr.fieldName)}]` : `BkAttr<${cls}[${quote(attr.fieldName)}]>`;
      add(attr.name, type, attr.description);
      if (attr.name !== attr.fieldName) camel.push(attr.fieldName);
    }
    // Properties without an attribute: React 19 sets them as properties (`rows`, `data`, `renderRow`).
    for (const field of fields.values()) {
      if (field.attribute || field.static || field.readonly || field.name.startsWith("_") || field.name.startsWith("#")) continue;
      if (field.privacy && field.privacy !== "public") continue;
      add(field.name, `${cls}[${quote(field.name)}]`, field.description);
    }
    // Events.
    const dropped = [...blocked];
    for (const event of decl.events ?? []) {
      if (!event.name) continue;
      const type = event.type?.text?.trim() || "Event";
      // The type of an inherited event comes from the module of the class that declares it.
      const base = event.inheritedFrom?.module;
      const from = !base ? mod.path : base.startsWith(".") ? join(dirname(mod.path), base).replace(/\.js$/, ".ts") : base.replace(/^\//, "");
      for (const id of type.match(/[A-Za-z_$][\w$]*/g) ?? []) {
        if (globals.has(id)) continue;
        if (!useType(from, id)) throw new Error(`${from}: the type of the event "${event.name}" names ${id}, which the module does not export`);
      }
      add(`on${event.name}`, `(event: ${type}) => void`, event.description);
      const reactName = `on${capital(event.name)}`;
      if (!reactHandlers.has(reactName)) dropped.push(reactName, `${reactName}Capture`);
    }
    const omitted = dropped.length ? ` | ${dropped.map(quote).join(" | ")}` : "";
    const camelProps = camel.length ? ` & BkProps<${cls}, ${camel.map(quote).join(" | ")}>` : "";
    elements.push(`  ${quote(decl.tagName)}: BkElementProps<${cls}, {\n${rows.join("\n")}\n  }${camelProps}${omitted ? `, ${omitted.slice(3)}` : ""}>;`);
  }
}

const importLines = [...imports].sort(([a], [b]) => a.localeCompare(b)).map(([from, names]) => `import type { ${[...names].sort().join(", ")} } from ${quote(from)};`);

const out = `// Generated by scripts/jsx-types.mjs from custom-elements.json. Do not edit.
//
// The elements of @bk2k/ui as intrinsic elements of React 19 JSX. Load the file once in the app:
//   /// <reference types="@bk2k/ui/jsx.d.ts" />
// - A prop with the name of an attribute (\`variant\`, \`sticky-header\`) or of a property (\`rows\`, \`renderRow\`).
// - A handler \`on<event>\` with the exact name of the event (\`onchange\`, \`onsort\`) gets the native event.
import type * as React from "react";
${importLines.join("\n")}

/** The value of an attribute that React sets as text: values that are not text, a number or a boolean go in as JSON. */
type BkAttr<T> = T extends string | number | boolean | null | undefined ? T : string;

/** The properties of an element whose attribute has another name, when the value is not text, a number or a boolean. */
type BkProps<E, K extends keyof E> = { [P in K as E[P] extends string | number | boolean | null | undefined ? never : P]?: E[P] };

/**
 * The props of an element: its own, then those of React for an HTML element without the ones that the element replaces.
 * \`autofocus\` is a property of each HTML element, and React 19 sets it. The types of React have only \`autoFocus\`.
 */
type BkElementProps<E, Own, Drop extends string = never> = Own & { autofocus?: boolean } &
  Omit<React.HTMLAttributes<E>, keyof Own | Drop> &
  React.ClassAttributes<E> & { class?: string };

declare module "react" {
  namespace JSX {
    interface IntrinsicElements {
${elements.map((e) => e.replace(/^/gm, "    ")).join("\n")}
    }
  }
}
`;
writeFileSync("dist/jsx.d.ts", out);
console.log(`wrote dist/jsx.d.ts (${elements.length} elements)`);

if (!process.argv.includes("--no-check")) {
  execFileSync("node_modules/.bin/tsc", ["-p", "scripts/jsx-types/tsconfig.json"], { stdio: "inherit" });
  console.log("✓ scripts/jsx-types/sample.tsx type-checks against dist/jsx.d.ts");
}
