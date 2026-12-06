import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { siteFrame } from "./frame.js";
import { articlePage, galleryPage, homePage, roomsPage } from "./pages.js";

const meta = {
  title: "Examples/Harbour",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The site of a small hotel on a rocky coast that does not exist: a site that lives on its photos. The pages
open with a photo in the \`background\` slot of \`bk-page-hero\`: the hero is then a dark band with a scrim, and its text and
buttons use the colours of the dark theme. Below it are bands of \`bk-page-section\`: a booking bar, a photo beside a text,
room cards, a carousel on an ink band and a quote on a band with a photo texture. The look is a few knobs on the root of the
example (\`src/stories/examples/harbour/bk.css\`): slate blue and sand, serif headings, small corners and much space.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The home page: the photo of the house, the booking bar, the kitchen, the rooms, the days on the coast, a guest's words and the journal. */
export const Home: Story = { render: () => siteFrame("home", homePage()) };

/** The rooms: a short photo hero, the booking bar, one band for each room, and what every room has. */
export const Rooms: Story = { render: () => siteFrame("rooms", roomsPage()) };

/** One story of the journal: a photo hero with the text in the centre, the text in a reading column with a photo, and more stories. */
export const Article: Story = { render: () => siteFrame("journal", articlePage()) };

/** All photos in a grid. A photo opens the lightbox with a filmstrip. */
export const Gallery: Story = { render: () => siteFrame("gallery", galleryPage()) };

/** The home page at 390px: the photo hero keeps its height, the booking fields stack, the cards stand one in a row. */
export const Mobile: Story = { parameters: { stage: "phone" }, render: () => siteFrame("home", homePage()) };
