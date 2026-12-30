import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import type { SearchDetail, SearchQualifier } from "./bk-input-search.js";
import "./bk-input-search.js";
import "./bk-button.js";
import "./bk-grid.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; error: string; value: string; placeholder: string; size: string; required: boolean; disabled: boolean };

const qualifiers: SearchQualifier[] = [
  { key: "status", label: "Status", values: ["open", "in progress", "closed"] },
  { key: "owner", label: "Owner" },
  { key: "type", label: "File type", values: [{ value: "pdf", label: "PDF" }, { value: "png", label: "PNG" }] },
  { key: "archived", label: "Archived", type: "boolean" },
];
const found = (e: Event) => toast(`Search: ${(e as CustomEvent<SearchDetail>).detail.query || "(empty)"}`);

const meta = {
  title: "Forms/Input Search",
  component: "bk-input-search",
  parameters: { width: "md" },
  args: { label: "Search", hint: "Try status:open owner:alex", error: "", value: "status:open", placeholder: "Search tickets…", size: "md", required: false, disabled: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-input-search name="q" label=${a.label} hint=${a.hint} error=${ifDefined(a.error || undefined)} value=${a.value}
    placeholder=${a.placeholder} size=${a.size} ?required=${a.required} ?disabled=${a.disabled} .qualifiers=${qualifiers} @search=${found}></bk-input-search>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Type `key:value` and a space: the filter turns into a token. ↓ lists the qualifiers; Backspace in an empty field edits the last token. Enter searches. */
export const Playground: Story = {};

/** `suggest` loads the values of a qualifier from a server while the user types after the colon. */
export const AsyncValues: Story = {
  name: "Async values",
  render: () => html`<bk-input-search label="Search" hint="Type owner: and a name." .qualifiers=${[{ key: "owner", label: "Owner" }, { key: "status", label: "Status", values: ["open", "closed"] }]}
    .suggest=${async (_key: string, query: string) => {
      await new Promise((r) => setTimeout(r, 400));
      return ["Alex Rivera", "Sam Lee", "Jo Park"].filter((n) => n.toLowerCase().includes(query.toLowerCase()));
    }} @search=${found}></bk-input-search>`,
};

/** The one large search of a start page: `size="lg"` with tokens. `results` names a list: ↓ goes to its first row, ↑ in the first row goes back. Alt + ↓ opens the suggestions. */
export const LargeSearch: Story = {
  name: "Large search",
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    <bk-input-search size="lg" clearable aria-label="Search" placeholder="Search…" value="status:open invoice" results="large-search-results" .qualifiers=${qualifiers}
      style="--bk-field-height-lg: 4.25rem; --bk-field-padding-lg: var(--bk-space-5); --bk-field-radius: var(--bk-radius-full); --bk-field-icon-size: var(--bk-icon-lg); --bk-input-search-font-size: var(--bk-text-xl)"></bk-input-search>
    <bk-item-group id="large-search-results" label="Results">
      ${["Invoice 1042", "Invoice 1043", "Invoice 1051"].map((name) => html`<bk-item href="#" description="Open, due in 12 days">${name}</bk-item>`)}
    </bk-item-group>
  </bk-stack>`,
};

/** Hover, focus, an error and a disabled field. */
export const States: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-grid min="md" align="start">
    <bk-input-search label="Default" placeholder="Search…" .qualifiers=${qualifiers}></bk-input-search>
    <bk-input-search data-state="hover" data-state-part="input" label="Hover" placeholder="Search…" .qualifiers=${qualifiers}></bk-input-search>
    <bk-input-search data-state="focus" data-state-part="input" label="Focus" placeholder="Search…" .qualifiers=${qualifiers}></bk-input-search>
    <bk-input-search label="With tokens" value="status:open owner:alex" .qualifiers=${qualifiers}></bk-input-search>
    <bk-input-search label="Invalid" error="Enter a search." .qualifiers=${qualifiers}></bk-input-search>
    <bk-input-search label="Disabled" disabled placeholder="Search…" .qualifiers=${qualifiers}></bk-input-search>
  </bk-grid>`,
};

/** A search that is part of a form submits the query under its `name`. */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${(e: SubmitEvent) => { e.preventDefault(); toast(`Submitted: ${new FormData(e.target as HTMLFormElement).get("q")}`); }}>
    <bk-stack>
      <bk-input-search name="q" label="Search" value='owner:"Alex Rivera" invoice' .qualifiers=${qualifiers} clearable></bk-input-search>
      <bk-button type="submit" variant="solid" tone="accent">Search</bk-button>
    </bk-stack>
  </form>`,
};

/** The count of filters and the button names follow the language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-input-search label="Suche" value="status:open owner:alex" .qualifiers=${qualifiers}></bk-input-search></div>`,
};
