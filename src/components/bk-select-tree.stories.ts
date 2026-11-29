import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-select-tree.js";
import "./bk-stack.js";
import "./bk-tree-item.js";

type Args = {
  label: string; hint: string; error: string; placeholder?: string; size: string; multiple: boolean; search: boolean; clearable: boolean; required: boolean; disabled: boolean;
};

const categories = () => html`
  <bk-tree-item value="clothing" label="Clothing" icon="folder" expanded>
    <bk-tree-item value="shirts" label="Shirts"></bk-tree-item>
    <bk-tree-item value="shoes" label="Shoes">
      <bk-tree-item value="sneakers" label="Sneakers"></bk-tree-item>
      <bk-tree-item value="boots" label="Boots"></bk-tree-item>
    </bk-tree-item>
  </bk-tree-item>
  <bk-tree-item value="accessories" label="Accessories" icon="folder">
    <bk-tree-item value="bags" label="Bags"></bk-tree-item>
    <bk-tree-item value="belts" label="Belts"></bk-tree-item>
    <bk-tree-item value="hats" label="Hats" disabled></bk-tree-item>
  </bk-tree-item>
  <bk-tree-item value="gift-cards" label="Gift cards"></bk-tree-item>`;

const meta = {
  title: "Forms/Select Tree",
  component: "bk-select-tree",
  args: { label: "Category", hint: "Choose where the product belongs.", error: "", placeholder: "Choose a category…", size: "md", multiple: false, search: false, clearable: false, required: false, disabled: false },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-select-tree class="demo-w-sm" name="category" label=${a.label} hint=${a.hint} error=${a.error} placeholder=${ifDefined(a.placeholder)}
      size=${a.size} ?multiple=${a.multiple} ?search=${a.search} ?clearable=${a.clearable} ?required=${a.required} ?disabled=${a.disabled}>${categories()}</bk-select-tree>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A select whose popup is a `bk-tree`: the `<bk-tree-item>` children are the data. A click on a node picks it; the chevron opens a branch. */
export const Playground: Story = {};

/** `size` sets the height of the box. */
export const Sizes: Story = {
  render: () => html`<bk-stack class="demo-w-sm">
    ${["sm", "md", "lg"].map((s) => html`<bk-select-tree size=${s} aria-label=${s} placeholder="Choose a category…">${categories()}</bk-select-tree>`)}
  </bk-stack>`,
};

/** `multiple` gives every row a check box. Checking a branch checks its leaves; a partly checked branch shows a dash. The box names a branch when all its leaves are checked. */
export const Multiple: Story = {
  args: { multiple: true, label: "Categories", hint: "Check a branch to take everything below it.", placeholder: "Choose categories…", clearable: true },
};

/** `search` adds a field above the tree. The rows that match stay, with their parents; Arrow down moves into the tree. */
export const Search: Story = {
  args: { search: true, label: "Category", hint: "Open the list and type to filter." },
};

/** `selected` on an item chooses it at the start; the branches above it are open when the popup opens. */
export const Preselected: Story = {
  render: () => html`<bk-select-tree class="demo-w-sm" label="Category" name="category">
    <bk-tree-item value="clothing" label="Clothing"><bk-tree-item value="shirts" label="Shirts"></bk-tree-item><bk-tree-item value="boots" label="Boots" selected></bk-tree-item></bk-tree-item>
    <bk-tree-item value="gift-cards" label="Gift cards"></bk-tree-item>
  </bk-select-tree>`,
};

/** Hover, keyboard focus, invalid, required and disabled. */
export const States: Story = {
  parameters: { width: "2xl" },
  render: () => html`<bk-grid min="260px" class="demo-grid-start">
    <bk-select-tree label="Default" placeholder="Choose…">${categories()}</bk-select-tree>
    <bk-select-tree data-state="hover" label="Hover" placeholder="Choose…">${categories()}</bk-select-tree>
    <bk-select-tree data-state="focus" label="Focus" placeholder="Choose…">${categories()}</bk-select-tree>
    <bk-select-tree label="Invalid" error="Something is wrong." placeholder="Choose…">${categories()}</bk-select-tree>
    <bk-select-tree label="Required" required placeholder="Choose…">${categories()}</bk-select-tree>
    <bk-select-tree label="Disabled" disabled placeholder="Choose…">${categories()}</bk-select-tree>
  </bk-grid>`,
};

/** In a form: `multiple` submits one entry per checked leaf, `required` needs one. */
export const InAForm: Story = {
  name: "In a form (required)",
  render: () => html`<form class="demo-w-sm" @submit=${(e: SubmitEvent) => {
      e.preventDefault();
      toast(`Submitted: ${new URLSearchParams(new FormData(e.target as HTMLFormElement) as unknown as Record<string, string>).toString() || "(nothing)"}`, { tone: "success" });
    }}>
    <bk-stack>
      <bk-select-tree name="category" label="Categories" multiple required search hint="Check at least one leaf.">${categories()}</bk-select-tree>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Submit</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
    </bk-stack>
  </form>`,
};

/** The texts of the search field and the empty result come from the page language. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-select-tree class="demo-w-sm" label="Kategorie" search placeholder="Kategorie wählen…">${categories()}</bk-select-tree></div>`,
};
