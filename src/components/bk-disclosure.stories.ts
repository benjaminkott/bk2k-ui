import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-app-state.js";
import "./bk-code.js";
import "./bk-disclosure.js";
import "./bk-icon.js";
import "./bk-spinner.js";
import "./bk-stack.js";
import "./bk-surface.js";
import "./bk-text.js";

type Args = { label: string; open: boolean; variant: "inline" | "row" | "thread"; size: "sm" | "md" | "lg"; faint: boolean; disabled: boolean };

const meta = {
  title: "Display/Disclosure",
  component: "bk-disclosure",
  parameters: { width: "md" },
  args: { label: "Ran git log --oneline", open: false, variant: "inline", size: "md", faint: false, disabled: false },
  render: (a) => html`<bk-disclosure label=${a.label} ?open=${a.open} variant=${a.variant} size=${a.size} ?faint=${a.faint} ?disabled=${a.disabled}>
    <bk-code wrap>35976d8 bk-dialog: a scrolled body keeps a gap to the footer
7c0a141 bk-nav-item: end marks and actions of a two-line row</bk-code>
  </bk-disclosure>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** Open, with its content under the line. */
export const Open: Story = { args: { open: true } };

/** A status after the triangle: a running step, a failed one. */
export const WithStatus: Story = {
  name: "With status",
  argTypes: { label: { control: false }, variant: { control: false } },
  render: () => html`<bk-stack>
    <bk-disclosure label="Running npm run storybook"><bk-spinner slot="end" variant="pulse"></bk-spinner>Output</bk-disclosure>
    <bk-disclosure label="Ran 2 commands, read api.ts"><bk-icon slot="end" name="error"></bk-icon>Steps</bk-disclosure>
  </bk-stack>`,
};

/** A long text gives way with an ellipsis before the status at the end: the elapsed time stays whole. */
export const LongTextWithStatus: Story = {
  name: "Long text with status",
  parameters: { width: "xs" },
  argTypes: { label: { control: false }, variant: { control: false } },
  render: () => html`<bk-stack>
    <bk-disclosure label="Running git status, then a long chain of commands that does not fit into the line">
      <bk-spinner slot="end" variant="pulse"></bk-spinner><bk-text slot="end" variant="small" faint tabular>42 s</bk-text>Output</bk-disclosure>
    <bk-disclosure variant="row" label="Running git status, then a long chain of commands that does not fit into the line">
      <bk-spinner slot="end" variant="pulse"></bk-spinner><bk-text slot="end" variant="small" faint tabular>42 s</bk-text>Output</bk-disclosure>
  </bk-stack>`,
};

/** The `start` slot leads the text with an icon. A long text gives way with an ellipsis; the icon stays whole. */
export const WithIcon: Story = {
  name: "With icon",
  argTypes: { label: { control: false }, variant: { control: false } },
  render: () => html`<bk-stack>
    <bk-disclosure label="npm test output"><bk-icon slot="start" name="terminal"></bk-icon><bk-code wrap>Tests 412 passed</bk-code></bk-disclosure>
    <bk-disclosure label="The user wants the story to show a running step, so the list needs a spinner at the end of the line and a failed step next to it">
      <bk-icon slot="start" name="info"></bk-icon>Text</bk-disclosure>
  </bk-stack>`,
};

/** `variant="thread"`: the open content sits on a guide line that runs down from the icon, for a thought or a thread of messages. */
export const Thread: Story = {
  argTypes: { label: { control: false }, variant: { control: false } },
  args: { open: true },
  render: (a) => html`<bk-disclosure variant="thread" label="Thinking" ?open=${a.open}><bk-icon slot="start" name="info"></bk-icon>
    The test fails because the mock answers before the form is saved. Moving the assertion after the save fixes it.</bk-disclosure>`,
};

/** `variant="row"`: the steps of a group as rows of one surface, with a line between them. */
export const Rows: Story = {
  argTypes: { label: { control: false }, open: { control: false }, variant: { control: false } },
  render: () => html`<bk-surface layer="raised" padding="none" radius="md">
    <bk-disclosure variant="row" label="Ran git status" open><bk-code wrap>nothing to commit, working tree clean</bk-code></bk-disclosure>
    <bk-disclosure variant="row" label="Read src/api.ts">142 lines</bk-disclosure>
    <bk-disclosure variant="row" label="Ran npm test"><bk-icon slot="end" name="error"></bk-icon>1 failed</bk-disclosure>
  </bk-surface>`,
};

/** `size="sm"` and `faint`: steps that stand back behind the answer around them, in small text on the quietest text level. */
export const Quiet: Story = {
  argTypes: { label: { control: false }, size: { control: false }, faint: { control: false } },
  render: (a) => html`<bk-stack>
    <bk-disclosure variant="thread" size="sm" faint label="Thought for 4s" ?open=${a.open}><bk-icon slot="start" name="info"></bk-icon>
      The mock answers before the form is saved.</bk-disclosure>
    <bk-disclosure size="sm" faint label="Ran 3 commands" ?open=${a.open}><bk-code wrap>npm test</bk-code></bk-disclosure>
  </bk-stack>`,
};

/** The closed content uses `hidden="until-found"`: press Ctrl+F and search for "git blame", and the disclosure opens. */
export const FindInPage: Story = {
  name: "Find in page",
  render: () => html`<bk-disclosure label="Ran git log --oneline">
    <bk-code wrap>Run git blame on the file to see who changed each line.</bk-code>
  </bk-disclosure>`,
};

/** The line at rest, under the pointer, pressed and with keyboard focus; then a disabled line, which does not react. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-disclosure label="At rest"><bk-code wrap>npm test</bk-code></bk-disclosure>
    <bk-disclosure label="Hover" data-state="hover"><bk-code wrap>npm test</bk-code></bk-disclosure>
    <bk-disclosure label="Pressed" data-state="active"><bk-code wrap>npm test</bk-code></bk-disclosure>
    <bk-disclosure label="Focus" data-state="focus"><bk-code wrap>npm test</bk-code></bk-disclosure>
    <bk-disclosure label="Disabled, hover" disabled data-state="hover" data-state-still><bk-code wrap>npm test</bk-code></bk-disclosure>
  </bk-stack>`,
};

/** With `persist-key`, open or close the line and reload: it comes back from the app state (entry `disclosure:<key>`, stored as `bk:bk-storybook:…`). A live dashboard that replaces its markup keeps the open lines this way. */
export const Persisted: Story = {
  name: "Persisted state",
  render: () => html`<bk-app-state storage-key="bk-storybook"><bk-disclosure label="Ran git log --oneline" persist-key="story-disclosure">
    <bk-code wrap>35976d8 bk-dialog: a scrolled body keeps a gap to the footer</bk-code>
  </bk-disclosure></bk-app-state>`,
};
