import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { photos } from "../stories/photos.js";
import "./bk-button.js";
import "./bk-icon.js";
import "./bk-link.js";
import "./bk-progress.js";
import "./bk-stack.js";
import "./bk-tasks.js";
import "./bk-tasks-item.js";
import "./bk-tasks-tray.js";

type Args = { heading: string; summary: string; open: boolean; tone: string; variant: string };

const jobs = html`<bk-tasks label="Scenes" divided>
  <bk-tasks-item state="running" heading="House on the cliff" description="Picture 64 of 150"><img slot="start" src=${photos.coast.src} alt="">
    <bk-progress slot="progress" size="sm" label="House on the cliff" hide-label value="64" max="150" running></bk-progress>
    <bk-button slot="actions" size="sm" variant="soft" icon="close" label="Cancel House on the cliff"></bk-button></bk-tasks-item>
  <bk-tasks-item state="pending" heading="Terrace table" description="Next"><img slot="start" src=${photos.dining.src} alt="">
    <bk-button slot="actions" size="sm" variant="soft" icon="close" label="Cancel Terrace table"></bk-button></bk-tasks-item>
  <bk-tasks-item state="pending" heading="Dunes" description="2nd in the queue"><img slot="start" src=${photos.walk.src} alt="">
    <bk-button slot="actions" size="sm" variant="soft" icon="close" label="Cancel Dunes"></bk-button></bk-tasks-item>
  <bk-tasks-item state="done" heading="Harbour"><img slot="start" src=${photos.boats.src} alt=""><span slot="end">0:52</span></bk-tasks-item>
</bk-tasks>`;
const bar = html`<bk-progress slot="progress" size="sm" label="All scenes" hide-label value="202" max="504" running></bk-progress>`;

const meta = {
  title: "Display/Tasks Tray",
  component: "bk-tasks-tray",
  args: { heading: "Rendering 4 scenes", summary: "Scene 2 of 4 · about 2 minutes left", open: false, tone: "neutral", variant: "box" },
  argTypes: { variant: { control: "inline-radio", options: ["box", "pill"] }, tone: { control: "inline-radio", options: ["neutral", "success", "warning", "danger", "attention"] } },
  parameters: { width: "sm" },
  render: (a) => html`<bk-tasks-tray heading=${a.heading} summary=${a.summary} ?open=${a.open} tone=${a.tone} variant=${a.variant}>${bar}${jobs}</bk-tasks-tray>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

/** Closed: the heading, a summary and the bar of the whole. In an app it is in a `bk-float` in the corner of the page. */
export const Playground: Story = {};

/** `box`, and `pill`: closed, it is a small button with a ring and the words that matter. */
export const Variants: Story = {
  render: () => html`<bk-stack>
    <bk-tasks-tray heading="Rendering 4 scenes" summary="Scene 2 of 4 · about 2 minutes left">${bar}${jobs}</bk-tasks-tray>
    <bk-tasks-tray variant="pill" heading="Rendering 4 scenes" summary="2 of 4"><bk-progress slot="start" variant="ring" hide-label running label="All scenes" value="40"></bk-progress>${bar}${jobs}</bk-tasks-tray>
  </bk-stack>`,
};

const ended = (failed: boolean) => html`<bk-tasks label="Scenes" divided>
  ${failed ? html`<bk-tasks-item state="error" heading="Terrace table" description="Out of memory"><img slot="start" src=${photos.dining.src} alt="">
    <bk-button slot="actions" size="sm" variant="soft" icon="refresh" label="Try again: Terrace table"></bk-button></bk-tasks-item>` : html`<bk-tasks-item state="done" heading="Terrace table"><img slot="start" src=${photos.dining.src} alt=""><span slot="end">1:12</span></bk-tasks-item>`}
  <bk-tasks-item state="done" heading="House on the cliff"><img slot="start" src=${photos.coast.src} alt=""><span slot="end">2:40</span></bk-tasks-item>
  <bk-tasks-item state="done" heading="Harbour"><img slot="start" src=${photos.boats.src} alt=""><span slot="end">0:52</span></bk-tasks-item>
</bk-tasks>`;

/** A job that failed, and all jobs ready: the tone colours the summary, so the closed tray says it too. */
export const Tones: Story = {
  render: () => html`<bk-stack>
    <bk-tasks-tray heading="Rendering 3 scenes" summary="2 of 3 ready · 1 failed" tone="danger">${ended(true)}</bk-tasks-tray>
    <bk-tasks-tray heading="The scenes are ready" summary="3 scenes in 5 minutes" tone="success"><bk-icon slot="start" name="check-circle"></bk-icon>${ended(false)}</bk-tasks-tray>
  </bk-stack>`,
};

/** The list opens above the header. It scrolls in its box, and the header stays in its place. */
export const Open: Story = { args: { open: true } };

/** Buttons in the header, and a link to the page with all jobs in the footer. */
export const ActionsAndFooter: Story = {
  args: { open: true },
  render: (a) => html`<bk-tasks-tray heading=${a.heading} summary=${a.summary} ?open=${a.open}>${bar}${jobs}
    <bk-button slot="actions" size="sm" variant="ghost" icon="close" label="Cancel all"></bk-button>
    <bk-link slot="footer" href="#jobs">All jobs</bk-link></bk-tasks-tray>`,
};

/** The states of the header button. */
export const States: Story = {
  render: () => html`<bk-tasks-tray heading="Hover" summary="Scene 2 of 4" data-state="hover" data-state-part="[part='button']">${jobs}</bk-tasks-tray>
    <bk-tasks-tray heading="Focus" summary="Scene 2 of 4" data-state="focus" data-state-part="[part='button']">${jobs}</bk-tasks-tray>`,
};

/** `persist-key` keeps the open state that the user chose. */
export const Persisted: Story = {
  render: (a) => html`<bk-tasks-tray heading=${a.heading} summary=${a.summary} persist-key="story-renders">${bar}${jobs}</bk-tasks-tray>`,
};
