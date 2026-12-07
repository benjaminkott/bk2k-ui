import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { recordsFrame } from "./frame.js";
import { artistPage, artistsPage, releasePage, releasesPage } from "./catalogue.js";
import { clubPage } from "./club.js";
import { articlePage, journalPage } from "./journal.js";
import { homePage } from "./pages.js";

const meta = {
  title: "Examples/Records",
  tags: ["dev"],
  parameters: {
    layout: "fullscreen",
    stage: "full",
    docs: {
      description: {
        component: `The home page of a record label that does not exist. The look is loud: the whole page is in the orange
of the label (a brand-colour page), with cream text and controls, a heavy round display face in capitals and covers on
light cards. The page is the same in both themes. The look is a few knobs on the root of the example
(\`src/stories/examples/records/bk.css\`): \`--bk-canvas\` with \`--bk-canvas-vivid: 1\` makes the orange page.`,
      },
    },
  },
} satisfies Meta;
export default meta;
type Story = StoryObj;

/** The home page: the record of the month, the new arrivals, the club and the playlists. */
export const Home: Story = { render: () => recordsFrame(homePage()) };

/** The catalogue: a filter for the format, the sort order, the releases and the pages. */
export const Releases: Story = { render: () => recordsFrame(releasesPage(), "Releases") };

/** One release: the cover, the choice of the format, the tracks, the credits and more releases. */
export const Release: Story = { render: () => recordsFrame(releasePage(), "Releases") };

/** The artists of the label, each with the cover of the newest record. */
export const Artists: Story = { render: () => recordsFrame(artistsPage(), "Artists") };

/** One artist: the name in the display face, the releases and the concerts. */
export const Artist: Story = { render: () => recordsFrame(artistPage(), "Artists") };

/** The journal: the newest story large, the others as cards. */
export const Journal: Story = { render: () => recordsFrame(journalPage(), "Journal") };

/** One story of the journal: the title, a wide picture and the text in the reading width. */
export const Article: Story = { render: () => recordsFrame(articlePage(), "Journal") };

/** The club: the memberships, the questions and the form to join. */
export const Club: Story = { render: () => recordsFrame(clubPage(), "Club") };

/** The home page at 390px: the navigation is in the menu, the covers stack. */
export const Phone: Story = { parameters: { stage: "phone" }, render: () => recordsFrame(homePage()) };
