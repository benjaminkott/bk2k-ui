import { createElement as h, Fragment, useContext, type ReactNode } from "react";
import { Controls, DocsContext, DocsStory, Markdown, Primary, Stories, Title, useOf } from "@storybook/addon-docs/blocks";
import { a11yOf, apiOf, descriptionOf, keyboardOf, type ApiRow } from "./component-args.js";

/**
 * The docs page of a component: short at the top, complete at the end.
 *
 * - The first paragraph of the description and the Playground with its properties. A family (`subcomponents` in the
 *   meta: a group and its items) shows one tab per element.
 * - The stories. They show the component in use; the page has no other prose.
 * - Usage: the `DoX` and `DontX` stories side by side, a pair per row (the Stories block leaves them out,
 *   see `isUsageStory`).
 * - What a reader looks up rarely in a closed section: the rest of the description, the keyboard
 *   (`@keyboard`) and accessibility (`@a11y`) notes, read-only state, slots, events, parts, tokens.
 */
export function DocsPage() {
  const { preparedMeta } = useOf("meta", ["meta"]);
  const tags = [preparedMeta.component, ...Object.values(preparedMeta.subcomponents ?? {})].filter((t): t is string => typeof t === "string");
  return h(Fragment, null,
    h(Title),
    // The element to write: the name of the entry is a title, the tag is what goes into the markup.
    tags.length ? h("p", { className: "bk-docs-tags" }, ...tags.flatMap((t, i) => [i ? " " : "", h("code", { key: t }, `<${t}>`)])) : null,
    tags[0] ? h(Markdown, null, descriptionOf(tags[0]).lead) : null,
    h(Primary),
    h(Controls),
    h(Stories, { includePrimary: false }),
    h(Usage),
    api(tags),
  );
}

/** A `DoX` or `DontX` story (id `…--do-x`, `…--dont-x`): it stands under Usage, not in the list of stories. */
export const isUsageStory = (id: string) => /--(do|dont)-/.test(id);

/** The Do and Don't stories side by side: each `DoX` with its `DontX`. */
function Usage() {
  const context = useContext(DocsContext);
  const stories = context.componentStories().filter((s) => isUsageStory(s.id));
  if (!stories.length) return null;
  const topic = (id: string) => id.replace(/^.*--(do|dont)-/, "");
  const topics = [...new Set(stories.map((s) => topic(s.id)))];
  return h(Fragment, null,
    h("h2", { className: "bk-docs-usage-heading" }, "Usage"),
    ...topics.map((t) => h("div", { key: t, className: "bk-docs-usage" },
      ...stories.filter((s) => topic(s.id) === t).sort((a, b) => (a.id.includes("--do-") ? -1 : 1) - (b.id.includes("--do-") ? -1 : 1))
        .map((s) => h("div", { key: s.id, className: s.id.includes("--dont-") ? "bk-docs-dont" : "bk-docs-do" },
          h(DocsStory, { of: s.moduleExport, expanded: true, __forceInitialArgs: true }))))));
}

const SECTIONS: [keyof ReturnType<typeof apiOf>, string][] = [
  ["readonly", "Read-only properties"], ["slots", "Slots"], ["events", "Events"], ["parts", "CSS parts"], ["tokens", "CSS custom properties"], ["attributes", "Attributes"],
];

/**
 * The keys of a `@keyboard` row as keycaps: `,` separates alternatives, `+` the keys of a chord.
 * A description of keys ("Any letter", "Arrow keys") has a space and shows as text, not as a keycap.
 */
const keys = (text: string) => text.split(/\s*,\s*/).flatMap((key, i) => [
  i ? h("span", { key: `s${i}`, className: "bk-docs-api-sep" }, " or ") : null,
  ...key.split(/\s*\+\s*/).flatMap((part, j) => [j ? " + " : null, /\s/.test(part) ? h("span", { key: `${i}-${j}` }, part) : h("kbd", { key: `${i}-${j}` }, part)]),
]);

/** A group of rows in the API table: a heading row, then one row per name. */
const group = (label: string, rows: { name: ReactNode; key: string; description: string }[]) =>
  h("tbody", { key: label },
    h("tr", { className: "bk-docs-api-group" }, h("th", { colSpan: 2, scope: "colgroup" }, label)),
    ...rows.map((r) => h("tr", { key: r.key },
      h("td", null, r.name),
      h("td", null, r.description ? h(Markdown, null, r.description) : null))));

function api(tags: string[]): ReactNode {
  const found = new Set<string>();
  const blocks = tags.flatMap((tag) => {
    const a = apiOf(tag);
    const { details } = descriptionOf(tag);
    const keyboard = keyboardOf(tag);
    const a11y = a11yOf(tag);
    const groups = [
      ...(keyboard.length ? [group("Keyboard", keyboard.map((k) => ({ key: k.keys, name: keys(k.keys), description: k.action })))] : []),
      ...SECTIONS.filter(([key]) => a[key].length).map(([key, label]) =>
        group(label, a[key].map((r) => ({ key: r.name, name: h("code", null, r.name), description: r.description })))),
    ];
    if (keyboard.length) found.add("keyboard");
    if (a11y.length) found.add("accessibility");
    SECTIONS.forEach(([key, label]) => a[key].length && found.add(label.startsWith("CSS") ? label : label.toLowerCase()));
    const parts = [
      ...(details ? [h("section", { key: "details", className: "bk-docs-api-prose" }, h("h4", null, "Details"), h(Markdown, null, details))] : []),
      ...(a11y.length ? [h("section", { key: "a11y", className: "bk-docs-api-prose" }, h("h4", null, "Accessibility"), ...a11y.map((text, i) => h(Markdown, { key: i }, text)))] : []),
      ...(groups.length ? [h("table", { key: "table", className: "bk-docs-api-table sb-unstyled" },
        h("thead", null, h("tr", null, h("th", { scope: "col" }, "Name"), h("th", { scope: "col" }, "Description"))),
        ...groups)] : []),
    ];
    return parts.length ? [h("div", { key: tag, className: "bk-docs-api-element" }, tags.length > 1 ? h("h3", null, h("code", null, `<${tag}>`)) : null, ...parts)] : [];
  });
  if (!blocks.length) return null;
  const list = [...found].join(", ");
  return h("details", { className: "bk-docs-api" },
    h("summary", null, h("span", { className: "bk-docs-api-title" }, "Details and API"), h("span", { className: "bk-docs-api-contents" }, list.charAt(0).toUpperCase() + list.slice(1))),
    ...blocks);
}
