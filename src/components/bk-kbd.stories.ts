import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { describeKeys, formatKeys } from "../shortcuts.js";
import "./bk-kbd.js";
import "./bk-cluster.js";
import "./bk-stack.js";

type Args = { keys: string; size: string };

const meta = {
  title: "Display/Kbd",
  component: "bk-kbd",
  args: { keys: "Mod+Shift+P", size: "md" },
  argTypes: { size: { control: "inline-radio", options: ["sm", "md", "lg"] } },
  render: (a) => html`<bk-kbd keys=${a.keys} size=${a.size}></bk-kbd>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;

const combos = ["Mod+K", "Mod+Shift+P", "Alt+Up", "Shift+Enter", "Mod+/", "Ctrl+`", "Escape", "F2"];

// Platform-specific rendering without switching the global platform: formatKeys with an explicit platform.
function platformKbd(keys: string, platform: "apple" | "other", locale: string) {
  const apple = platform === "apple";
  return html`<span role="img" aria-label=${describeKeys(keys, { apple, locale })} class="demo-keys">
    ${formatKeys(keys, { apple, locale }).map((k) => html`<bk-kbd aria-hidden="true">${k}</bk-kbd>`)}</span>`;
}

export const Playground: Story = {};

/** The three sizes. */
export const Sizes: Story = {
  render: () => html`<bk-cluster>
    <bk-kbd keys="Mod+K" size="sm"></bk-kbd><bk-kbd keys="Mod+K"></bk-kbd><bk-kbd keys="Mod+K" size="lg"></bk-kbd>
  </bk-cluster>`,
};

/** The same keys as a Mac and a Windows/Linux keyboard name them, in English and German. */
export const Platforms: Story = {
  render: () => {
    const row = (keys: string) => html`<tr>
      <td><code>${keys}</code></td>
      <td>${platformKbd(keys, "apple", "en")}</td>
      <td>${platformKbd(keys, "other", "en")}</td>
      <td lang="de">${platformKbd(keys, "other", "de")}</td>
    </tr>`;
    return html`<table class="demo-table">
      <thead><tr><th scope="col" align="left">keys</th><th scope="col" align="left">Mac</th><th scope="col" align="left">Windows / Linux</th><th scope="col" align="left">Deutsch</th></tr></thead>
      <tbody>${combos.map(row)}</tbody>
    </table>`;
  },
};

/** Text in the element shows as it is, for one key or a key without a combination. */
export const Literal: Story = {
  name: "Literal text",
  render: () => html`<bk-cluster>
    <bk-kbd>Esc</bk-kbd><bk-kbd>Tab</bk-kbd><bk-kbd>?</bk-kbd>
  </bk-cluster>`,
};

/** In a sentence the keys sit on the line of the text. */
export const InText: Story = {
  name: "In running text",
  parameters: { width: "md" },
  render: () => html`<p class="demo-text demo-leading">
    Press <bk-kbd keys="Mod+K"></bk-kbd> to search, or <bk-kbd keys="Mod+/" size="sm"></bk-kbd> to see every shortcut.
  </p>`,
};
