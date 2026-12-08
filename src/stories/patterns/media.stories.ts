import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import "../../components/bk-disclosure.js";
import "../../components/bk-preview.js";
import "../../components/bk-stack.js";
import "../../components/bk-text.js";

const meta = {
  title: "Patterns/Media",
  parameters: {
    docs: {
      description: {
        component: `Embedded media costs and excludes people when it is plain: a heavy player loads before anyone asks for it, and audio has no text.

- **Video: a facade.** \`<bk-preview facade poster="…" src="…" label="…">\` shows the poster and a real play button. The player loads only when the button is activated, and then has the focus. Nothing plays by itself.
- **Audio: a transcript.** A native \`<audio controls>\` keeps the keyboard and the platform controls. The transcript sits right under it in a \`<bk-disclosure>\`, so people who cannot hear it, and people who skim, have the text.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const shot = "data:image/svg+xml," + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360">
  <rect width="640" height="360" fill="#dfe6ee"/><rect x="40" y="40" width="360" height="30" rx="6" fill="#3b4a5a"/><rect x="40" y="90" width="260" height="14" rx="6" fill="#7b8896"/>
</svg>`);

/** A video facade: the poster and a play button, no player yet. */
export const VideoFacade: StoryObj = {
  name: "Video facade",
  parameters: { width: "md" },
  render: () => html`<bk-preview facade poster=${shot} srcdoc="<p>The player would load here.</p>" viewport="tablet" label="Intro video"></bk-preview>`,
};

/** Audio with a transcript: the native player, and the text under it in a disclosure. */
export const AudioWithTranscript: StoryObj = {
  name: "Audio with a transcript",
  parameters: { width: "md" },
  render: () => html`<bk-stack>
    <bk-text strong>Episode 12: Shipping on Fridays</bk-text>
    <audio controls preload="none" aria-label="Episode 12: Shipping on Fridays"></audio>
    <bk-disclosure label="Transcript">
      <bk-stack>
        <bk-text>Alex Rivera: Welcome back. Today we talk about releases that do not need a weekend.</bk-text>
        <bk-text>Sam Okafor: The short version is small steps, a checklist and a rollback that someone has practised.</bk-text>
      </bk-stack>
    </bk-disclosure>
  </bk-stack>`,
};
