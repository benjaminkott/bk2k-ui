import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { ifDefined } from "lit/directives/if-defined.js";
import "./bk-avatar.js";
import "./bk-avatar-group.js";
import "./bk-cluster.js";

type Args = { name: string; hue?: string; src?: string; size: string; shape: string; status?: string; max?: number };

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

/** `max` on a `bk-avatar-group` shows that many avatars and a "+N" for the rest. */
export const Group: Story = {
  args: { max: 4 },
  argTypes: { max: { control: { type: "number", min: 1, max: people.length } } },
  render: (a) => html`<bk-avatar-group max=${ifDefined(a.max)}>${people.map((p) => html`<bk-avatar name=${p}></bk-avatar>`)}</bk-avatar-group>`,
};

/** Without `max` every avatar of the group shows. */
export const GroupAll: Story = {
  name: "Group without max",
  render: () => html`<bk-avatar-group>${people.map((p) => html`<bk-avatar name=${p}></bk-avatar>`)}</bk-avatar-group>`,
};

/** A picture with a status dot. */
export const WithPicture: Story = { name: "With picture", args: { src: photo, status: "online" } };

/** A picture that fails to load falls back to the initials. */
export const BrokenImage: Story = { name: "Picture fails → initials", args: { src: "/does-not-exist.png" } };
