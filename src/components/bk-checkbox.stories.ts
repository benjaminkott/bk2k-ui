import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "./bk-button.js";
import "./bk-checkbox-group.js";
import "./bk-checkbox.js";
import "./bk-cluster.js";
import "./bk-icon.js";
import "./bk-stack.js";
import "./bk-text.js";
import "./bk-grid.js";
import { photos } from "../stories/photos.js";

type Args = { label: string; description: string; checked: boolean; indeterminate: boolean; disabled: boolean; required: boolean; size: string };

const meta = {
  title: "Forms/Checkbox",
  component: "bk-checkbox",
  subcomponents: { BkCheckboxGroup: "bk-checkbox-group" },
  args: { label: "I accept the terms", description: "", checked: false, indeterminate: false, disabled: false, required: false, size: "md" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-checkbox label=${a.label} description=${a.description} ?checked=${a.checked} ?indeterminate=${a.indeterminate} ?disabled=${a.disabled} ?required=${a.required} size=${a.size}></bk-checkbox>`,
} satisfies Meta<Args>;
export default meta;

/** A single checkbox with a control for each property. */
export const Playground: StoryObj<Args> = {};

/** `size` scales the box and the label. A `bk-checkbox-group` of the same size has the same boxes. */
export const Sizes: StoryObj<Args> = {
  render: () => html`<bk-stack>
    <bk-checkbox size="sm" checked>Small</bk-checkbox>
    <bk-checkbox checked>Medium</bk-checkbox>
    <bk-checkbox size="lg" checked>Large</bk-checkbox>
  </bk-stack>`,
};

/** A `bk-checkbox-group` gives the boxes one label, one `name` and one value (the list of the checked boxes). */
export const Group: StoryObj<Args> = {
  render: () => html`<bk-checkbox-group name="notify" label="Notify me about">
    <bk-checkbox value="comments" checked>Comments</bk-checkbox>
    <bk-checkbox value="mentions" checked>Mentions</bk-checkbox>
    <bk-checkbox value="releases">New releases</bk-checkbox>
  </bk-checkbox-group>`,
};

/** `orientation="horizontal"` puts the boxes in a row that wraps. */
export const Horizontal: StoryObj<Args> = {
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

/** Boxes keep their own `description`, the group its `hint`. A disabled box can not change. */
export const WithDescriptions: StoryObj<Args> = {
  name: "With descriptions",
  parameters: { width: "sm" },
  render: () => html`<bk-checkbox-group label="Export" description="The export contains the parts you choose.">
    <bk-checkbox value="pages" checked description="All pages with their history.">Pages</bk-checkbox>
    <bk-checkbox value="files" description="Uploads and images.">Files</bk-checkbox>
    <bk-checkbox value="users" disabled description="Only owners can export people.">People</bk-checkbox>
  </bk-checkbox-group>`,
};

/** `min` and `max` limit the number of checked boxes; submit to see the message. */
export const MinMax: StoryObj<Args> = {
  name: "Min and max",
  parameters: { width: "sm" },
  render: () => html`<form @submit=${(e: SubmitEvent) => e.preventDefault()}>
    <bk-stack>
      <bk-checkbox-group name="topics" label="Topics" description="Choose two or three." min="2" max="3">
        <bk-checkbox value="design" checked>Design</bk-checkbox>
        <bk-checkbox value="code">Code</bk-checkbox>
        <bk-checkbox value="writing">Writing</bk-checkbox>
        <bk-checkbox value="ops">Operations</bk-checkbox>
      </bk-checkbox-group>
      <bk-cluster><bk-button type="submit" variant="solid" tone="accent">Save</bk-button></bk-cluster>
    </bk-stack>
  </form>`,
};

/** `variant="card"`: every box is a choice card, like the cards of a radio group; the description stands under the label. */
export const Cards: StoryObj<Args> = {
  parameters: { width: "md" },
  render: () => html`<bk-checkbox-group label="Notify me about" variant="card" .value=${["mentions"]}>
    <bk-checkbox value="mentions" description="When someone writes your name."><bk-icon slot="start" name="person"></bk-icon>Mentions</bk-checkbox>
    <bk-checkbox value="replies" description="Answers in threads you started."><bk-icon slot="start" name="forum"></bk-icon>Replies</bk-checkbox>
    <bk-checkbox value="digest" description="One mail each Monday."><bk-icon slot="start" name="mail"></bk-icon>Weekly digest</bk-checkbox>
  </bk-checkbox-group>`,
};

/**
 * Pictures: the `media` slot puts any content at the top of a card. With `orientation="horizontal"` the cards are a grid, and the
 * arrow keys move the focus in it. A card with only a picture has its name in `aria-label`.
 */
export const Pictures: StoryObj<Args> = {
  parameters: { width: "lg" },
  render: () => html`<bk-stack>
    <bk-checkbox-group label="Extras" variant="card" orientation="horizontal" .value=${["breakfast", "sauna"]} style="--bk-checkbox-media-ratio: 4 / 3">
      <bk-checkbox value="breakfast" description="From 7:30"><img slot="media" src=${photos.breakfast.src} alt="">Breakfast</bk-checkbox>
      <bk-checkbox value="dining" description="Three courses"><img slot="media" src=${photos.dining.src} alt="">Dinner</bk-checkbox>
      <bk-checkbox value="sauna" description="Two hours"><img slot="media" src=${photos.sauna.src} alt="">Sauna</bk-checkbox>
      <bk-checkbox value="boats" description="Not in winter" disabled><img slot="media" src=${photos.boats.src} alt="">Boat trip</bk-checkbox>
    </bk-checkbox-group>
    <bk-checkbox-group label="Photos in the album" variant="card" orientation="horizontal" .value=${["coast"]} style="--bk-checkbox-media-ratio: 1; --bk-checkbox-group-card-min-width: var(--bk-width-2xs)">
      ${(["coast", "walk", "ceramics", "texture"] as const).map((id) => html`<bk-checkbox value=${id} aria-label=${photos[id].alt}><img slot="media" src=${photos[id].src} alt=""></bk-checkbox>`)}
    </bk-checkbox-group>
  </bk-stack>`,
};

/** `readonly`: the checked boxes show at full strength and take no change. */
export const ReadOnly: StoryObj<Args> = {
  name: "Read-only",
  parameters: { width: "md" },
  render: () => html`<bk-checkbox-group label="Notify me about" variant="card" readonly .value=${["mentions"]}>
    <bk-checkbox value="mentions" description="When someone writes your name.">Mentions</bk-checkbox>
    <bk-checkbox value="digest" description="One mail each Monday.">Weekly digest</bk-checkbox>
  </bk-checkbox-group>`,
};

/** `select-all` on the group: a box above the others checks all or none; it is mixed while some are checked. */
export const SelectAll: StoryObj<Args> = {
  name: "Select all",
  parameters: { width: "sm" },
  render: () => html`<bk-checkbox-group label="Export" select-all .value=${["pages"]}>
    <bk-checkbox value="pages">Pages</bk-checkbox>
    <bk-checkbox value="files">Files</bk-checkbox>
    <bk-checkbox value="comments">Comments</bk-checkbox>
  </bk-checkbox-group>`,
};

/** Every cell shows the state a real pointer or Tab gives: single boxes first, then groups. */
export const States: StoryObj<Args> = {
  render: () => html`<bk-grid min="sm" align="start">
    <bk-checkbox>Unchecked</bk-checkbox>
    <bk-checkbox checked>Checked</bk-checkbox>
    <bk-checkbox indeterminate>Indeterminate</bk-checkbox>
    <bk-checkbox data-state="hover">Hover</bk-checkbox>
    <bk-checkbox data-state="active">Pressed</bk-checkbox>
    <bk-checkbox data-state="focus">Focus</bk-checkbox>
    <bk-checkbox checked data-state="hover">Checked, hover</bk-checkbox>
    <bk-checkbox checked data-state="focus">Checked, focus</bk-checkbox>
    <bk-checkbox disabled>Disabled</bk-checkbox>
    <bk-checkbox checked disabled>Checked, disabled</bk-checkbox>
    <bk-checkbox required>Required</bk-checkbox>
    <bk-checkbox checked description="Applies to all projects.">With description</bk-checkbox>
    <bk-checkbox variant="card"><img slot="media" src=${photos.coast.src} alt="">Picture</bk-checkbox>
    <bk-checkbox variant="card" data-state="hover"><img slot="media" src=${photos.coast.src} alt="">Picture, hover</bk-checkbox>
    <bk-checkbox variant="card" data-state="focus"><img slot="media" src=${photos.coast.src} alt="">Picture, focus</bk-checkbox>
    <bk-checkbox variant="card" checked><img slot="media" src=${photos.coast.src} alt="">Picture, checked</bk-checkbox>
    <bk-checkbox-group label="Default"><bk-checkbox value="a">Option</bk-checkbox><bk-checkbox value="b" checked>Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Hover"><bk-checkbox value="a" data-state="hover">Option</bk-checkbox><bk-checkbox value="b" checked>Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Focus"><bk-checkbox value="a" data-state="focus">Option</bk-checkbox><bk-checkbox value="b" checked>Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Required" required><bk-checkbox value="a">Option</bk-checkbox><bk-checkbox value="b">Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Error" error="Check at least one option."><bk-checkbox value="a">Option</bk-checkbox><bk-checkbox value="b">Option</bk-checkbox></bk-checkbox-group>
    <bk-checkbox-group label="Disabled" disabled><bk-checkbox value="a">Option</bk-checkbox><bk-checkbox value="b" checked>Option</bk-checkbox></bk-checkbox-group>
  </bk-grid>`,
};

/** In a form: submits one `name` with a value per checked box, resets, and blocks submit while nothing is checked. */
export const InAForm: StoryObj<Args> = {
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
