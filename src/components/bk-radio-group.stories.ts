import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, nothing } from "lit";
import "./bk-button.js";
import "./bk-cluster.js";
import "./bk-grid.js";
import "./bk-icon-tile.js";
import "./bk-input-text.js";
import "./bk-radio-group.js";
import "./bk-stack.js";
import "./bk-swatch.js";
import "./bk-text.js";
import { photos } from "../stories/photos.js";

type Args = { label: string; hint: string; error: string; value: string; orientation: string; size: string; variant: string; activation: string; hideControl?: boolean; required: boolean; disabled: boolean };

const meta = {
  title: "Forms/Radio Group",
  component: "bk-radio-group",
  subcomponents: { BkRadio: "bk-radio" },
  args: { label: "Notifications", hint: "", error: "", value: "mentions", orientation: "vertical", size: "md", variant: "default", activation: "automatic", required: false, disabled: false },
  argTypes: {
    orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    variant: { control: "inline-radio", options: ["default", "card"] },
    // Shows with the arrow keys only.
    activation: { control: false },
    hideControl: { control: false },
  },
  render: (a) => html`<bk-radio-group name="notify" label=${a.label} hint=${a.hint} error=${a.error} value=${a.value}
      orientation=${a.orientation} size=${a.size} variant=${a.variant} activation=${a.activation} ?required=${a.required} ?disabled=${a.disabled}>
    <bk-radio value="all">All activity</bk-radio>
    <bk-radio value="mentions">Mentions only</bk-radio>
    <bk-radio value="none">Nothing</bk-radio>
  </bk-radio-group>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** A group of radios with a control for each property. */
export const Playground: Story = {};

/** `size` scales the circles and the labels. The radios take the size of their group. */
export const Sizes: Story = {
  render: () => html`<bk-grid cols="3" min="xs" align="start">
    ${(["sm", "md", "lg"] as const).map((size) => html`<bk-radio-group label=${size === "sm" ? "Small" : size === "md" ? "Medium" : "Large"} size=${size} value="b">
      <bk-radio value="a">One</bk-radio><bk-radio value="b">Two</bk-radio>
    </bk-radio-group>`)}
  </bk-grid>`,
};

/** `orientation="horizontal"` puts the radios in a row. */
export const Horizontal: Story = {
  render: () => html`<bk-stack>
    <bk-radio-group label="Size" orientation="horizontal" value="m" size="sm">
      <bk-radio value="s">Small</bk-radio><bk-radio value="m">Medium</bk-radio><bk-radio value="l">Large</bk-radio>
    </bk-radio-group>
    <bk-radio-group label="Size" orientation="horizontal" value="m">
      <bk-radio value="s">Small</bk-radio><bk-radio value="m">Medium</bk-radio><bk-radio value="l">Large</bk-radio>
    </bk-radio-group>
    <bk-radio-group label="Size" orientation="horizontal" value="m" size="lg">
      <bk-radio value="s">Small</bk-radio><bk-radio value="m">Medium</bk-radio><bk-radio value="l">Large</bk-radio>
    </bk-radio-group>
  </bk-stack>`,
};

/** `description` adds a second line to a radio; the `end` slot adds content at the end. */
export const WithDescriptions: Story = {
  name: "With descriptions",
  parameters: { width: "sm" },
  render: () => html`<bk-radio-group label="Plan" value="team" hint="You can change the plan at any time.">
    <bk-radio value="solo" description="One person, all features.">Solo</bk-radio>
    <bk-radio value="team" description="Up to 20 people with shared projects.">Team<bk-text slot="end" variant="small" muted>12 € / month</bk-text></bk-radio>
    <bk-radio value="org" description="Single sign-on and audit log." disabled>Organization</bk-radio>
  </bk-radio-group>`,
};

/** Choice cards: a few weighty options with an icon and a description. Side by side they share the row. */
export const Cards: Story = {
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-radio-group label="General access" variant="card" value="restricted">
      <bk-radio value="inherit" description="Takes general access and people from the project.">
        <bk-icon-tile slot="start" icon="folder"></bk-icon-tile>Same as the project
      </bk-radio>
      <bk-radio value="restricted" description="Only the people below can open it.">
        <bk-icon-tile slot="start" icon="lock"></bk-icon-tile>Restricted
      </bk-radio>
      <bk-radio value="public" description="Anyone with the link can view it, no sign-in.">
        <bk-icon-tile slot="start" icon="language" tone="success"></bk-icon-tile>Anyone with the link
      </bk-radio>
    </bk-radio-group>
    <bk-radio-group label="Accent colour" variant="card" orientation="horizontal" value="blue" size="sm">
      <bk-radio value="blue"><bk-swatch slot="start" shape="circle" color="oklch(0.55 0.2 260)"></bk-swatch>Blue</bk-radio>
      <bk-radio value="green"><bk-swatch slot="start" shape="circle" color="oklch(0.55 0.15 150)"></bk-swatch>Green</bk-radio>
      <bk-radio value="orange"><bk-swatch slot="start" shape="circle" color="oklch(0.65 0.17 55)"></bk-swatch>Orange</bk-radio>
    </bk-radio-group>
  </bk-stack>`,
};

const ROOMS = [
  { value: "sea", photo: photos.roomSea, name: "Sea view", text: "Large window, 28 m²" },
  { value: "garden", photo: photos.roomGarden, name: "Garden", text: "Own terrace, 24 m²" },
  { value: "loft", photo: photos.roomLoft, name: "Loft", text: "Freestanding bath, 36 m²" },
  { value: "pool", photo: photos.pool, name: "Pool house", text: "Closed until April", disabled: true },
  { value: "coast", photo: photos.coast, name: "Cliff house", text: "For six people, 90 m²" },
];

/**
 * A choice of pictures: the `media` slot puts any content at the top of a card. With `orientation="horizontal"` the cards are a
 * grid. ← and → move to the next picture, ↑ and ↓ move by a row. `--bk-radio-media-ratio` gives all pictures one ratio.
 */
export const Pictures: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-radio-group name="room" label="Room" variant="card" orientation="horizontal" value="garden" style="--bk-radio-media-ratio: 4 / 3">
    ${ROOMS.map((r) => html`<bk-radio value=${r.value} description=${r.text} ?disabled=${r.disabled}><img slot="media" src=${r.photo.src} alt="">${r.name}</bk-radio>`)}
  </bk-radio-group>`,
};

/** Cards with only a picture: `aria-label` on the radio (or the `alt` of the image) is the name of the option. */
export const PicturesOnly: Story = {
  name: "Pictures only",
  parameters: { width: "lg" },
  render: () => html`<bk-radio-group name="cover" label="Cover" variant="card" orientation="horizontal" value="walk" style="--bk-radio-media-ratio: 1; --bk-radio-group-card-min-width: var(--bk-width-2xs)">
    ${(["walk", "boats", "ceramics", "dining", "sauna", "texture"] as const).map((id) => html`<bk-radio value=${id} aria-label=${photos[id].alt}><img slot="media" src=${photos[id].src} alt=""></bk-radio>`)}
  </bk-radio-group>`,
};

/** Dense tiles: `hide-control` removes the circle, and the width of the frame shows the choice. A small column, small gaps and one ratio come from tokens. The picture fills the card. */
export const DenseTiles: Story = {
  name: "Dense tiles",
  parameters: { width: "md" },
  render: () => html`<bk-radio-group name="tile" label="Cover" variant="card" orientation="horizontal" hide-control value="boats"
    style="--bk-radio-media-ratio: 1; --bk-radio-group-card-min-width: var(--bk-space-16); --bk-radio-group-gap: var(--bk-space-2); --bk-radio-group-gap-inline: var(--bk-space-2)">
    ${Object.entries(photos).map(([id, photo]) => html`<bk-radio value=${id} aria-label=${photo.alt}><img slot="media" src=${photo.src} alt=""></bk-radio>`)}
  </bk-radio-group>`,
};

/**
 * `activation="manual"`: the choice leads to the next step, so the arrow keys move the focus only. Enter, Space or a click
 * chooses. The group fires `click` for each choice, also for the card that is already chosen.
 */
export const ManualActivation: Story = {
  name: "Manual activation",
  parameters: { width: "lg" },
  render: () => {
    let count = 0;
    return html`<bk-stack>
      <bk-radio-group name="step" label="Which room?" variant="card" orientation="horizontal" activation="manual" hide-control value="garden" style="--bk-radio-media-ratio: 4 / 3"
        @click=${(e: Event) => {
          const group = e.currentTarget as HTMLElement & { value: string };
          if (!(e.target as Element).closest("bk-radio:not([disabled])")) return;
          const room = ROOMS.find((r) => r.value === group.value)!;
          group.parentElement!.querySelector("output")!.textContent = `Choice ${++count}: ${room.name}. The next step opens.`;
        }}>
        ${ROOMS.slice(0, 3).map((r) => html`<bk-radio value=${r.value} description=${r.text}><img slot="media" src=${r.photo.src} alt="">${r.name}</bk-radio>`)}
      </bk-radio-group>
      <bk-text variant="small" muted><output>No choice yet.</output></bk-text>
    </bk-stack>`;
  },
};

const SLOTS = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30"];
const TAKEN = new Set(["09:30", "11:00", "13:30", "14:00"]);

/**
 * Time slots: short cards side by side make a grid of choices. The group is one radio group, so the arrow keys move
 * through the free slots and skip the taken ones (`disabled`). The cards keep their columns when they wrap.
 */
export const TimeSlots: Story = {
  name: "Time slots",
  parameters: { width: "lg" },
  render: () => html`<bk-radio-group name="slot" label="Time" hint="Tuesday, 12 January. Taken times are not available."
      variant="card" orientation="horizontal" size="sm" required>
    ${SLOTS.map((t) => html`<bk-radio value=${t} ?disabled=${TAKEN.has(t)}>${t}</bk-radio>`)}
  </bk-radio-group>`,
};

/** `readonly`: a choice that is given shows at full strength and takes no new one; the arrow keys still move the focus. */
export const ReadOnly: Story = {
  name: "Read-only",
  render: () => html`<bk-radio-group label="Plan" variant="card" value="team" readonly>
    <bk-radio value="solo" description="One person, all features.">Solo</bk-radio>
    <bk-radio value="team" description="Up to 20 people.">Team</bk-radio>
  </bk-radio-group>`,
};

const PICTURE_STATES: { name: string; state?: string; checked?: boolean; disabled?: boolean }[] = [
  { name: "Picture" },
  { name: "Picture, hover", state: "hover" },
  { name: "Picture, pressed", state: "active" },
  { name: "Picture, focus", state: "focus" },
  { name: "Picture, checked", checked: true },
  { name: "Picture, checked, focus", checked: true, state: "focus" },
  { name: "Picture, disabled", disabled: true },
];

/** Every cell shows the state a real pointer or Tab gives. */
export const States: Story = {
  render: () => html`<bk-grid min="sm" align="start">
    <bk-radio-group aria-label="Default"><bk-radio value="a">Default</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Hover"><bk-radio value="a" data-state="hover">Hover</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Pressed"><bk-radio value="a" data-state="active">Pressed</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Focus"><bk-radio value="a" data-state="focus">Focus</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Checked" value="a"><bk-radio value="a">Checked</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Checked, hover" value="a"><bk-radio value="a" data-state="hover">Checked, hover</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Checked, focus" value="a"><bk-radio value="a" data-state="focus">Checked, focus</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Disabled"><bk-radio value="a" disabled>Disabled</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Checked, disabled" value="a" disabled><bk-radio value="a">Checked, disabled</bk-radio></bk-radio-group>
    <bk-radio-group label="Required" required><bk-radio value="a">Option</bk-radio></bk-radio-group>
    <bk-radio-group label="Error" error="Choose one option."><bk-radio value="a">Option</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Card" variant="card"><bk-radio value="a" description="Second line">Card</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Card, hover" variant="card"><bk-radio value="a" description="Second line" data-state="hover">Card, hover</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Card, focus" variant="card"><bk-radio value="a" description="Second line" data-state="focus">Card, focus</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Card, checked" variant="card" value="a"><bk-radio value="a" description="Second line">Card, checked</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Card, disabled" variant="card"><bk-radio value="a" description="Second line" disabled>Card, disabled</bk-radio></bk-radio-group>
    ${PICTURE_STATES.map(({ name, state, checked, disabled }) => html`<bk-radio-group aria-label=${name} variant="card" value=${checked ? "a" : ""} style="--bk-radio-media-ratio: 2">
      <bk-radio value="a" ?disabled=${disabled} data-state=${state ?? nothing}><img slot="media" src=${photos.coast.src} alt="">${name}</bk-radio>
    </bk-radio-group>`)}
    ${PICTURE_STATES.map(({ name, state, checked, disabled }) => html`<bk-radio-group aria-label="${name}, no circle" variant="card" hide-control value=${checked ? "a" : ""} style="--bk-radio-media-ratio: 2">
      <bk-radio value="a" ?disabled=${disabled} data-state=${state ?? nothing}><img slot="media" src=${photos.coast.src} alt="">${name}, no circle</bk-radio>
    </bk-radio-group>`)}
    <bk-radio-group aria-label="Card, no circle" variant="card" hide-control><bk-radio value="a" description="Second line">Card, no circle</bk-radio></bk-radio-group>
    <bk-radio-group aria-label="Card, no circle, checked" variant="card" hide-control value="a"><bk-radio value="a" description="Second line">Card, no circle, checked</bk-radio></bk-radio-group>
  </bk-grid>`,
};

/** In a form: submits `name=value`, resets, and blocks submit while a required group has no choice. */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "sm" },
  render: () => html`<form @submit=${(e: SubmitEvent) => {
    e.preventDefault();
    const out = (e.currentTarget as HTMLFormElement).querySelector("output")!;
    out.textContent = new URLSearchParams(new FormData(e.currentTarget as HTMLFormElement) as unknown as Record<string, string>).toString();
  }}>
    <bk-stack>
      <bk-input-text name="project" label="Project name" value="Website"></bk-input-text>
      <bk-radio-group name="visibility" label="Visibility" required>
        <bk-radio value="private" description="Only you and the people you invite.">Private</bk-radio>
        <bk-radio value="internal" description="Everyone in the organization.">Internal</bk-radio>
        <bk-radio value="public" description="Anyone on the internet.">Public</bk-radio>
      </bk-radio-group>
      <bk-cluster>
        <bk-button type="submit" variant="solid" tone="accent">Create</bk-button>
        <bk-button type="reset">Reset</bk-button>
      </bk-cluster>
      <bk-text variant="small" muted><output></output></bk-text>
    </bk-stack>
  </form>`,
};
