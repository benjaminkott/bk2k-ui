import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-avatar.js";
import "./bk-avatar-group.js";
import "./bk-button.js";
import "./bk-item.js";
import "./bk-item-group.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { name: string; hue?: string; src?: string; size: string; shape: string; status?: string; decorative?: boolean };

const photo = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96"><defs><linearGradient id="g" x2="1" y2="1"><stop stop-color="#f5a35c"/><stop offset="1" stop-color="#c3467a"/></linearGradient></defs><rect width="96" height="96" fill="url(#g)"/><circle cx="48" cy="38" r="16" fill="#fff8"/><ellipse cx="48" cy="86" rx="30" ry="22" fill="#fff8"/></svg>`);
const hues = ["1", "2", "3", "4", "5", "6", "7", "8"];
const people = ["Ada Lindholm", "Grace Holt", "Alan Tran", "Margaret Hale", "Linus Thorn", "Barbara Lang", "Ken Takeda"];

const meta = {
  title: "Display/Avatar",
  component: "bk-avatar",
  subcomponents: { BkAvatarGroup: "bk-avatar-group" },
  args: { name: "Ada Lindholm", size: "lg", shape: "circle" },
  argTypes: {
    hue: { control: "inline-radio", options: [undefined, ...hues] },
    size: { control: "inline-radio", options: ["xs", "sm", "md", "lg", "xl"] },
    shape: { control: "inline-radio", options: ["circle", "square"] },
    status: { control: "inline-radio", options: [undefined, "online", "away", "busy", "offline"] },
    src: { control: "text" },
    // `decorative` hides the avatar from assistive technology through ElementInternals: nothing on screen changes.
    decorative: { control: false },
  },
  render: (a) => html`<bk-avatar name=${a.name} hue=${ifDefined(a.hue)} src=${ifDefined(a.src || undefined)} size=${a.size} shape=${a.shape} status=${ifDefined(a.status)}></bk-avatar>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** One avatar: a picture, or initials with a colour from the name. */
export const Playground: Story = {};

/** Without a picture the colour comes from `name`; without a name the avatar is neutral. */
export const Colours: Story = {
  render: () => html`<bk-cluster>${people.map((p) => html`<bk-avatar name=${p}></bk-avatar>`)}<bk-avatar></bk-avatar></bk-cluster>`,
};

/** `hue` sets a category colour (`--bk-hue-1` … `--bk-hue-8`) instead of the colour of the name. */
export const Hues: Story = {
  render: () => html`<bk-cluster>${hues.map((h, i) => html`<bk-avatar name=${people[i % people.length]} hue=${h}></bk-avatar>`)}</bk-cluster>`,
};

/** Five sizes and the square shape. */
export const Sizes: Story = {
  render: () => html`<bk-cluster align="end">${["xs", "sm", "md", "lg", "xl"].map((s) => html`<bk-avatar name="Grace Holt" size=${s}></bk-avatar>`)}
    <bk-avatar name="Acme Corp" shape="square" size="xl"></bk-avatar></bk-cluster>`,
};

/**
 * `status` at every size. From `md` the dot holds a symbol (check, clock, minus); offline is a hollow ring at every
 * size. The name of the avatar says the status.
 */
export const Status: Story = {
  render: () => html`<bk-stack>${(["online", "away", "busy", "offline"] as const).map((st) => html`<bk-cluster align="end">
    ${["xs", "sm", "md", "lg", "xl"].map((s) => html`<bk-avatar name="Grace Holt" size=${s} status=${st}></bk-avatar>`)}</bk-cluster>`)}</bk-stack>`,
};

/** `active` draws a ring in the accent colour around the avatar: the person who speaks now. It lies under the status dot. */
export const Active: Story = {
  render: () => html`<bk-cluster align="end">${["sm", "md", "lg", "xl"].map((s) => html`<bk-avatar name="Grace Holt" size=${s} active status="online"></bk-avatar>`)}
    <bk-avatar name="Acme Corp" shape="square" size="xl" active></bk-avatar></bk-cluster>`,
};

const team: [string, string?][] = [
  ["Ada Lindholm", "online"], ["Grace Holt"], ["Alan Tran", "away"], ["Margaret Hale"], ["Linus Thorn", "busy"], ["Barbara Lang"], ["Ken Takeda", "offline"],
];
const members = (size = "md") => team.map(([name, status]) => html`<bk-avatar name=${name} size=${size} status=${ifDefined(status)}></bk-avatar>`);

/**
 * `bk-avatar-group` puts avatars in a row. `max` shows that many and a "+N" button: it opens a list of the hidden
 * people with their status. `label` names the group.
 */
export const Group: Story = {
  render: () => html`<bk-avatar-group label="Team" max="4">${members()}</bk-avatar-group>`,
};

/** `variant="stack"` (default) lets the avatars overlap; `spread` puts them side by side with a gap. */
export const GroupVariants: Story = {
  name: "Group variants",
  render: () => html`<bk-stack>
    <bk-avatar-group label="Team, stacked" max="5">${members()}</bk-avatar-group>
    <bk-avatar-group label="Team, spread" variant="spread" max="5">${members()}</bk-avatar-group>
  </bk-stack>`,
};

/** The group follows the size of its avatars, the "+N" button too. */
export const GroupSizes: Story = {
  name: "Group sizes",
  render: () => html`<bk-stack>${["xs", "sm", "md", "lg", "xl"].map((s) => html`<bk-avatar-group label="Team" max="4">${members(s)}</bk-avatar-group>`)}</bk-stack>`,
};

/** An `active` avatar in a group lies on top, so its ring shows in full: the person who speaks now in a call. */
export const GroupActive: Story = {
  name: "Group with an active avatar",
  render: () => html`<bk-avatar-group label="In the call">
    ${team.slice(0, 5).map(([name], k) => html`<bk-avatar name=${name} size="lg" ?active=${k === 2}></bk-avatar>`)}
  </bk-avatar-group>`,
};

/** Without `max` every avatar of the group shows. */
export const GroupWithoutMax: Story = {
  name: "Group without max",
  render: () => html`<bk-avatar-group label="Team">${members()}</bk-avatar-group>`,
};

/** The people list below the faces: the button of the faces shows and hides it, and says the state with `aria-expanded`. */
const toggleList = (e: Event) => {
  const button = e.currentTarget as HTMLElement;
  const open = button.getAttribute("aria-expanded") !== "true";
  button.setAttribute("aria-expanded", String(open));
  (button.closest("bk-cluster")!.nextElementSibling as HTMLElement).hidden = !open;
};

/**
 * The whole group as one control: put it alone into a `bk-button`. The button has the `label` as its name and tooltip,
 * and is round. The "+N" is a plain count. A button shows or hides a list (`aria-expanded`); with `href` it is a link.
 */
export const GroupAsOneAction: Story = {
  name: "Group as one action",
  render: () => html`<bk-stack>
    <bk-cluster>
      <bk-button variant="ghost" size="sm" label="Show 7 people" aria-expanded="false" @click=${toggleList}>
        <bk-avatar-group max="4">${members("sm")}</bk-avatar-group>
      </bk-button>
    </bk-cluster>
    <bk-item-group label="People" hidden>${people.map((name) => html`<bk-item><bk-avatar slot="start" size="sm" decorative name=${name}></bk-avatar>${name}</bk-item>`)}</bk-item-group>
    <bk-cluster>
      <bk-button variant="outline" href="#people" label="Open the people of the team">
        <bk-avatar-group max="3">${members()}</bk-avatar-group>
      </bk-button>
    </bk-cluster>
  </bk-stack>`,
};

/** A picture with a status dot. */
export const WithPicture: Story = { name: "With picture", args: { src: photo, status: "online" } };

/** A picture that fails to load falls back to the initials. */
export const BrokenImage: Story = { name: "Picture fails → initials", args: { src: "/does-not-exist.png" } };

/** The "+N" button of a group under the pointer and with keyboard focus. */
export const States: Story = {
  render: () => html`<bk-stack>
    <bk-avatar-group label="Hover" max="3" data-state="hover" data-state-part="button.more">${members()}</bk-avatar-group>
    <bk-avatar-group label="Focus" max="3" data-state="focus" data-state-part="button.more">${members()}</bk-avatar-group>
  </bk-stack>`,
};

/** German names: the status in the name of an avatar, the "+N" button and the list of a group. */
export const Localized: Story = {
  render: () => html`<div lang="de"><bk-cluster>
    <bk-avatar name="Grace Holt" size="lg" status="away" active></bk-avatar>
    <bk-avatar-group label="Team" max="3">${members()}</bk-avatar-group>
  </bk-cluster></div>`,
};
