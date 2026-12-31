/**
 * Library-wide API and styling conventions (see AGENTS.md "API conventions").
 * Reads the Custom Elements Manifest and the component sources.
 */
import { describe, expect, it } from "vitest";
import manifest from "../custom-elements.json";

type Decl = { tagName?: string; attributes?: { name: string; type?: { text: string } }[] };
const elements = (manifest.modules as { declarations?: Decl[] }[]).flatMap((m) => m.declarations ?? []).filter((d) => d.tagName);
const sources = import.meta.glob("./components/bk-*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
const componentSources = Object.entries(sources).filter(([f]) => !/\.(stories|test)\.ts$/.test(f));

const TONES = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];
// bk-stat adds `xl`: the highlight figure of a marketing page (a value of twice the display size), not a control height.
const SIZE_EXCEPTIONS: Record<string, string[]> = { "bk-avatar": ["xs", "sm", "md", "lg", "xl"], "bk-icon": ["xs", "sm", "md", "lg", "xl"], "bk-dialog": ["sm", "md", "lg", "full"], "bk-drawer": ["sm", "md", "lg", "full"], "bk-swatch": ["xs", "sm", "md", "lg"], "bk-stat": ["sm", "md", "lg", "xl"] };
const literals = (type = "") => [...type.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
const attr = (d: Decl, name: string) => d.attributes?.find((a) => a.name === name);

describe("API conventions", () => {
  it("visual style is `variant`, never `look`/`appearance`", () => {
    const bad = elements.filter((d) => attr(d, "look") || attr(d, "appearance")).map((d) => d.tagName);
    expect(bad).toEqual([]);
  });

  it("tone values come from the shared set", () => {
    const bad = elements.flatMap((d) => literals(attr(d, "tone")?.type?.text).filter((v) => !TONES.includes(v)).map((v) => `${d.tagName}: ${v}`));
    expect(bad).toEqual([]);
  });

  it("every sized element offers sm, md and lg (and nothing else unless excepted)", () => {
    const bad: string[] = [];
    for (const d of elements) {
      const a = attr(d, "size");
      if (!a) continue;
      const values = literals(a.type?.text);
      if (!values.length) continue; // aliased type: checked in its own module
      const allowed = SIZE_EXCEPTIONS[d.tagName!] ?? ["sm", "md", "lg"];
      for (const need of ["sm", "md", "lg"]) if (!values.includes(need)) bad.push(`${d.tagName}: missing ${need}`);
      for (const v of values) if (!allowed.includes(v)) bad.push(`${d.tagName}: unexpected ${v}`);
    }
    expect(bad).toEqual([]);
  });

  it("layout primitives take spacing and distribution from tokens and regions, never `gap`/`justify`", () => {
    const bad = elements.filter((d) => ["bk-stack", "bk-lines", "bk-cluster", "bk-grid"].includes(d.tagName!) && (attr(d, "gap") || attr(d, "justify")))
      .map((d) => d.tagName);
    expect(bad).toEqual([]);
    const usage = import.meta.glob(["./**/*.ts", "!./**/*.test.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    const used = Object.entries(usage).flatMap(([f, src]) => [...src.matchAll(/<bk-(?:stack|lines|cluster|grid)\b[^>]*\s(gap|justify)=/g)].map((m) => `${f}: ${m[1]}`));
    expect(used).toEqual([]);
  });

  it("elements that name themselves use `heading`, never `title`", () => {
    expect(elements.filter((d) => attr(d, "title")).map((d) => d.tagName)).toEqual([]);
  });
});

describe("documentation conventions", () => {
  // Docs render JSDoc as Markdown: a bare <tag> becomes live HTML and an indented example is not a
  // code block. Tags go in `code`, examples in ```html fences.
  const descriptions = (o: unknown, at = ""): [string, string][] =>
    Array.isArray(o) ? o.flatMap((x) => descriptions(x, at))
    : o && typeof o === "object" ? Object.entries(o).flatMap(([k, v]) =>
      (k === "description" || k === "summary") && typeof v === "string" ? [[at, v] as [string, string]] : descriptions(v, (o as { name?: string }).name ?? at))
    : [];
  it("JSDoc is Markdown-safe: tags in code spans, examples in fences", () => {
    const bad = descriptions(manifest.modules).flatMap(([at, text]) => {
      const prose = text.replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
      return [...prose.matchAll(/<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?>|^ {2,}</gm)].map((m) => `${at}: ${m[0]}`);
    });
    expect(bad).toEqual([]);
  });
});

describe("token naming", () => {
  // Row items (items, menu items, nav items, accordion triggers, tabs, segments, options) name the
  // same state and the same property with the same words: --bk-<c>-hover-bg, -pressed-bg,
  // -icon-color, -fg, -font-size, -font-weight (the state before the property).
  const ROW_ITEMS = ["bk-item", "bk-menu-item", "bk-nav", "bk-nav-item", "bk-nav-group", "bk-accordion", "bk-accordion-item",
    "bk-tabs", "bk-tabs-item", "bk-segmented", "bk-segmented-item", "bk-listbox", "bk-command-menu"];
  const OLD: [RegExp, string][] = [
    [/-(?:bg|fg|color|border)-(?:hover|pressed|active)$/, "put the state before the property (-hover-fg)"],
    [/-(?:hover|pressed|active)$/, "name the property (-hover-bg, -pressed-bg)"],
    [/-active-(?:bg|fg|color|border)$/, "a highlight is -hover-*, a press is -pressed-*"],
    [/-(?:icon|chevron)-fg$/, "an icon colour is -icon-color"],
    [/-(?:title|heading|label|description|text)-(?:size|weight)$/, "text size and weight are -font-size / -font-weight"],
  ];
  type Props = { tagName?: string; cssProperties?: { name: string }[] };
  it("row items use one scheme for state, icon and text tokens", () => {
    const bad = (elements as Props[]).filter((d) => ROW_ITEMS.includes(d.tagName!)).flatMap((d) =>
      (d.cssProperties ?? []).flatMap((p) => {
        const rule = OLD.find(([rx]) => rx.test(p.name));
        return rule ? [`${d.tagName}: ${p.name}: ${rule[1]}`] : [];
      }));
    expect(bad).toEqual([]);
  });
});

describe("documentation conventions", () => {
  // These components listen for keys and give the user no key: they watch what the user does.
  const NO_KEYS = new Set(["bk-columns", "bk-error-summary"]);
  it("a component that handles keys documents them with `@keyboard`", () => {
    const bad = Object.entries(sources)
      .filter(([file, src]) => !/\.(stories|test)\.ts$/.test(file) && /@keydown|"keydown"/.test(src) && !/^ \* @keyboard /m.test(src))
      .map(([file]) => file.replace(/^.*\/(bk-[^/]+)\.ts$/, "$1"))
      .filter((name) => !NO_KEYS.has(name));
    expect(bad).toEqual([]);
  });
});

describe("styling conventions", () => {
  // Spacing and shadows: no literal pixel values except 1px (hairlines), also not as var() fallbacks.
  const SPACING = /(?:^|[;{\s])((?:padding|margin|gap|row-gap|column-gap|inset|top|right|bottom|left|box-shadow)(?:-[a-z-]+)?)\s*:\s*([^;}`]*)/g;
  it("a private variable carries the name of its component or its shared module: --_bk-<name>-<what>", () => {
    // A private variable inherits into slotted content and into nested components. A plain name (--_h) of an outer
    // component reaches an inner component that reads the same name.
    const all = import.meta.glob(["./components/*.ts", "./internal/**/*.ts", "./charts/**/*.ts", "!./**/*.test.ts", "!./**/*.stories.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    const bad = Object.entries(all).flatMap(([file, src]) => [...new Set([...src.matchAll(/--_[a-zA-Z0-9][\w-]*/g)].map((m) => m[0]))]
      .filter((v) => !v.startsWith("--_bk-")).map((v) => `${file}: ${v}`));
    expect(bad).toEqual([]);
  });

  it("spacing and shadows use tokens, not pixel literals", () => {
    const bad: string[] = [];
    for (const [file, src] of componentSources) {
      const css = [...src.matchAll(/css`([\s\S]*?)`/g)].map((m) => m[1]).join("\n");
      for (const m of css.matchAll(SPACING)) {
        const value = m[2];
        if (/\b(?!1px\b)(?:[2-9]|\d{2,})(?:\.\d+)?px\b|\b0\.\d+px\b/.test(value)) bad.push(`${file.replace("./components/", "")}: ${m[1]}: ${value.trim()}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it("hairlines read --bk-border-width", () => {
    const bad = [...componentSources].flatMap(([file, src]) =>
      [...src.matchAll(/css`([\s\S]*?)`/g)].flatMap((m) => [...m[1].matchAll(/[^;{}\n]*1px (?:solid|dashed|dotted)[^;}\n]*/g)].map((d) => `${file}: ${d[0].trim()}`)));
    expect(bad).toEqual([]);
  });

  it("components share internals instead of copying them", () => {
    const bad: string[] = [];
    for (const [file, src] of componentSources) {
      if (/clip-path:\s*inset\(50%\)/.test(src)) bad.push(`${file}: own sr-only style (use srOnly)`);
      if (/assignedNodes\(\{ flatten: true \}\)\.some/.test(src)) bad.push(`${file}: own slot-content check (use SlotController / slotHasContent)`);
      if (/typed \+=|this\.typed\b/.test(src)) bad.push(`${file}: own typeahead (use Typeahead)`);
      if (/^\s*\[hidden\] \{/m.test(src)) bad.push(`${file}: own [hidden] rule (in base)`);
      if (/\.footer ::slotted\(bk-bar\)/.test(src)) bad.push(`${file}: own footer fill (use footerRegion)`);
    }
    expect(bad).toEqual([]);
  });

  it("templates have no style attributes: a strict CSP blocks them, styleMap sets the properties through the CSSOM", () => {
    // `style-src 'self'` without 'unsafe-inline' blocks every inline style attribute: a static one, an interpolated one
    // and one in markup that the code builds as a string. `style=${styleMap(…)}` with the `styleMap` of
    // internal/style-map.ts is allowed: it sets each property through the CSSOM. Lit's `styleMap` writes the attribute on
    // the first render.
    const all = import.meta.glob(["./**/*.ts", "!./**/*.test.ts", "!./**/test-utils.ts", "!./**/*.stories.ts", "!./stories/**", "!./**/*.d.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    const bad = Object.entries(all).flatMap(([file, src]) => {
      const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      const lit = file === "./internal/style-map.ts" ? [] : [...code.matchAll(/import \{[^}]*\bstyleMap\b[^}]*\} from "lit\/directives\/style-map\.js"/g)];
      return [...code.matchAll(/\bstyle=(?!\$\{styleMap\()[^\s>]*|setAttribute\(\s*["']style["']/g), ...lit].map((m) => `${file}: ${m[0]}`);
    });
    expect(bad).toEqual([]);
  });
});

describe("story conventions", () => {
  const stories = import.meta.glob(["./**/*.stories.ts", "./stories/**/*.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
  // Opening tags of overlay elements; quoted attribute values are removed before looking for `open`.
  const TAG = /<bk-(dialog|drawer|command-palette|lightbox|popover|menu|shortcuts)\b((?:[^>"]|"[^"]*")*)>/g;
  it("story descriptions are Markdown-safe: tags in code spans (docs render them as Markdown)", () => {
    const bad = Object.entries(stories).filter(([file]) => file.endsWith(".stories.ts")).flatMap(([file, src]) =>
      [...src.matchAll(/\/\*\*((?:(?!\*\/)[\s\S])*)\*\/\s*export const/g)].flatMap((m) => {
        const prose = m[1].replace(/```[\s\S]*?```/g, "").replace(/`[^`]*`/g, "");
        return [...prose.matchAll(/<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?>/g)].map((t) => `${file}: ${t[0]}`);
      }));
    expect(bad).toEqual([]);
  });

  it("the title of the stories is the tag without `bk-` and without the word of its group", () => {
    const bad = Object.entries(stories).filter(([file]) => /components\/bk-[^/]+\.stories\.ts$/.test(file)).flatMap(([file, src]) => {
      const title = /^  title: "([^"]+)"/m.exec(src)?.[1] ?? "", tag = /^  component: "bk-([^"]+)"/m.exec(src)?.[1];
      if (!tag) return [];
      const [group, name] = title.toLowerCase().replace(/ /g, "-").split("/");
      return [tag, tag.replace(`${group.replace(/s$/, "")}-`, "")].includes(name) ? [] : [`${file}: ${title}`];
    });
    expect(bad).toEqual([]);
  });

  it("stories push nothing to the end with inline auto margins (regions and bk-bar place it)", () => {
    const bad = Object.entries(stories).flatMap(([f, src]) => [...src.matchAll(/style="[^"]*margin-(?:inline-start|inline-end|left|right)\s*:\s*auto/g)].map(() => f));
    expect(bad).toEqual([]);
  });

  it("stories have no inline styles: sizing via parameters.width, layout via primitives, demo looks via preview.css", () => {
    // Allowed: a style that only sets custom properties, which shows the token API (`--bk-x: …`).
    const tokensOnly = (s: string) => s.split(";").map((d) => d.trim()).filter(Boolean).every((d) => d.startsWith("--"));
    const bad = Object.entries(stories).flatMap(([f, src]) => [
      ...[...src.matchAll(/\sstyle="([^"]*)"/g)].filter((m) => !tokensOnly(m[1])).map((m) => `${f}: style="${m[1]}"`),
      ...[...src.matchAll(/\sstyle=\$\{/g)].map(() => `${f}: style=\${…}`),
    ]);
    expect(bad).toEqual([]);
  });

  it("stories have no style block of their own: demo classes are in .storybook/preview.css", () => {
    // The page that bk-preview shows in its frame is a document of its own.
    const CONTENT = ["./components/bk-preview.stories.ts"];
    const bad = Object.entries(stories).filter(([file, src]) => /^\.\/components\//.test(file) && /<style[\s>]/.test(src) && !CONTENT.includes(file)).map(([file]) => file);
    expect(bad).toEqual([]);
  });

  it("interaction states use data-state (set where a real pointer or Tab lands), not pseudo selectors", () => {
    const bad = Object.entries(stories).flatMap(([f, src]) => [
      ...(/\bpseudo:\s*\{/.test(src) ? [`${f}: parameters.pseudo`] : []),
      ...[...src.matchAll(/class="[^"]*\bst?-(hover|active|focus|within)\b/g)].map((m) => `${f}: class st-${m[1]}`),
    ]);
    expect(bad).toEqual([]);
  });

  it("stories never open overlays on load", () => {
    const bad: string[] = [];
    for (const [file, src] of Object.entries(stories)) {
      for (const m of src.matchAll(TAG)) {
        const attrs = m[2].replace(/"[^"]*"/g, '""');
        if (/(^|\s)(\?open=\$\{|open(\s|=|$))/.test(attrs)) bad.push(`${file}: <bk-${m[1]} … open>`);
      }
      for (const m of src.matchAll(/play:\s*async[\s\S]*?\n {2}\},?\n/g)) if (/\.show\(|\.open\s*=\s*true|showModal\(/.test(m[0])) bad.push(`${file}: play() opens an overlay`);
    }
    expect(bad).toEqual([]);
  });

  /* The stories of a component have one structure: the same names for the same things, in one order. */
  const RANK = (name: string) =>
    name === "Playground" ? 0
    : ["Variants", "VariantsAndTones", "Tones", "Colours", "Hues"].includes(name) ? 1
    : name === "Sizes" ? 2
    : /^Do(nt)?[A-Z]/.test(name) ? 3 // usage guidance: the docs page shows each DoX beside its DontX
    : name === "States" ? 4
    : /^In(A|An|The)?[A-Z]/.test(name) && name !== "InTheMiddle" ? 5
    : name === "Localized" ? 6
    : ["Persisted", "Tokens"].includes(name) ? 7
    : 3;
  const RENAMED: Record<string, string> = { InteractionStates: "States", InForm: "InAForm", InCard: "InACard", InDialog: "InADialog",
    German: "Localized", Locales: "Localized", Language: "Localized", Colors: "Colours", BrokenPicture: "BrokenImage", TonesAndVariants: "VariantsAndTones" };
  it("component stories start with Playground, use the shared names and keep the shared order", () => {
    const bad: string[] = [];
    for (const [file, src] of Object.entries(stories)) {
      if (!/^\.\/components\/[^/]+\.stories\.ts$/.test(file)) continue;
      const names = [...src.matchAll(/^export const (\w+): Story/gm)].map((m) => m[1]);
      if (names[0] !== "Playground") bad.push(`${file}: the first story is ${names[0]}, not Playground`);
      for (const n of names) if (RENAMED[n]) bad.push(`${file}: ${n} is called ${RENAMED[n]}`);
      names.forEach((n, k) => { if (k && RANK(n) < RANK(names[k - 1])) bad.push(`${file}: ${n} comes before ${names[k - 1]}`); });
    }
    expect(bad).toEqual([]);
  });

  it("usage stories come in pairs: every DoX has a DontX right after it, and the reverse", () => {
    const bad: string[] = [];
    for (const [file, src] of Object.entries(stories)) {
      const names = [...src.matchAll(/^export const (\w+): Story\w*/gm)].map((m) => m[1]);
      names.forEach((n, k) => {
        const m = /^(Do|Dont)([A-Z]\w*)$/.exec(n);
        if (!m) return;
        const partner = m[1] === "Do" ? `Dont${m[2]}` : `Do${m[2]}`;
        const at = names.indexOf(partner);
        if (at < 0) bad.push(`${file}: ${n} has no ${partner}`);
        else if (m[1] === "Do" && at !== k + 1) bad.push(`${file}: ${partner} does not follow ${n}`);
      });
    }
    expect(bad).toEqual([]);
  });
});

describe("package.json exports", () => {
  it("each module in src has an entry, so an app does not load the whole library for it", async () => {
    const pkg = (await import("../package.json")).default as { exports: Record<string, unknown> };
    // Without an entry on purpose: index (the entry "."), the script `auto` (loaded by its path) and the helpers of the tests.
    const all = Object.keys(import.meta.glob(["./*.ts", "!./*.test.ts", "!./*.d.ts", "!./index.ts", "!./auto.ts", "!./test-*.ts"]));
    expect(all).toContain("./transition.ts");
    expect(all.filter((file) => !(file.replace(/\.ts$/, ".js") in pkg.exports))).toEqual([]);
  });
});

describe("package.json sideEffects", () => {
  // A bundler drops a module that `sideEffects` does not list when an app imports it only for its effect
  // (`import "@bk2k/ui/icons/home.js"`). Every module that does something at load must match an entry.
  it("lists every module that registers, defines or imports for an effect at load", async () => {
    const pkg = (await import("../package.json")).default as { sideEffects: string[] };
    const globs = pkg.sideEffects.map((g) => new RegExp(`^${g.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*\*\//g, "(.*/)?").replace(/\*/g, "[^/]*")}$`));
    const all = import.meta.glob(["./**/*.ts", "!./**/*.test.ts", "!./**/*.stories.ts", "!./stories/**", "!./**/*.d.ts", "!./test-setup.ts", "!./testing.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    const effect = /^(import ["'][^"']+["'];|[A-Za-z_$][\w$.]*\(.*\);)$/m;
    const missing = Object.entries(all)
      .filter(([, src]) => effect.test(src.replace(/\/\*[\s\S]*?\*\//g, "")))
      .map(([f]) => `./dist/${f.slice(2).replace(/\.ts$/, ".js")}`)
      .filter((f) => !globs.some((g) => g.test(f)));
    expect(missing).toEqual([]);
  });
});

describe("element imports", () => {
  // An app imports only the elements that it uses. A component defines each element that its templates render: a
  // side-effect import (`import "./bk-x.js"`) or a late load (`#bk/internal/late/<component>.js`).
  const late = import.meta.glob("./internal/late/*.ts", { query: "?raw", import: "default", eager: true }) as Record<string, string>;
  // Elements that a component renders on purpose without its import: the app imports them. Say why for each.
  const APP_IMPORTS: Record<string, string[]> = {};

  /** The raw text of each html`` template of the code, with the templates in its expressions. */
  function htmlTemplates(code: string): string[] {
    // Reads a template literal from its backtick; returns the index after the closing backtick.
    const template = (start: number): number => {
      let i = start + 1;
      while (i < code.length && code[i] !== "`") {
        if (code[i] === "\\") i += 2;
        else if (code[i] === "$" && code[i + 1] === "{") i = expression(i + 2);
        else i++;
      }
      return i + 1;
    };
    // Reads an expression `${…}` from its first character; returns the index after the closing brace.
    const expression = (start: number): number => {
      let i = start;
      let depth = 1;
      while (i < code.length && depth) {
        const c = code[i];
        if (c === "`") { i = template(i); continue; }
        if (c === '"' || c === "'") { i++; while (i < code.length && code[i] !== c) i += code[i] === "\\" ? 2 : 1; }
        else if (c === "{") depth++;
        else if (c === "}") depth--;
        i++;
      }
      return i;
    };
    const out: string[] = [];
    let next = 0;
    for (const m of code.matchAll(/\bhtml`/g)) {
      if (m.index < next) continue;
      next = template(m.index + 4);
      out.push(code.slice(m.index + 4, next));
    }
    return out;
  }

  it("a component imports or loads late each element that its templates render", () => {
    const bad: string[] = [];
    for (const [file, src] of componentSources) {
      const self = file.replace(/^.*\/(bk-[^/]+)\.ts$/, "$1");
      // Only html`` templates render elements. Comments and css`` blocks also name elements, but render none.
      const code = src.replace(/\/\*[\s\S]*?\*\//g, "").replace(/^\s*\/\/.*$/gm, "");
      const rendered = new Set(htmlTemplates(code).flatMap((t) => [...t.matchAll(/<(bk-[a-z0-9-]+)/g)].map((m) => m[1])));
      const loaded = new Set([...code.matchAll(/^import\s+(?!type\b)(?:[^"';]*?from\s+)?["']\.\/(bk-[a-z0-9-]+)\.js["']/gm)].map((m) => m[1]));
      for (const m of code.matchAll(/["']#bk\/internal\/late\/([\w-]+)\.js["']/g)) {
        for (const t of (late[`./internal/late/${m[1]}.ts`] ?? "").matchAll(/["'](bk-[a-z0-9-]+)["']:/g)) loaded.add(t[1]);
      }
      const allowed = APP_IMPORTS[self] ?? [];
      for (const tag of rendered) if (tag !== self && !loaded.has(tag) && !allowed.includes(tag)) bad.push(`${self}: <${tag}>`);
    }
    expect(bad).toEqual([]);
  });

  it("an example imports each element that it renders, and never the whole library", () => {
    // An example page loads only what it draws. An element that only another module imports can go missing later.
    const examples = import.meta.glob(["./stories/examples/**/*.ts", "!./stories/examples/demo-logos.stories.ts"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    const bad: string[] = [];
    for (const [file, src] of Object.entries(examples)) {
      const code = src.replace(/^\s*(?:\/\*[\s\S]*?\*\/|\/\/.*$)/gm, "");
      if (/^import\s+(?!type\b)[^;]*["'][./]+\/(?:index|demo-logos)\.js["']/m.test(code)) bad.push(`${file}: imports the whole library or all demo logos`);
      const loaded = new Set([...code.matchAll(/^import\s+(?!type\b)(?:[^"';]*?from\s+)?["'][./]+\/components\/(bk-[a-z0-9-]+)\.js["']/gm)].map((m) => m[1]));
      for (const tag of new Set([...code.matchAll(/<(bk-[a-z0-9-]+)|createElement\("(bk-[a-z0-9-]+)"/g)].map((m) => m[1] ?? m[2]))) if (!loaded.has(tag)) bad.push(`${file}: <${tag}>`);
    }
    expect(bad).toEqual([]);
  });
});

describe("images in the stylesheets of the stories", () => {
  // The browser resolves a relative url() of a custom property where the component uses it: a build then loses the image.
  it("no custom property contains a relative url()", () => {
    const sheets = import.meta.glob(["./stories/**/*.css", "../.storybook/*.css"], { query: "?raw", import: "default", eager: true }) as Record<string, string>;
    expect(Object.keys(sheets).length).toBeGreaterThan(5);
    const found = Object.entries(sheets).flatMap(([file, css]) => [...css.matchAll(/--[\w-]+:[^;{}]*url\((?!["']?(?:data:|https?:|\/|#))[^;]*/g)].map((m) => `${file}: ${m[0]}`));
    expect(found).toEqual([]);
  });
});
