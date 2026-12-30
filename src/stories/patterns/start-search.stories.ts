import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render } from "lit";
import type { BkRadioGroup } from "../../components/bk-radio-group.js";
import "../../components/bk-empty-state.js";
import "../../components/bk-input-text.js";
import "../../components/bk-page-section.js";
import "../../components/bk-radio-group.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";
import { photos } from "../photos.js";

const meta = {
  title: "Patterns/Start Search",
  parameters: {
    stage: "full",
    docs: {
      description: {
        component: `A search that everything starts with: one large field, and the results as pictures under it.

- **The field** is a \`bk-input-text type="search" size="lg"\`. Its height, its shape, its text and its icon come from tokens. It is the one large field of the app.
- **↓ goes to the results**, ↑ in their first row goes back to the field. \`results\` names the results by their \`id\`.
- **The results** are one choice: a \`bk-radio-group variant="card"\` with \`hide-control\`. With \`activation="manual"\` the arrow keys look around, and Enter, Space or a click opens the result.
- **The count** is in a polite live region, so a screen reader says how many results a word has.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const PICTURES = Object.entries(photos).map(([id, photo]) => ({ id, ...photo }));
const find = (query: string) => {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  return PICTURES.filter(({ alt }) => words.every((w) => alt.toLowerCase().includes(w)));
};
const plural = new Intl.PluralRules("en");

/** Type "sea", press ↓ and move through the pictures. Enter opens one. ↑ in the first row goes back to the field. */
export const Pictures: StoryObj = {
  render: () => {
    const root = document.createElement("div");
    let query = "";
    let opened = "";
    const draw = () => {
      const found = find(query);
      render(html`<bk-page-section width="wide"><bk-stack>
        <bk-text variant="h1">Find a picture</bk-text>
        <bk-input-text type="search" size="lg" clearable autocomplete="off" aria-label="Find a picture" placeholder="Sea, sauna, bread…" results="pictures" .value=${query}
          style="--bk-field-height-lg: 4.25rem; --bk-field-padding-lg: var(--bk-space-5); --bk-field-radius: var(--bk-radius-full); --bk-field-icon-size: var(--bk-icon-lg); --bk-input-font-size: var(--bk-text-xl)"
          @input=${(e: Event) => { query = (e.currentTarget as HTMLInputElement).value; opened = ""; draw(); }}></bk-input-text>
        <bk-text variant="small" muted role="status">${opened ? `Opened: ${opened}` : `${found.length} ${plural.select(found.length) === "one" ? "picture" : "pictures"}`}</bk-text>
        <div id="pictures">${found.length
          ? html`<bk-radio-group aria-label="Pictures" variant="card" orientation="horizontal" hide-control activation="manual"
              style="--bk-radio-media-ratio: 4 / 3; --bk-radio-group-card-min-width: var(--bk-width-2xs)"
              @click=${(e: Event) => {
                if (!(e.target as Element).closest("bk-radio")) return;
                opened = photos[(e.currentTarget as BkRadioGroup).value as keyof typeof photos].alt;
                draw();
              }}>
              ${found.map(({ id, src, alt }) => html`<bk-radio value=${id} aria-label=${alt}><img slot="media" src=${src} alt=""></bk-radio>`)}
            </bk-radio-group>`
          : html`<bk-empty-state icon="search-off" heading=${`No pictures for “${query}”`} level="2">Check the spelling, or search for a shorter word.</bk-empty-state>`}</div>
      </bk-stack></bk-page-section>`, root);
    };
    draw();
    return root;
  },
};
