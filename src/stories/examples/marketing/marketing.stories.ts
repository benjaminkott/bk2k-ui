import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { marketingFrame } from "./frame.js";
import { homePage } from "./pages.js";

const meta = {
  title: "Examples/Marketing",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The product page of a payroll service that does not exist. The page is a flat \`bk-shell-app\` with the
navigation in the middle of the header and a sequence of bands: a hero with a two-tone heading and proof points, the reasons
beside an introduction (\`layout="split"\`), a picture with one large number, a row of features, rows of picture and text, the
comparison of the plans, resources in a carousel, questions and a closing call to action. The footer is a \`bk-page-footer\`.
The look is a few knobs on the root of the example (\`src/stories/examples/marketing/bk.css\`). The pictures are inline SVGs in the
colours of the theme: choose another palette in the toolbar, and they change with it.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The whole product page, from the hero to the call to action. */
export const Default: Story = { render: () => marketingFrame(homePage()) };

/** The product page at 390px: the navigation is in the menu, the split sections and the rows stack, the pictures come first, the table scrolls sideways. */
export const Phone: Story = { parameters: { stage: "phone" }, render: () => marketingFrame(homePage()) };
