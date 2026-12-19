import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-avatar.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-chip.js";
import "../../components/bk-composer.js";
import "../../components/bk-divider.js";
import "../../components/bk-grid.js";
import "../../components/bk-message.js";
import "../../components/bk-message-list.js";
import "../../components/bk-panel.js";
import "../../components/bk-pane.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-stack.js";
import "../../components/bk-surface.js";
import "../../components/bk-text.js";
import "../../components/bk-toolbar.js";
import "../demo-logos.js";

const meta = {
  title: "Patterns/Call",
  parameters: {
    docs: {
      description: {
        component: `A call: tiles of the people, a bar of controls and a chat beside them (BUILDING.md, "Call").

- The tiles are a \`bk-grid\` of \`bk-surface layer="sunken"\`. A tile shows the picture of the video, or a \`bk-avatar\` with the name when the camera is off. \`active\` on the avatar marks the person who speaks.
- The controls are one \`bk-toolbar\` in the \`footer\` of a \`bk-pane\`: it stays at the bottom and is one tab stop. A button that has a state is a toggle (\`pressed\`). The end button has \`tone="danger"\`.
- The chat is the \`aside\` of \`bk-shell-app\`. A \`data-aside-toggle\` button opens it. Below the aside breakpoint it opens as an overlay.
- The chat is a \`bk-message-list\` with a \`bk-composer\`.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const PEOPLE: { name: string; speaking?: boolean; muted?: boolean }[] = [
  { name: "Alex Rivera", muted: true },
  { name: "Sam Ortega", speaking: true },
  { name: "Mia Chen" },
  { name: "Jo Winter", muted: true },
];

const tile = (p: (typeof PEOPLE)[number]) => html`<bk-surface layer="sunken" padding="lg" radius="lg" bordered>
  <bk-stack align="center">
    <bk-avatar size="xl" name=${p.name} ?active=${p.speaking}></bk-avatar>
    <bk-text strong>${p.name}</bk-text>
    ${p.muted ? html`<bk-chip size="sm" icon="mic-off">Muted</bk-chip>` : ""}
  </bk-stack>
</bk-surface>`;

const call = (open: boolean) => html`<bk-shell-app ?aside-open=${open}>
  <bk-brand slot="header" href="#"><bk-icon slot="start" name="demo-huddle-accent"></bk-icon>Huddle</bk-brand>
  <bk-chip slot="header-end" size="sm" tone="danger" dot>Recording</bk-chip>
  <bk-button slot="header-end" variant="ghost" icon="chat" label="Chat" data-aside-toggle></bk-button>
  <bk-pane label="Weekly sync">
    <bk-grid min="md" align="stretch">${PEOPLE.map(tile)}</bk-grid>
    <bk-toolbar slot="footer" label="Call controls" variant="floating">
      <bk-button variant="ghost" icon="mic-off" pressed>Mute</bk-button>
      <bk-button variant="ghost" icon="videocam">Camera</bk-button>
      <bk-button variant="ghost" icon="screen-share">Share screen</bk-button>
      <bk-button variant="ghost" icon="group">People</bk-button>
      <bk-button variant="ghost" icon="more-horiz" label="More"></bk-button>
      <bk-divider></bk-divider>
      <bk-button variant="solid" tone="danger" icon="call-end">Leave</bk-button>
    </bk-toolbar>
  </bk-pane>
  <bk-panel slot="aside" heading="Chat" level="2">
    <bk-message-list label="Chat">
      <bk-message author="Sam Ortega" time="10:02">Can everyone see the slides?</bk-message>
      <bk-message from="user" author="You" time="10:03">Yes, all good.</bk-message>
      <bk-message author="Mia Chen" time="10:04">The link to the notes is in the invitation.</bk-message>
    </bk-message-list>
    <bk-composer slot="footer" label="Message to the call" placeholder="Write a message"></bk-composer>
  </bk-panel>
</bk-shell-app>`;

/** Four tiles, the controls at the bottom and the chat in the aside. Sam Ortega speaks. */
export const Room: StoryObj = {
  parameters: { stage: "full" },
  render: () => call(true),
};

/** On a phone the tiles are one column, and the chat opens from the Chat button as an overlay. */
export const Phone: StoryObj = {
  parameters: { stage: "phone" },
  render: () => call(false),
};
