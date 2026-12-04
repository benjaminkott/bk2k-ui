import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { createRef, ref } from "lit/directives/ref.js";
import type { BkDiagram } from "./bk-diagram.js";
import "./bk-diagram.js";
import "./bk-input-slider.js";
import "./bk-stack.js";

const flow = `flow
  columns 1,1,1
  gap 64,40
title "A salary round"
description "The team names its wish, value retention keeps the purchasing power, the bonus rewards the year, and the budget decides. Value retention is the part that every raise starts from."

team "Team" at=0,0
  body "Names the wish of each person."
retention "Value retention" at=1,0
  body "Keeps the purchasing power."
  ink
bonus "Bonus" at=2,0
  body "Rewards the year."
budget "Budget" at=1,1
  body "Decides what is possible."

team -> retention "wish"
retention -> bonus
bonus -> budget "sum"
`;

const columns = `columns
title "One salary, three places it shows"
description "The same salary shows in the payslip, in the overview of the team and in the review. The overview is drawn in the accent, because there it is compared."

column
  eyebrow "The payslip"
  item "Gross 4,500" boxed
  note "One number a month."
  foot "a month"
column
  eyebrow "The team overview"
  emphasis
  item "Alex Rivera  4,500" boxed
  item "Sam Lee  4,350" boxed
  item "Robin Park  4,620" boxed
  foot "the team side by side"
column
  eyebrow "The review"
  line "Raise: +4.2 %"
  line "Value retention: +3.1 %"
  note "One line each, for the talk."
  foot "a sentence"
`;

const bars = `bars
  bands "asked,planned,agreed,paid"
  axis "Stage of the round"
title "How far each raise got"
description "Four raises of a salary round against the stage they reached: asked, planned, agreed and paid."

row "Value retention"
  sub "For everybody."
  segments 4
  emphasis
row "Bonus"
  sub "For the year."
  segments 3
row "Promotion"
  sub "For a new role."
  segments absent=2 2

legend
  ink "reached"
  absent "still to come"
`;

const meta = {
  title: "Display/Diagram",
  component: "bk-diagram",
  parameters: { width: "2xl" },
  args: { canvas: "", margin: "" },
  argTypes: { canvas: { control: "text" }, margin: { control: "text" }, name: { control: false }, source: { control: false }, src: { control: false } },
  render: (a) => html`<bk-diagram .source=${flow} canvas=${a.canvas} margin=${a.margin}></bk-diagram>`,
} satisfies Meta<Args>;
export default meta;
type Story = StoryObj<Args>;
type Args = { canvas: string; margin: string; name?: string; source?: string; src?: string };

/** A flow: boxes on a grid, arrows with labels, one part in the accent. The text is the whole drawing. */
export const Playground: Story = {};

/** `columns`: the same thing in three places, each a column with an eyebrow, items, notes and a foot. */
export const Columns: Story = { render: () => html`<bk-diagram .source=${columns}></bk-diagram>` };

/** `bars`: rows against the bands of a scale; `absent` marks the part that is still missing. */
export const Bars: Story = { render: () => html`<bk-diagram .source=${bars}></bk-diagram>` };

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
    const diagram = createRef<BkDiagram>();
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
        @input=${(e: Event) => diagram.value && (diagram.value.source = text((e.target as HTMLElement & { value: number }).value))}></bk-input-slider>
      <bk-diagram ${ref(diagram)} .source=${text(120)}></bk-diagram>
    </bk-stack>`;
  },
};

/** A text that the grammar refuses: the message names the part and stands in the place of the drawing. */
export const Refused: Story = { render: () => html`<bk-diagram .source=${"funnel\ntitle \"Broken\"\ndescription \"A kind that the grammar does not know.\""}></bk-diagram>` };

/** The look of the app: the corners follow `--bk-radius-scale`, the colours and fonts the tokens. */
export const Looks: Story = {
  render: () => html`<bk-stack>
    <bk-diagram .source=${flow} name="look-round" style="--bk-radius-scale: 2"></bk-diagram>
    <bk-diagram .source=${flow} name="look-angular" style="--bk-radius-scale: 0"></bk-diagram>
  </bk-stack>`,
};

/** German texts, with long compounds that stay inside their boxes. */
export const Localized: Story = {
  render: () => html`<bk-diagram lang="de" .source=${`flow
  columns 1,1,1
title "Eine Gehaltsrunde"
description "Das Team nennt den Wunsch, der Werterhalt sichert die Kaufkraft, die Prämie belohnt das Jahr."
team "Arbeitnehmerwunsch" at=0,0
werterhalt "Kaufkraftsicherung" at=1,0
  ink
praemie "Leistungsprämie" at=2,0
team -> werterhalt
werterhalt -> praemie
`}></bk-diagram>`,
};
