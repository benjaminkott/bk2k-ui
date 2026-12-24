import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-avatar.js";
import "./bk-avatar-group.js";
import "./bk-button.js";
import "./bk-surface.js";
import "./bk-cluster.js";
import "./bk-icon.js";
import "./bk-menu.js";
import "./bk-menu-item.js";
import "./bk-menu-label.js";
import "./bk-menu-divider.js";
import "./bk-input-text.js";
import "./bk-stack.js";
import "./bk-text.js";
import "./bk-bar.js";
import "./bk-card.js";

type Args = { accept?: string; multiple?: boolean; label: string; variant: string; tone: string; size: string; icon?: string; iconEnd?: string; disabled: boolean; disabledReason?: string; loading: boolean; block: boolean; align?: string; pressed: boolean; href?: string; type?: string; collapse?: string; target?: string; rel?: string; download?: string; count?: number; dot?: boolean; command?: string; commandfor?: string; hostExpanded?: string; hostControls?: string };

const meta = {
  title: "Actions/Button",
  component: "bk-button",
  args: { label: "Save changes", variant: "solid", tone: "accent", size: "md", disabled: false, loading: false, block: false, pressed: false },
  argTypes: {
    type: { control: false }, command: { control: false }, commandfor: { control: false }, collapse: { control: false }, target: { control: false }, rel: { control: false }, download: { control: false },
    label: { control: "text", description: "Default slot content" },
    variant: { control: "inline-radio", options: ["solid", "soft", "outline", "ghost", "quiet"] },
    tone: { control: "inline-radio", options: ["neutral", "accent", "info", "success", "warning", "danger", "attention"] },
    size: { control: "inline-radio", options: ["sm", "md", "lg"] },
    icon: { control: "text" },
    iconEnd: { control: "text", name: "icon-end" },
    align: { control: false },
    count: { control: false }, dot: { control: false }, accept: { control: false }, multiple: { control: false },
    // aria-expanded and aria-controls on the host go to the inner control: no visible change.
    hostExpanded: { control: false }, hostControls: { control: false },
  },
  render: (a) => html`<bk-button variant=${a.variant} tone=${a.tone} size=${a.size} icon=${ifDefined(a.icon || undefined)}
    icon-end=${ifDefined(a.iconEnd || undefined)} href=${ifDefined(a.href || undefined)}
    disabled-reason=${ifDefined(a.disabledReason || undefined)}
    ?disabled=${a.disabled} ?loading=${a.loading} ?block=${a.block} ?pressed=${a.pressed}>${a.label}</bk-button>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const VARIANTS = ["solid", "soft", "outline", "ghost", "quiet"];
const TONES = ["neutral", "accent", "info", "success", "warning", "danger", "attention"];

/** A button; change its look, tone and size with the controls. */
export const Playground: Story = {};

/** The usual set: one solid accent button for the main action, outline (default) for the rest, ghost and quiet for low weight, danger for destructive actions. */
export const Variants: Story = {
  render: () => html`<bk-cluster>
    <bk-button variant="solid" tone="accent">Save</bk-button>
    <bk-button>Cancel</bk-button>
    <bk-button variant="soft">Soft</bk-button>
    <bk-button variant="ghost">Ghost</bk-button>
    <bk-button variant="quiet">Quiet</bk-button>
    <bk-button variant="solid" tone="danger">Delete</bk-button>
    <bk-button variant="ghost" tone="danger">Remove</bk-button>
  </bk-cluster>`,
};

/** `variant` (visual weight) and `tone` (meaning) combine freely. The last row is `pressed`: the pressed look follows the tone (neutral uses the accent). */
export const VariantsAndTones: Story = {
  name: "Variants × tones",
  render: () => html`<bk-stack>
    ${VARIANTS.map((v) => html`<bk-cluster>
      ${TONES.map((t) => html`<bk-button variant=${v} tone=${t}>${v} ${t}</bk-button>`)}
    </bk-cluster>`)}
    <bk-cluster>
      ${TONES.map((t) => html`<bk-button tone=${t} pressed>pressed ${t}</bk-button>`)}
    </bk-cluster>
  </bk-stack>`,
};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-cluster>
    <bk-button size="sm">Small</bk-button>
    <bk-button>Medium</bk-button>
    <bk-button size="lg">Large</bk-button>
  </bk-cluster>`,
};

/** An icon at the start, at the end, or both. */
export const WithIcons: Story = {
  name: "With icons",
  render: () => html`<bk-cluster>
    <bk-button variant="solid" tone="accent" icon="add">New project</bk-button>
    <bk-button icon-end="external" href="https://example.com" target="_blank">Open docs</bk-button>
    <bk-button><bk-icon slot="start" name="download"></bk-icon>Download</bk-button>
  </bk-cluster>`,
};

/** `block` makes the button fill the width of its container. */
export const Block: Story = { args: { block: true } };

/** A list of answers: `block align="start"` puts the labels at the start and lets a long label wrap. */
export const Answers: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-stack>
    <bk-button block align="start" variant="solid" tone="accent">Yes</bk-button>
    <bk-button block align="start">Yes, and don't ask again for this host in any sandbox of this project</bk-button>
    <bk-button block align="start">No, and tell the agent what to do differently</bk-button>
  </bk-stack>`,
};

/**
 * `disabled-reason`: the button is off and says why. It stays focusable, so the reason shows on
 * hover and on keyboard focus and is read as the description. A menu trigger with a reason does
 * not open its menu.
 */
export const DisabledReason: Story = {
  name: "Disabled with a reason",
  render: () => html`<bk-cluster>
    <bk-button icon="add" disabled-reason="A group holds at most 4 sessions">Add session</bk-button>
    <bk-button variant="ghost" icon="delete" label="Delete" disabled-reason="A running session can't be deleted"></bk-button>
    <bk-button variant="solid" tone="accent" disabled-reason="Fill in the required fields first" data-state="focus">Publish</bk-button>
  </bk-cluster>`,
};

/** `aria-current` on the button goes to the inner control and shows the selected look: page numbers, the current step. */
export const Current: Story = {
  render: () => html`<nav aria-label="Pages"><bk-cluster>
    ${[1, 2, 3, 4].map((n) => html`<bk-button variant="ghost" size="sm" href="#page-${n}" aria-current=${ifDefined(n === 2 ? "page" : undefined)}>${n}</bk-button>`)}
  </bk-cluster></nav>`,
};

/** `quiet`: muted text, no frame until hovered. For rows of secondary actions that shouldn't compete with content. */
export const Quiet: Story = {
  render: () => html`<bk-cluster>
    <bk-button variant="quiet" size="sm" icon="copy">Copy</bk-button>
    <bk-button variant="quiet" size="sm" icon="refresh">Retry</bk-button>
    <bk-button variant="quiet" size="sm" icon="edit">Edit</bk-button>
    <bk-button variant="quiet" size="sm" icon="delete" disabled>Delete</bk-button>
  </bk-cluster>`,
};

/**
 * `flush="start"` and `flush="end"`: a button without a surface at the edge of a column. Its icon or text is in line with
 * the text of the card, and its padding is outside of the column.
 */
export const Flush: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-card>
    <bk-text slot="header" strong>Weekly report</bk-text>
    <bk-text>Seven entries wait for a review.</bk-text>
    <bk-bar slot="footer">
      <bk-button flush="start" variant="ghost" size="sm" icon="schedule">Later</bk-button>
      <bk-button slot="end" flush="end" variant="ghost" size="sm">Open the report</bk-button>
    </bk-bar>
  </bk-card>`,
};

/** `floating`: a pill on a floating surface with elevation 2, for controls laid over content. */
export const Floating: Story = {
  parameters: { width: "lg" },
  render: () => html`<bk-surface layer="sunken" bordered padding="none" class="demo-float-stage">
    <div class="demo-pad demo-note">Older messages above … new ones arrived below.</div>
    <bk-button floating size="sm" icon="arrow-forward" class="demo-float-bottom">Go to latest</bk-button>
    <bk-button floating variant="solid" tone="accent" icon="add" class="demo-float-top-end">New</bk-button>
  </bk-surface>`,
};

/**
 * `collapse`: icon only while the nearest size container is narrow. The toolbar below is a container
 * (`container-type: inline-size`); drag its corner to resize it. Below 640px (default) or 480px
 * (`collapse="sm"`) the labels hide but stay the accessible name and tooltip.
 */
export const Collapse: Story = {
  render: () => html`<bk-stack align="start"><div class="demo-container demo-container-resize">
    <bk-cluster>
      <bk-button collapse="sm" icon="add" variant="solid" tone="accent">New document</bk-button>
      <bk-button collapse icon="upload">Import</bk-button>
      <bk-button collapse icon="download">Export</bk-button>
      <bk-button collapse icon="settings" variant="ghost">Settings</bk-button>
    </bk-cluster>
  </div>
  <div class="demo-container demo-fw-md">
    <bk-cluster>
      <bk-button collapse="sm" icon="add" variant="solid" tone="accent">New document</bk-button>
      <bk-button collapse icon="upload">Import</bk-button>
      <bk-button collapse icon="download">Export</bk-button>
    </bk-cluster>
  </div></bk-stack>`,
};

/** An icon and no text make a square button; `label` is its accessible name and tooltip. */
export const IconOnly: Story = {
  render: () => html`<bk-cluster>
    <bk-button icon="add" label="Add" variant="solid" tone="accent"></bk-button>
    <bk-button icon="add" label="Add" variant="outline"></bk-button>
    <bk-button icon="edit" label="Edit" variant="ghost"></bk-button>
    <bk-button icon="copy" label="Duplicate" variant="ghost"></bk-button>
    <bk-button icon="star" label="Favourite" variant="ghost" pressed></bk-button>
    <bk-button icon="delete" label="Delete" variant="ghost" tone="danger"></bk-button>
    <bk-button icon="more-vert" label="More" variant="ghost"></bk-button>
  </bk-cluster>`,
};

/** The three sizes of the square button. */
export const IconOnlySizes: Story = {
  name: "Icon only sizes",
  render: () => html`<bk-cluster>
    <bk-button icon="search" label="Search" variant="ghost" size="sm"></bk-button>
    <bk-button icon="search" label="Search" variant="ghost"></bk-button>
    <bk-button icon="search" label="Search" variant="ghost" size="lg"></bk-button>
  </bk-cluster>`,
};

/** An icon-only button with a `count` (capped at `99+`) or a `dot`: an unread bell. Both join the accessible description. */
export const CountAndDot: Story = {
  name: "Count and dot",
  render: () => html`<bk-cluster>
    <bk-button variant="ghost" icon="notifications" label="Notifications" count="3"></bk-button>
    <bk-button variant="ghost" icon="notifications" label="Notifications" count="128"></bk-button>
    <bk-button variant="ghost" icon="notifications" label="Notifications" dot></bk-button>
    <bk-button variant="outline" icon="mail" label="Inbox" count="12"></bk-button>
    <bk-button variant="outline" size="sm" icon="mail" label="Inbox" count="2"></bk-button>
    <bk-button variant="outline" size="lg" icon="mail" label="Inbox" dot></bk-button>
  </bk-cluster>`,
};

/** An avatar alone in the slot is the face of the button: the trigger of an account menu. A round avatar makes the button round, and the avatar names the button: there is no `label`. */
export const Avatar: Story = {
  render: () => html`<bk-cluster>
    <bk-button variant="ghost" size="sm"><bk-avatar name="Alex Rivera"></bk-avatar></bk-button>
    <bk-menu placement="bottom-start">
      <bk-button variant="ghost" slot="trigger"><bk-avatar name="Alex Rivera" status="online"></bk-avatar></bk-button>
      <bk-menu-label>Alex Rivera</bk-menu-label>
      <bk-menu-item icon="person">Profile</bk-menu-item>
      <bk-menu-item icon="settings">Settings</bk-menu-item>
      <bk-menu-divider></bk-menu-divider>
      <bk-menu-item icon="logout">Sign out</bk-menu-item>
    </bk-menu>
    <bk-button variant="ghost" size="lg"><bk-avatar name="Mina Okafor"></bk-avatar></bk-button>
    <bk-button variant="outline"><bk-avatar name="Design" shape="square"></bk-avatar></bk-button>
  </bk-cluster>`,
};

/** An avatar group alone in the slot makes the faces one control. The avatars fill the height of the button, the button is round, and the "+N" is a plain count. `label` names the button and is its tooltip. */
export const Faces: Story = {
  render: () => html`<bk-cluster align="center">
    <bk-button variant="ghost" size="sm" label="Show 5 people" aria-expanded="false">
      <bk-avatar-group max="3"><bk-avatar name="Alex Rivera"></bk-avatar><bk-avatar name="Mina Okafor"></bk-avatar><bk-avatar name="Jonas Lindqvist"></bk-avatar><bk-avatar name="Priya Raman"></bk-avatar><bk-avatar name="Sam Okoye"></bk-avatar></bk-avatar-group>
    </bk-button>
    <bk-button variant="outline" label="Share with 2 people">
      <bk-avatar-group><bk-avatar name="Alex Rivera"></bk-avatar><bk-avatar name="Mina Okafor"></bk-avatar></bk-avatar-group>
    </bk-button>
    <bk-button variant="ghost" size="lg" href="#people" label="Open the people of the team">
      <bk-avatar-group max="2"><bk-avatar name="Alex Rivera"></bk-avatar><bk-avatar name="Mina Okafor"></bk-avatar><bk-avatar name="Jonas Lindqvist"></bk-avatar></bk-avatar-group>
    </bk-button>
  </bk-cluster>`,
};

/** `type="file"` opens the file dialog of the system: an attach button without the unstyled box of a file input. After a choice the button fires `change`, and `files` holds the files. */
export const ChooseFiles: Story = {
  name: "Choose files",
  render: () => {
    const show = (e: Event) => {
      const b = e.target as HTMLElement & { files: readonly File[] };
      const out = b.parentElement!.querySelector("bk-text")!;
      out.textContent = b.files.map((f) => f.name).join(", ") || "No file selected";
    };
    return html`<bk-cluster>
      <bk-button type="file" multiple variant="ghost" icon="attach-file" label="Attach files" @change=${show}></bk-button>
      <bk-button type="file" accept="image/*" icon="image" @change=${show}>Choose a picture</bk-button>
      <bk-text variant="small" muted>No file selected</bk-text>
    </bk-cluster>`;
  },
};

/** Rest, hover, pressed, focus, disabled, loading and pressed (toggle) states. The last row shows the pressed toggle in each tone, and an unpressed toggle (`pressed="false"`). */
export const States: Story = {
  render: () => html`<bk-stack>
  <bk-cluster>
    <bk-button data-state="hover">Hover</bk-button>
    <bk-button data-state="active">Pressed</bk-button>
    <bk-button data-state="focus">Focus (keyboard)</bk-button>
    <bk-button variant="solid" tone="accent" data-state="hover">Primary hover</bk-button>
    <bk-button variant="solid" tone="accent" data-state="focus">Primary focus</bk-button>
    <bk-button variant="ghost" data-state="hover">Ghost hover</bk-button>
    <bk-button variant="quiet" data-state="hover">Quiet hover</bk-button>
  </bk-cluster>
  <bk-cluster>
    <bk-button variant="solid" tone="accent" loading>Saving</bk-button>
    <bk-button disabled>Disabled</bk-button>
    <bk-button pressed icon="star">Starred</bk-button>
    <bk-button disabled data-state="hover" data-state-still>Disabled, hovered (no hover)</bk-button>
  </bk-cluster>
  <bk-cluster>
    <bk-button variant="ghost" icon="edit" label="Hover" data-state="hover"></bk-button>
    <bk-button variant="ghost" icon="edit" label="Pressed" data-state="active"></bk-button>
    <bk-button variant="ghost" icon="edit" data-state="focus">Focus</bk-button>
    <bk-button variant="ghost" icon="star" label="Toggled" pressed></bk-button>
    <bk-button variant="ghost" icon="edit" label="Disabled" disabled data-state="hover" data-state-still></bk-button>
    <bk-button variant="ghost" data-state="hover"><bk-avatar name="Alex Rivera"></bk-avatar></bk-button>
    <bk-button variant="ghost" data-state="focus"><bk-avatar name="Alex Rivera"></bk-avatar></bk-button>
  </bk-cluster>
  <bk-cluster>
    <bk-button pressed="false" icon="star">Not starred</bk-button>
    ${TONES.map((t) => html`<bk-button tone=${t} pressed icon="star">${t}</bk-button>`)}
    <bk-button tone="danger" variant="ghost" icon="star" label="Starred" pressed></bk-button>
  </bk-cluster>
  </bk-stack>`,
};

/**
 * A submit button and a reset button in a form. The first submit button is the default button of the form: Enter in a
 * field clicks it. While it is disabled, Enter does not submit.
 */
export const InAForm: Story = {
  name: "In a form",
  parameters: { width: "md" },
  render: () => html`<form @submit=${(e: SubmitEvent) => { e.preventDefault(); alert(`submitted by ${(e.submitter as HTMLButtonElement)?.value || "button"}`); }}>
    <bk-stack>
    <bk-input-text name="title" label="Title"></bk-input-text>
    <bk-input-text name="summary" label="Summary"></bk-input-text>
    <bk-cluster>
      <bk-button type="submit" variant="solid" tone="accent" name="action" value="publish">Publish</bk-button>
      <bk-button type="submit" name="action" value="draft">Save draft</bk-button>
      <bk-button type="reset" variant="ghost">Reset</bk-button>
    </bk-cluster>
    </bk-stack>
  </form>`,
};

/** The tokens of the hover: `--bk-button-lift-hover` moves the button up, `--bk-button-shadow` and `--bk-button-shadow-hover` set the shadow. Move the pointer over the buttons. */
export const Tokens: Story = {
  render: () => html`<bk-cluster>
    <bk-button style="--bk-button-lift-hover: 2px">Lift</bk-button>
    <bk-button variant="solid" tone="accent" style="--bk-button-lift-hover: 2px; --bk-button-shadow: var(--bk-shadow-control); --bk-button-shadow-hover: var(--bk-layer-raised-shadow)">Lift and shadow</bk-button>
    <bk-button variant="soft" style="--bk-button-shadow-hover: var(--bk-layer-overlay-shadow)">Shadow only</bk-button>
  </bk-cluster>`,
};
