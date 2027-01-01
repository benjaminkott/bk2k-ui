// Checks how the elements use the browser. Each expensive thing has one shared module, and an element uses only that:
//   element     each element extends BkElement (internal/element.ts), which loads parts late and settles `updateComplete`
//   observer    resizeObserver(), mutationObserver() (internal/server.ts), watchSize() (internal/layout.ts)
//   lifecycle   no read of the layout in the constructor, connectedCallback, willUpdate, render, firstUpdated, updated: readSoon(), LayoutController
//   bars        each browser that a script or the tests start shows its scroll bars, as for a user
//   slotted     no pseudo-element inside :is() or :where(): the browser drops it without an error, and the rule never applies
//   example     each example app has a row in BUILDING.md, "Start from an example"
// An exception has its reason in a comment on the line or directly above it: `// structure-ok: <reason>`.
// Usage: node scripts/structure.mjs [--count]
import { globSync, readFileSync } from "node:fs";
import { parseSync } from "oxc-parser";

const SHARED = { element: ["src/internal/element.ts"], observer: ["src/internal/server.ts", "src/internal/layout.ts", "src/internal/resolve-length.ts"] };
const LIFECYCLE = new Set(["constructor", "connectedCallback", "scheduleUpdate", "performUpdate", "update", "willUpdate", "render", "firstUpdated", "updated"]);
const READS = new Set(["getBoundingClientRect", "getClientRects", "offsetWidth", "offsetHeight", "offsetTop", "offsetLeft", "offsetParent", "clientWidth", "clientHeight", "scrollWidth", "scrollHeight", "scrollTop", "scrollLeft", "innerWidth", "innerHeight", "scrollIntoView", "innerText", "scrollTo", "scrollBy", "getBBox", "getComputedTextLength", "checkVisibility", "elementFromPoint", "elementsFromPoint"]);
const FORCING = new Set(["getComputedStyle", "revealInside", "resolveLength"]);
/** A callback of these runs at once, as a part of the method. */
const AT_ONCE = new Set(["map", "filter", "forEach", "some", "every", "find", "findIndex", "findLast", "findLastIndex", "flatMap", "reduce", "sort", "from", "repeat", "untracked"]);

const files = globSync("src/{components,charts,internal}/**/*.ts").filter((f) => !/\.(test|stories)\.ts$|\/late\/|\/i18n\//.test(f)).sort();
const faults = [];
for (const file of files) {
  const text = readFileSync(file, "utf8"), lines = text.split("\n"), { program } = parseSync(file, text);
  const starts = [0];
  for (let i = 0; i < text.length; i++) if (text[i] === "\n") starts.push(i + 1);
  const lineOf = (at) => { let a = 0, b = starts.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (starts[m] <= at) a = m; else b = m - 1; } return a; };
  const excused = (at) => { const n = lineOf(at); if (lines[n].includes("structure-ok:")) return true; for (let i = n - 1; i >= 0 && /^\s*\/\//.test(lines[i]); i--) if (lines[i].includes("structure-ok:")) return true; return false; };
  const fault = (rule, at, message) => { if (!SHARED[rule]?.includes(file) && !excused(at)) faults.push({ rule, file, line: lineOf(at) + 1, message }); };

  /** Calls `see` for each node. `into(fn, parent)` says whether to go into a nested function. */
  const walk = (node, see, into = () => true, parent) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) { for (const n of node) walk(n, see, into, parent); return; }
    if (typeof node.type !== "string") return;
    if (parent && /^(ArrowFunctionExpression|FunctionExpression|FunctionDeclaration)$/.test(node.type) && !into(node, parent)) return;
    see(node, parent);
    for (const key in node) if (key !== "type" && key !== "start" && key !== "end") walk(node[key], see, into, node);
  };

  const functions = new Map();
  walk(program.body, (n) => {
    if (n.type === "FunctionDeclaration" && n.id) functions.set(n.id.name, n.body);
    if (n.type === "NewExpression" && /^(Resize|Mutation)Observer$/.test(n.callee.name ?? "")) fault("observer", n.start, `new ${n.callee.name}()`);
    if (n.type === "MethodDefinition" && ["scheduleUpdate", "getUpdateComplete"].includes(n.key.name)) fault("element", n.start, `${n.key.name}() of its own: use renderParts() and settling()`);
    if (/^Class/.test(n.type) && n.superClass?.name === "LitElement") fault("element", n.start, "extends LitElement, not BkElement");
  });

  walk(program.body, (cls) => {
    if (cls.type !== "ClassBody") return;
    const members = new Map();
    for (const m of cls.body) if (m.key?.name) members.set(m.key.name, m.type === "MethodDefinition" ? m.value.body : m.value);
    const seen = new Set();
    const follow = (body, path) => {
      if (!body || seen.has(body)) return;
      seen.add(body);
      walk(body, (n, parent) => {
        // The reason at a call holds for all that the call reads.
        if ((n.type === "MemberExpression" || n.type === "CallExpression") && excused(n.start)) return;
        if (n.type === "MemberExpression" && !n.computed) {
          const name = n.property.name;
          // A write of the scroll position reads the layout too. A property of the element itself with such a name does not.
          if (READS.has(name) && (n.object.type !== "ThisExpression" || !members.has(name))) fault("lifecycle", n.property.start, `${path} reads ${name}`);
          else if (n.object.type === "ThisExpression" && members.has(name)) {
            const m = members.get(name), called = parent.type === "CallExpression" && parent.callee === n;
            const getter = cls.body.some((c) => c.kind === "get" && c.key.name === name);
            if (getter) follow(m, `${path} > ${name}`);
            else if (called) follow(m?.type === "ArrowFunctionExpression" ? m.body : m, `${path} > ${name}`);
          }
        }
        if (n.type === "CallExpression" && n.callee.type === "Identifier") {
          if (FORCING.has(n.callee.name)) fault("lifecycle", n.start, `${path} calls ${n.callee.name}()`);
          else if (functions.has(n.callee.name)) follow(functions.get(n.callee.name), `${path} > ${n.callee.name}`);
        }
      }, (fn, parent) => parent.type === "CallExpression" && (parent.callee === fn || AT_ONCE.has(parent.callee.property?.name ?? parent.callee.name)));
    };
    for (const [name, body] of members) if (LIFECYCLE.has(name)) follow(body, name);
  });
}
// Each example app is in the table "Start from an example" of BUILDING.md, so the apps find it and its code.
const guide = readFileSync("BUILDING.md", "utf8");
for (const file of globSync("src/stories/examples/*/*.stories.ts")) if (!guide.includes(`/${file.slice(0, file.lastIndexOf("/"))})`)) faults.push({ rule: "example", file, line: 1, message: 'has no row in "Start from an example" (BUILDING.md)' });
// Playwright hides the scroll bars without this option. `launch` is the variable of pool() in scripts/storybook.mjs, which has it.
for (const file of ["vitest.config.ts", ...globSync("{scripts,site,bin,src}/**/*.{mjs,ts}")]) {
  if (file === "scripts/structure.mjs") continue;
  const text = readFileSync(file, "utf8");
  for (const m of text.matchAll(/\bchromium\.launch\w*\(.*|\bprovider: playwright\(.*/g)) if (!/--hide-scrollbars|SCROLL_BARS|launch\(launch\)/.test(m[0])) faults.push({ rule: "bars", file, line: text.slice(0, m.index).split("\n").length, message: 'starts a browser without ignoreDefaultArgs: ["--hide-scrollbars"]' });
}
for (const file of globSync("src/**/*.ts")) {
  const text = readFileSync(file, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  for (const m of text.matchAll(/:(?:is|where)\(/g)) {
    let depth = 1, i = m.index + m[0].length;
    for (; i < text.length && depth && text[i] !== "{" && text[i] !== "`"; i++) {
      if (text[i] === "(") depth++;
      else if (text[i] === ")") depth--;
      else if (text[i] === ":" && text[i + 1] === ":") { faults.push({ rule: "slotted", file, line: text.slice(0, i).split("\n").length, message: "has a pseudo-element inside :is(): write one selector for each" }); break; }
    }
  }
}
const by = {};
for (const f of faults) (by[f.rule] ??= []).push(f);
if (process.argv.includes("--count")) { for (const [rule, list] of Object.entries(by)) console.log(`${rule}: ${list.length} in ${new Set(list.map((f) => f.file)).size} files`); process.exit(0); }
for (const [rule, list] of Object.entries(by)) for (const f of list) console.log(`✗ ${rule} ${f.file}:${f.line} ${f.message}`);
console.log(faults.length ? `✗ ${faults.length} places do not use the shared modules (scripts/structure.mjs tells how)` : `✓ ${files.length} modules use the browser through the shared modules`);
process.exit(faults.length ? 1 : 0);
