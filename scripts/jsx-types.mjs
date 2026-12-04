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
// - `onChange` and `onInput` get a synthetic event for a `change` or `input` that bubbles.
// - `onSelect`, `onToggle`, `onClose`, `onCancel`, `onLoad` and `onError` get nothing. `onSort` listens for `Sort`.
// So each event of an element becomes a handler `on<event>`. React's own camel-case handler for an event of the
// element goes away, except `onChange` and `onInput`.
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";

const manifest = JSON.parse(readFileSync("custom-elements.json", "utf8"));

// The camel-case handlers of React that work on a custom element (see above).
const reactHandlers = new Set(["onChange", "onInput"]);
// Props that React handles itself: an element of the library does not get its own type for them.
const reactProps = new Set(["children", "key", "ref", "style", "className", "class", "dangerouslySetInnerHTML"]);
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

const elements = [];
for (const mod of manifest.modules) {
  const exported = new Set((mod.exports ?? []).filter((e) => e.kind === "js").map((e) => e.name));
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
    const fields = new Map((decl.members ?? []).filter((m) => m.kind === "field").map((m) => [m.name, m]));
    // Attributes. A name that is also the name of the property sets the property; another name sets the attribute,
    // so a value that is not text, a number or a boolean goes in as text (BkAttr).
    const camel = [];
    for (const attr of decl.attributes ?? []) {
      const field = attr.fieldName && fields.get(attr.fieldName);
      if (!field || (field.privacy && field.privacy !== "public")) continue; // `hidden`, `role`: React has them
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
    const dropped = [];
    for (const event of decl.events ?? []) {
      // An event without a description is not from `@fires`: the analyzer reads it from code (a false name).
      if (!event.name || !event.description) continue;
      let type = event.type?.text?.trim() || "Event";
      for (const id of type.match(/[A-Za-z_$][\w$]*/g) ?? []) {
        if (globals.has(id)) continue;
        if (!exported.has(id)) throw new Error(`${mod.path}: the type of the event "${event.name}" names ${id}, which the module does not export`);
        use(mod.path, id);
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

/** The props of an element: its own, then those of React for an HTML element without the ones that the element replaces. */
type BkElementProps<E, Own, Drop extends string = never> = Own &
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
