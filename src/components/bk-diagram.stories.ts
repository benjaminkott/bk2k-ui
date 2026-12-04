import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { createRef, ref } from "lit/directives/ref.js";
import type { BkDiagram } from "./bk-diagram.js";
import "./bk-diagram.js";
import "./bk-input-slider.js";
import "./bk-stack.js";
import { diagrams } from "../stories/diagrams.js";


const meta = {
  title: "Display/Diagram",
  component: "bk-diagram",
  parameters: { width: "2xl" },
  args: { canvas: "", margin: "" },
  argTypes: { canvas: { control: "text" }, margin: { control: "text" }, name: { control: false }, source: { control: false }, src: { control: false } },
  render: (a) => html`<bk-diagram .source=${diagrams.office} canvas=${a.canvas} margin=${a.margin}></bk-diagram>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;
type Args = { canvas: string; margin: string; name?: string; source?: string; src?: string };

const diagram = (source: string) => html`<bk-diagram .source=${source}></bk-diagram>`;

/** `flow`: boxes on a grid (`at`, `span`), groups, a `person` and a `store`, `new` and `absent` parts, the one part in `ink`, and arrows: `->` a call, `<->` a call and its answer, `=>` the emphasis. */
export const Playground: Story = {};

/** A small `flow`: three nodes in a row, the emphasis on the arrow that matters. */
export const Flow: Story = {
  render: () => diagram(diagrams.flow),
};

/** `sequence`: lanes from left to right, the messages between them in phases, top to bottom. */
export const Sequence: Story = {
  render: () => diagram(diagrams.sequence),
};

/** `matrix`: rows against columns, each cell a sign (`yes`, `partly`, `no`, `unknown`); one column is the emphasis. */
export const Matrix: Story = {
  render: () => diagram(diagrams.matrix),
};

/** `tiles`: a few figures, each with its label; one is the emphasis. */
export const Tiles: Story = {
  render: () => diagram(diagrams.tiles),
};

/** `columns`: parts side by side, each with its items; an `absent` column is still to come. */
export const Columns: Story = {
  render: () => diagram(diagrams.columns),
};

/** `bars`: rows against a scale, in segments of a state (`ok`, `warn`, `error`) up to a target. */
export const Bars: Story = {
  render: () => diagram(diagrams.bars),
};

/** `units`: one square per thing; a part that is `degraded` or `missing` shows as such. */
export const Units: Story = {
  render: () => diagram(diagrams.units),
};

/** `cells`: a map of needs in groups, each cell with its state. */
export const Cells: Story = {
  render: () => diagram(diagrams.cells),
};

/** `chips`: features in rows; a filled chip is in the first release, an outlined one a small first version, a bare one comes later. */
export const Chips: Story = {
  render: () => diagram(diagrams.chips),
};

/** `sketch`: the regions of a screen, for an interface that does not exist yet. */
export const Sketch: Story = {
  render: () => diagram(diagrams.sketch),
};

/** A `sketch` of the places of an interface, with the features in each place as chips and a band under the surface. */
export const PageGrid: Story = {
  name: "Page grid",
  render: () => diagram(diagrams.pageGrid),
};

/** `columns` with controls: a bar, a dialog, a list and keycaps, drawn as the parts of an interface. */
export const Interface: Story = {
  render: () => diagram(diagrams.interface),
};

/** `compose`: two layouts in one drawing; here a sketch with a numbered place and the `notes` that explain it. */
export const Compose: Story = {
  render: () => diagram(diagrams.compose),
};

/** `slot` gives a node a colour of the chart palette (the same as a series of a chart of the same thing), `tone` a colour of meaning. */
export const NodeColours: Story = {
  name: "Node colours",
  render: () => diagram(diagrams.nodeColours),
};

/** `zoomable`: a press (or Enter, Space) opens a dense drawing in a dialog at the width of the window. */
export const Zoomable: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-diagram zoomable .source=${diagrams.office}></bk-diagram>`,
};

/** The text can also stand between the tags, indented with the markup. */
export const Markup: Story = {
  name: "Text in the markup",
  render: () => html`<bk-diagram>
    flow
      columns 1,1
    title "Asked and agreed"
    description "A wish of the team becomes an agreed raise."
    wish "Wish" at=0,0
    agreed "Agreed" at=1,0
      ink
    wish -> agreed "talk"
  </bk-diagram>`,
};

/** An app writes the text from its own numbers: here the bonus follows the slider. */
export const FromNumbers: Story = {
  name: "From numbers",
  render: () => {
    const el = createRef<BkDiagram>();
    const text = (bonus: number) => `flow
  columns 1,1,1
title "The new salary"
description "The old salary, plus value retention, plus a bonus of ${bonus} euros."
old "Old salary" at=0,0
  body "4,200"
retention "Value retention" at=1,0
  body "+180"
  ink
total "New salary" at=2,0
  body "${4380 + bonus}"
old -> retention
retention -> total "+${bonus}"
`;
    return html`<bk-stack>
      <bk-input-slider label="Bonus" min="0" max="400" step="20" .value=${120} show-value
        @input=${(e: Event) => el.value && (el.value.source = text((e.target as HTMLElement & { value: number }).value))}></bk-input-slider>
      <bk-diagram ${ref(el)} .source=${text(120)}></bk-diagram>
    </bk-stack>`;
  },
};

/** A text that the grammar refuses: the message names the line and stands in the place of the drawing. */
export const Refused: Story = { render: () => diagram(`funnel\ntitle "Broken"\ndescription "A kind that the grammar does not know."`) };

/** The look of the app: the corners follow `--bk-radius-scale` (rounder, more angular), the pads and gaps `--bk-space-scale` (airy, compact), the colours and fonts the tokens. */
export const Looks: Story = {
  render: () => html`<bk-stack>
    <bk-diagram .source=${diagrams.office} name="look-round" style="--bk-radius-scale: 2; --bk-space-scale: 1.25"></bk-diagram>
    <bk-diagram .source=${diagrams.office} name="look-angular" style="--bk-radius-scale: 0; --bk-space-scale: 0.85"></bk-diagram>
  </bk-stack>`,
};

/** German texts, with long compounds that stay inside their boxes; the words that the drawing writes itself (the legend of the signs) come from the catalog. */
export const Localized: Story = {
  render: () => html`<bk-stack><bk-diagram lang="de" .source=${`matrix
title "Wo man eine Seite ändert"
description "Drei Produkte gegen drei Orte der Bearbeitung."
column "In der Seite"
column "Im Panel"
emphasis column="In der Seite"
row "Produkt A": yes partly
row "Produkt B": no unknown
`}></bk-diagram><bk-diagram lang="de" .source=${diagrams.german}></bk-diagram></bk-stack>`,
};
