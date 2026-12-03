import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { commonsFrame } from "./frame.js";
import { homePage } from "./pages.js";

const meta = {
  title: "Examples/Commons",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The site of an open-source foundation that does not exist. A dark row of links to the other sites of the
foundation sits above the header (\`bk-shell-sites\` in the \`banner\` slot of \`bk-shell-app\`). The home page is a sequence of bands: an
announcement, a hero, features, a logo wall, a picture beside text, teasers, plans, people, questions and a call to action.
The look is a few knobs on the root of the example (\`src/stories/examples/commons/bk.css\`): an orange accent, small
corners and a short rule under the headings of the bands (\`--bk-heading-rule\`). The pictures and the partner logos
are inline SVGs in the colours of the palette: choose another palette in the toolbar, and they change with it.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The home page: teasers made of a picture and a title link, the picture on top or beside the text, plans with centred text. */
export const Home: Story = { render: () => commonsFrame(homePage()) };

/** The home page at 390px: the row of sites scrolls, the navigation is in the menu, the teaser rows put the picture on top. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => commonsFrame(homePage()) };
