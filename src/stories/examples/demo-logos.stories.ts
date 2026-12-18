import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { DEMO_LOGOS, demoLogo, type DemoLogo } from "../demo-logos.js";
import "../demo-logos.css";
import "../../components/bk-cluster.js";
import "../../components/bk-grid.js";
import "../../components/bk-icon.js";
import "../../components/bk-icon-tile.js";
import "../../components/bk-item.js";
import "../../components/bk-item-group.js";
import "../../components/bk-logo.js";

const meta = {
  title: "Examples/Demo Logos",
  tags: ["dev"],
  parameters: {
    width: "2xl",
    docs: {
      description: {
        component: `The logos of invented apps for the demos. Use them in a story, a pattern or an example that shows apps, projects or services.
Import \`src/stories/demo-logos.ts\`. The package does not contain them. Choose the form by the use:

- **One colour** (\`icon="demo-paylark"\`): the colour of the text. For a navigation, a dense list and small sizes.
- **Two colours** (\`icon="demo-paylark-duo"\`): the text and the second accent of the theme. For the brand of an app. Change the palette in the toolbar to see it.
- **Full colour** (\`demoLogo("paylark")\`, an address for a \`bk-logo\` or an \`<img>\`): an app icon in its own colours, the same
  in each theme. For a store, a list of services, a wall of customers.`,
      },
    },
  },
} satisfies Meta;
export default meta;

const names = (Object.keys(DEMO_LOGOS) as DemoLogo[]).sort();
/** The key of a logo as a name: "orbit-nine" is "Orbit nine". */
const label = (name: DemoLogo) => `${name[0].toUpperCase()}${name.slice(1).replaceAll("-", " ")}`;
const half = Math.ceil(names.length / 2);

/** Each logo in its three forms: one colour, two colours, full colour. */
export const AllLogos: StoryObj = {
  name: "All logos",
  render: () => html`<bk-grid cols="2" min="lg">${[names.slice(0, half), names.slice(half)].map((list) => html`<bk-item-group label=${`${label(list[0])} to ${label(list.at(-1)!)}`} surface divided>
    ${list.map((name) => html`<bk-item description=${`demo-${name}`}>${label(name)}
      <bk-cluster slot="end">
        <bk-icon size="sm" name=${`demo-${name}`}></bk-icon>
        <bk-icon-tile size="lg" icon=${`demo-${name}`}></bk-icon-tile>
        <bk-icon-tile size="lg" icon=${`demo-${name}-duo`}></bk-icon-tile>
        <bk-logo class="demo-logo-tile" name=${name} src=${demoLogo(name)} decorative></bk-logo>
      </bk-cluster>
    </bk-item>`)}
  </bk-item-group>`)}</bk-grid>`,
};
