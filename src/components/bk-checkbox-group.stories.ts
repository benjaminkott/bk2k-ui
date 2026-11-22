import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-checkbox-group.js";
import "./bk-checkbox.js";
import "./bk-icon.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-stack.js";
import "./bk-text.js";

type Args = { label: string; hint: string; error: string; orientation: string; size: string; required: boolean; disabled: boolean; min?: number; max?: number };

const meta = {
  title: "Forms/Checkbox Group",
  component: "bk-checkbox-group",
  args: { label: "Notify me about", hint: "", error: "", orientation: "vertical", size: "md", required: false, disabled: false },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    min: { control: false },
    max: { control: false },
  },
  render: (a) => html`<bk-checkbox-group name="notify" label=${a.label} hint=${a.hint} error=${a.error}
      orientation=${a.orientation} size=${a.size} ?required=${a.required} ?disabled=${a.disabled}>
    <bk-checkbox value="comments" checked>Comments</bk-checkbox>
    <bk-checkbox value="mentions" checked>Mentions</bk-checkbox>
    <bk-checkbox value="releases">New releases</bk-checkbox>
  </bk-checkbox-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {};

/** `orientation="horizontal"` puts the boxes in a row that wraps. */
export const Horizontal: Story = {
  render: () => html`<bk-stack>
    <bk-checkbox-group label="Days" orientation="horizontal" size="sm">
      <bk-checkbox value="mon" checked>Mon</bk-checkbox><bk-checkbox value="tue">Tue</bk-checkbox><bk-checkbox value="wed" checked>Wed</bk-checkbox>
      <bk-checkbox value="thu">Thu</bk-checkbox><bk-checkbox value="fri">Fri</bk-checkbox>
    </bk-checkbox-group>
    <bk-checkbox-group label="Days" orientation="horizontal">
      <bk-checkbox value="mon" checked>Mon</bk-checkbox><bk-checkbox value="tue">Tue</bk-checkbox><bk-checkbox value="wed" checked>Wed</bk-checkbox>
      <bk-checkbox value="thu">Thu</bk-checkbox><bk-checkbox value="fri">Fri</bk-checkbox>
    </bk-checkbox-group>
    <bk-checkbox-group label="Days" orientation="horizontal" size="lg">
      <bk-checkbox value="mon" checked>Mon</bk-checkbox><bk-checkbox value="tue">Tue</bk-checkbox><bk-checkbox value="wed" checked>Wed</bk-checkbox>
      <bk-checkbox value="thu">Thu</bk-checkbox><bk-checkbox value="fri">Fri</bk-checkbox>
    </bk-checkbox-group>
  </bk-stack>`,
};

/** Boxes keep their own `hint`. A disabled box can not change. */
export const WithHints: Story = {
  name: "With hints",
  parameters: { width: "sm" },
  render: () => html`<bk-checkbox-group label="Export" hint="The export contains the parts you choose.">
    <bk-checkbox value="pages" checked hint="All pages with their history.">Pages</bk-checkbox>
    <bk-checkbox value="files" hint="Uploads and images.">Files</bk-checkbox>
    <bk-checkbox value="users" disabled hint="Only owners can export people.">People</bk-checkbox>
  </bk-checkbox-group>`,
};

/** `min` and `max` limit the number of checked boxes; submit to see the message. */
export const MinMax: Story = {
  name: "Min and max",
  parameters: { width: "sm" },
  render: () => html`<form @submit=${(e: SubmitEvent) => e.preventDefault()}>
    <bk-stack>
      <bk-checkbox-group name="topics" label="Topics" hint="Choose two or three." min="2" max="3">
        <bk-checkbox value="design" checked>Design</bk-checkbox>
        <bk-checkbox value="code">Code</bk-checkbox>
        <bk-checkbox value="writing">Writing</bk-checkbox>
        <bk-checkbox value="ops">Operations</bk-checkbox>
      </bk-checkbox-group>
      <bk-cluster><bk-button type="submit" variant="solid" tone="accent">Save</bk-button></bk-cluster>
    </bk-stack>
  </form>`,
};

/** `variant="card"`: every box is a choice card, like the cards of a radio group; the hint is its description. */
export const Cards: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-checkbox-group label="Notify me about" variant="card" .value=${["mentions"]}>
    <bk-checkbox value="mentions" hint="When someone writes your name."><bk-icon slot="start" name="person"></bk-icon>Mentions</bk-checkbox>
    <bk-checkbox value="replies" hint="Answers in threads you started."><bk-icon slot="start" name="forum"></bk-icon>Replies</bk-checkbox>
    <bk-checkbox value="digest" hint="One mail each Monday."><bk-icon slot="start" name="mail"></bk-icon>Weekly digest</bk-checkbox>
  </bk-checkbox-group>`,
};

/** `readonly`: the checked boxes show at full strength and take no change. */
export const ReadOnly: Story = {
  name: "Read-only",
  parameters: { width: "md" },
  render: () => html`<bk-checkbox-group label="Notify me about" variant="card" readonly .value=${["mentions"]}>
    <bk-checkbox value="mentions" hint="When someone writes your name.">Mentions</bk-checkbox>
    <bk-checkbox value="digest" hint="One mail each Monday.">Weekly digest</bk-checkbox>
  </bk-checkbox-group>`,
};

/** Every cell shows the state a real pointer or Tab gives. */
export const States: Story = {
  render: () => html`<bk-grid min="200px" class="demo-grid-start">
    <bk-checkbox-group label="Default"><bk-checkbox value="a">Option</bk-checkbox><bk-checkbox value="b" checked>Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Hover"><bk-checkbox value="a" data-state="hover">Option</bk-checkbox><bk-checkbox value="b" checked>Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Focus"><bk-checkbox value="a" data-state="focus">Option</bk-checkbox><bk-checkbox value="b" checked>Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Required" required><bk-checkbox value="a">Option</bk-checkbox><bk-checkbox value="b">Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Error" error="Check at least one option."><bk-checkbox value="a">Option</bk-checkbox><bk-checkbox value="b">Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Disabled" disabled><bk-checkbox value="a">Option</bk-checkbox><bk-checkbox value="b" checked>Option</bk-checkbox></bk-checkbox-group>
  </bk-grid>`,
};

/** In a form: submits one `name` with a value per checked box, resets, and blocks submit while nothing is checked. */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "sm" },
  render: () => html`<form @submit=${(e: SubmitEvent) => {
    e.preventDefault();
    const out = (e.currentTarget as HTMLFormElement).querySelector("output")!;
    out.textContent = new URLSearchParams(new FormData(e.currentTarget as HTMLFormElement) as unknown as Record<string, string>).toString();
  }}>
    <bk-stack>
      <bk-checkbox-group name="channel" label="Channels" required>
        <bk-checkbox value="email" checked>Email</bk-checkbox>
        <bk-checkbox value="sms">Text message</bk-checkbox>
        <bk-checkbox value="push">Push notification</bk-checkbox>
      </bk-checkbox-group>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Save</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
      <bk-text variant="small" muted><output></output></bk-text>
    </bk-stack>
  </form>`,
};
