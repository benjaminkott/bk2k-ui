import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { launchFrame } from "./frame.js";
import { launchPage } from "./pages.js";

const meta = {
  title: "Examples/Launch",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The landing page of a developer platform that does not exist: a centred showcase. The page is a flat
\`bk-shell-app\` with a sequence of bands: a centred hero with a two-tone heading, proof points and a large preview of the
product in its media region (a \`bk-card\` with a chart and a table, in the full content width), a wall of customer logos, the features in cells with hairlines
between them, a configuration file in \`bk-code\` beside its text, a centred row of numbers, a centred pull quote and a centred call to action.
The look is a few knobs on the root of the example (\`src/stories/examples/launch/bk.css\`).`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The whole landing page, from the hero to the call to action. */
export const Default: Story = { render: () => launchFrame(launchPage()) };

/** The landing page at 390px: the navigation is in the menu, the cells and the code stack, the table of the preview scrolls sideways. */
export const Phone: Story = { parameters: { stage: "phone" }, render: () => launchFrame(launchPage()) };
