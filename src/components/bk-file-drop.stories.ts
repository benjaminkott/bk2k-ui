import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-file-drop.js";
import "./bk-bar.js";
import "./bk-button.js";
import "./bk-stack.js";

type Args = { label: string; hint: string; accept: string; size: "sm" | "md" | "lg"; multiple: boolean; required: boolean; disabled: boolean };

const meta = {
  title: "Forms/File Drop",
  component: "bk-file-drop",
  args: { label: "Attachments", hint: "PNG, JPG or PDF, up to 10 MB each", accept: "image/png,image/jpeg,.pdf", size: "md", multiple: true, required: false, disabled: false },
  parameters: { width: "md" },
  render: (a) => html`<bk-file-drop name="attachments" label=${a.label} hint=${a.hint} accept=${a.accept} size=${a.size}
    ?multiple=${a.multiple} ?required=${a.required} ?disabled=${a.disabled}></bk-file-drop>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const sampleFiles = () => [
  new File([new Uint8Array(482_000)], "site-plan.pdf", { type: "application/pdf" }),
  new File([new Uint8Array(2_350_000)], "front-view-with-a-rather-long-file-name.jpg", { type: "image/jpeg" }),
  new File([new Uint8Array(912)], "notes.txt", { type: "text/plain" }),
];

/** A drop zone for files, with a control for each property. */
export const Playground: Story = {};

/** `size` sets the padding, text size and icon size of the zone. */
export const Sizes: Story = {
  render: () => html`<bk-stack>
    <bk-file-drop label="Small" size="sm"></bk-file-drop>
    <bk-file-drop label="Medium" size="md"></bk-file-drop>
    <bk-file-drop label="Large" size="lg"></bk-file-drop>
  </bk-stack>`,
};

/** The chosen files show as a list below the zone; each has a remove button. */
export const WithFiles: Story = {
  name: "With files",
  render: () => html`<bk-file-drop name="files" label="Documents" multiple .files=${sampleFiles()}></bk-file-drop>`,
};

/** Without `multiple` a new file replaces the chosen one. The default slot changes the prompt. */
export const Single: Story = {
  render: () => html`<bk-file-drop name="reference" label="Reference image" accept="image/*">Drop, paste or</bk-file-drop>`,
};

/** `folders`: the zone takes folders too. A dropped or chosen folder gives all its files, and each keeps its path. */
export const Folders: Story = {
  render: () => html`<bk-file-drop name="site" label="Site" hint="A folder with an index.html, or single files" folders></bk-file-drop>`,
};

/** A disabled zone shows its files and takes no new ones. */
export const Disabled: Story = {
  render: () => html`<bk-file-drop label="Attachments" disabled multiple .files=${sampleFiles().slice(0, 1)}></bk-file-drop>`,
};

/** In a form: `required` blocks the submit until a file is chosen; reset clears the list. */
export const InAForm: Story = {
  name: "In a form",
  render: () => html`<form @submit=${(e: SubmitEvent) => e.preventDefault()}>
    <bk-stack>
      <bk-file-drop name="cv" label="CV" accept=".pdf" hint="A PDF file" required></bk-file-drop>
      <bk-bar><bk-button slot="end" type="reset" variant="ghost">Reset</bk-button><bk-button slot="end" type="submit" variant="solid" tone="accent">Send</bk-button></bk-bar>
    </bk-stack>
  </form>`,
};
