import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { toast } from "./bk-toast-group.js";
import "./bk-button.js";
import "./bk-listbox-search.js";
import "./bk-popover.js";
import type { BkListboxSearch } from "./bk-listbox-search.js";

type Args = { resetLabel?: string; applyLabel?: string; label: string; size: string; density: string; pinSelected: boolean; placeholder: string };

const labels = ["Bug", "Design", "Docs", "Release", "Backoffice", "Billing", "Onboarding", "Performance", "Security", "Accessibility", "Translation", "Zürich office"];
const opts = labels.map((l) => html`<option value=${l.toLowerCase()}>${l}</option>`);
const report = (e: Event) => toast(`Filter: ${(e.currentTarget as BkListboxSearch).values.join(", ") || "none"}`);

const meta = {
  title: "Forms/Listbox Search",
  component: "bk-listbox-search",
  parameters: { width: "xs" },
  args: { label: "Labels", size: "md", density: "default", pinSelected: false, placeholder: "" },
  argTypes: {
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    density: { control: "inline-radio", options: ["compact", "default", "comfortable"] },
    resetLabel: { control: false }, applyLabel: { control: false },
  },
  render: (a) => html`<bk-listbox-search label=${a.label} size=${a.size} density=${a.density} ?pin-selected=${a.pinSelected}
    placeholder=${a.placeholder} .values=${["bug", "docs"]} @change=${report}>${opts}</bk-listbox-search>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A search field, a multi list and a footer with the count, Reset and Apply. Typing filters the options; `change` fires on Apply and Reset. */
export const Playground: Story = {};

/** Options as data; `pin-selected` lists the chosen options first. */
export const PinSelected: Story = {
  name: "Pin selected",
  argTypes: { pinSelected: { control: false } },
  render: () => html`<bk-listbox-search label="Labels" pin-selected .options=${labels.map((l) => ({ value: l.toLowerCase(), label: l }))} .values=${["security", "zürich office"]} @change=${report}></bk-listbox-search>`,
};

/** The content goes in a `bk-popover`; a button with the count opens it. */
export const InAPopover: Story = {
  name: "In a popover",
  argTypes: { label: { control: false }, size: { control: false }, density: { control: false }, pinSelected: { control: false }, placeholder: { control: false } },
  render: () => html`<bk-popover>
    <bk-button slot="trigger" icon-end="chevron-down">Labels</bk-button>
    <bk-listbox-search label="Labels" .values=${["bug"]} @change=${(e: Event) => { report(e); (e.currentTarget as HTMLElement).closest("bk-popover")?.hide(); }}>${opts}</bk-listbox-search>
  </bk-popover>`,
};
