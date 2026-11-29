import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import "../../components/bk-chip.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-input-search.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-lines.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Search Results",
  parameters: {
    width: "lg",
    docs: {
      description: {
        component: `The answer to a query: what was found, where it is, the sentence around the match, and what kind of thing it is.

- **A hit** is a \`bk-item\` with \`href\`: the whole row is one link, named by its title. Rows of a \`bk-item-group\`.
- **Where it is** (the path of the page) is plain text in the description, not links inside the link.
- **The match** is marked with \`highlight\` on \`bk-text\`, in the title and in the snippet. The highlight is the query, never a guess.
- **The kind** (guide, reference, record) is a \`bk-chip\` in \`end\`: a word, not only a colour.
- **The count** stands above the list in a polite live region, as a plural message of the app.
- **No results** is a \`bk-empty-state\` that names the query and says what to try.`,
      },
    },
  },
} satisfies Meta;
export default meta;

type Hit = { title: string; path: string; text: string; kind: string; href: string };

const HITS: Hit[] = [
  { title: "Set the tokens", path: "Guides › Theming", kind: "Guide", href: "#tokens",
    text: "Every component reads public tokens that fall back to the global ones. Set the base colours and the knobs in one bridge file." },
  { title: "Spacing tokens", path: "Reference › Foundations", kind: "Reference", href: "#spacing",
    text: "Paddings, margins and gaps read the spacing tokens, scaled by --bk-space-scale." },
  { title: "Colour palettes", path: "Guides › Theming", kind: "Guide", href: "#palettes",
    text: "A palette sets the six base colours. All other colours derive from them as tokens in both themes." },
  { title: "Export the invoices", path: "Help › Billing", kind: "Help", href: "#export",
    text: "Open Billing, choose the period and press Export. The file arrives by e-mail." },
];

const plural = new Intl.PluralRules("en");
const count = (n: number) => `${n} ${plural.select(n) === "one" ? "result" : "results"}`;

const words = (q: string) => q.toLowerCase().split(/\s+/).filter(Boolean);
const find = (q: string) => HITS.filter((h) => words(q).every((w) => `${h.title} ${h.text} ${h.path}`.toLowerCase().includes(w)));

const results = (q: string) => {
  const found = find(q);
  if (!found.length) {
    return html`<bk-empty-state icon="search-off" heading=${`No results for “${q}”`} level="2">
      Check the spelling, or search for a shorter word.
    </bk-empty-state>`;
  }
  return html`<bk-item-group label="Results">
    ${found.map((h) => html`<bk-item href=${h.href}>
      <bk-text highlight=${q}>${h.title}</bk-text>
      <bk-lines slot="description">
        <bk-text variant="small" faint>${h.path}</bk-text>
        <bk-text variant="small" muted highlight=${q}>${h.text}</bk-text>
      </bk-lines>
      <bk-chip slot="end" size="sm">${h.kind}</bk-chip>
    </bk-item>`)}
  </bk-item-group>`;
};

const page = (initial: string) => {
  const root = document.createElement("div");
  let query = initial;
  const draw = () => render(html`<bk-stack>
    <bk-input-search label="Search the documentation" .value=${query}
      @input=${(e: Event) => { query = (e.target as HTMLInputElement).value; draw(); }}></bk-input-search>
    <bk-text variant="small" muted role="status">${query.trim() ? count(find(query).length) : ""}</bk-text>
    ${query.trim() ? results(query.trim()) : ""}
  </bk-stack>`, root);
  draw();
  return root;
};

/** Results for "tokens": each hit with its place, the sentence around the match and its kind. Type to search again. */
export const Results: StoryObj = { render: () => page("tokens") };

/** No hit: the empty state names the query and says what to try. */
export const NoResults: StoryObj = { name: "No results", render: () => page("tokenz") };
