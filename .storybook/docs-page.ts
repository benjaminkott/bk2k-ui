import { createElement as h, Fragment, type ReactNode } from "react";
import { Controls, Markdown, Primary, Stories, Title, useOf } from "@storybook/addon-docs/blocks";
import { apiOf, descriptionOf, type ApiRow } from "./component-args.js";

/**
 * The docs page of a component: short at the top, complete at the end.
 *
 * - The first paragraph of the description and the Playground with its properties. A family (`subcomponents` in the
 *   meta: a group and its items) shows one tab per element.
 * - The stories. They show the component in use; the page has no other prose.
 * - What a reader looks up rarely in a closed section: the rest of the description, read-only state,
 *   slots, events, parts, tokens.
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
    api(tags),
  );
}

const SECTIONS: [keyof ReturnType<typeof apiOf>, string][] = [
  ["readonly", "Read-only properties"], ["slots", "Slots"], ["events", "Events"], ["parts", "CSS parts"], ["tokens", "CSS custom properties"], ["attributes", "Attributes"],
];

function table(rows: ApiRow[]) {
  return h("table", { className: "bk-docs-api-table" },
    h("tbody", null, ...rows.map((r) => h("tr", { key: r.name },
      h("td", null, h("code", null, r.name)),
      h("td", null, r.description ? h(Markdown, null, r.description) : null)))));
}

function api(tags: string[]): ReactNode {
  const blocks = tags.flatMap((tag) => {
    const a = apiOf(tag);
    const { details } = descriptionOf(tag);
    const parts = [
      ...(details ? [h(Fragment, { key: "details" }, h("h4", null, "Details"), h(Markdown, null, details))] : []),
      ...SECTIONS.filter(([key]) => a[key].length).map(([key, label]) => h(Fragment, { key },
      h("h4", null, label),
      table(a[key]))),
    ];
    return parts.length ? [h(Fragment, { key: tag }, tags.length > 1 ? h("h3", null, h("code", null, `<${tag}>`)) : null, ...parts)] : [];
  });
  if (!blocks.length) return null;
  return h("details", { className: "bk-docs-api" }, h("summary", null, "Details and API: read-only properties, slots, events, parts, tokens"), ...blocks);
}
