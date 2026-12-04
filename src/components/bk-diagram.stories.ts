import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html } from "lit";
import { createRef, ref } from "lit/directives/ref.js";
import type { BkDiagram } from "./bk-diagram.js";
import "./bk-diagram.js";
import "./bk-input-slider.js";
import "./bk-stack.js";

/** A flow with groups, a person and a store, new and absent parts, and arrows of three kinds. */
const flow = `flow
  columns 1,1,0.9
  gap 120,40
title "One request leaves the office"
description "The browser asks the backoffice, which answers from its cache and its database. One read-only request crosses the boundary to a service outside; nothing is written back across it."

group office "your office"
  browser "Browser"
    at 0,0
    span 2
    body "Opens the backoffice in a tab."
    person
  app "Backoffice"
    at 0,1
    span 2
    body "Routes each request. Read-only, except the forms you send."
    ink
  cache \`cache[]\`
    at 0,2
    body "One entry per key."
    new
  db "Database"
    at 1,2
    body "The records of the office."
    store
group outside "outside"
  rates \`rates.example.com\`
    at 2,1
    body "Exchange rates, once a day."
    absent
  mail "Mail service"
    at 2,2
    body "Sends the receipts."
    absent

browser <-> app "request · page"
cache -> app
db -> app
outside => app "read-only"
  via h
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

const diagram = (source: string) => html`<bk-diagram .source=${source}></bk-diagram>`;

/** `flow`: boxes on a grid (`at`, `span`), groups, a `person` and a `store`, `new` and `absent` parts, the one part in `ink`, and arrows: `->` a call, `<->` a call and its answer, `=>` the emphasis. */
export const Playground: Story = {};

/** A small `flow`: three nodes in a row, the emphasis on the arrow that matters. */
export const Flow: Story = {
  render: () => diagram(`flow
  columns 1,1,1
title "A request passes the cache first"
description "A request reaches the cache. On a miss, the cache asks the store."

request "Request"
  at 0,0
  person
cache \`cache[]\`
  at 1,0
  body "one entry per key"
  new
store "Store"
  at 2,0
  store

request -> cache
cache => store "miss"
`),
};

/** `sequence`: lanes from left to right, the messages between them in phases, top to bottom. */
export const Sequence: Story = {
  render: () => diagram(`sequence
title "A link opens a preview once"
description "Two lanes, the browser and the site, in one phase: the browser sends the link, the site answers with the page."

lane browser "Browser"
  person
lane site "Site"
phase "Redeem"
  browser -> site "/news?preview=token"
  site => browser "page with hidden content"
`),
};

/** `matrix`: rows against columns, each cell a sign (`yes`, `partly`, `no`, `unknown`); one column is the emphasis. */
export const Matrix: Story = {
  render: () => diagram(`matrix
title "Where a person changes a page"
description "Three products against three places where a person edits."

column "In the page"
column "In a panel"
column "In a form"
emphasis column="In the page"

row "Product A": yes partly yes
row "Product B": no unknown yes
row "Product C": partly yes no
`),
};

/** `tiles`: a few figures, each with its label; one is the emphasis. */
export const Tiles: Story = {
  render: () => diagram(`tiles
title "Where the requests come from"
description "The number of requests from each source."

tile "27" "Customers"
  emphasis
tile "15" "Field test"
tile "9" "Own team"
`),
};

/** `columns`: parts side by side, each with its items; an `absent` column is still to come. */
export const Columns: Story = {
  render: () => diagram(`columns
title "Three parts, one chain"
description "Three columns, each with the identifiers that it holds. The appendix is still missing."

column "Requirements"
  item "Functional needs" id=F1
  item "Technical needs" id=T1
column "Target"
  emphasis
  item "Architecture" id=A1
column "Appendix"
  absent
  item "Descriptions" absent
`),
};

/** `bars`: rows against a scale, in segments of a state (`ok`, `warn`, `error`) up to a target. */
export const Bars: Story = {
  render: () => diagram(`bars
  max 10
  unit steps
title "Integration passes the fewest steps"
description "One bar per area, in steps that pass and fail, against all steps of the area."

row "Editing"
  target 8
  segments ok=7 warn=1
row "Integration"
  target 9
  segments ok=2 error=4
  emphasis
row "Reports"
  target 6
  segments ok=5 warn=1

legend
  ok "passes"
  warn "passes in part"
  error "fails"
`),
};

/** `units`: one square per thing; a part that is `degraded` or `missing` shows as such. */
export const Units: Story = {
  render: () => diagram(`units
title "A copy answers less"
description "Each square is one entry. The copy returns the stored entries and none of the computed ones."

row "The live system"
  parts 40
row "The copy"
  missing "computed entries"
  parts 28 degraded=12
`),
};

/** `cells`: a map of needs in groups, each cell with its state. */
export const Cells: Story = {
  render: () => diagram(`cells
title "Gap map"
description "The needs in two groups, each a cell with its state."

group "Edit"
  F1.1 yes
  F1.2 partly
  F1.3 yes
group "Compose"
  sub "1 of 3 missing"
  F2.1 partly
  F2.2 yes
  F2.3 no
`),
};

/** `chips`: features in rows; a filled chip is in the first release, an outlined one a small first version, a bare one comes later. */
export const Chips: Story = {
  render: () => diagram(`chips
title "Feature map"
description "Features in two rows. A filled chip is in the first release, an outlined one is a small first version, a bare one comes later."

row "Baseline"
  chips A1 A2 (B1) ~B2
row "Common"
  chips C1 (C2)* ~D1!

legend
  filled "first release"
  outline "small first version"
  plain "later"
  ring "only with workspaces"
`),
};

/** `sketch`: the regions of a screen, for an interface that does not exist yet. */
export const Sketch: Story = {
  render: () => diagram(`sketch
  height 240
title "A panel beside the page"
description "A screen with a toolbar, the page and a panel on the right."

screen "Panel on the right"
  column
    region "toolbar"
      size 30
      surface raised
    row
      region "page" lines=6 surface=raised
        emphasis
      region "panel" lines=4 size=90
`),
};

/** A `sketch` of the places of an interface, with the features in each place as chips and a band under the surface. */
export const PageGrid: Story = {
  name: "Page grid",
  render: () => diagram(`sketch
  height 200
title "Features by place"
description "The page grid of an editing interface: the toolbar holds the viewport switch and the save state, the page holds text with a live preview, which is the emphasis, and insert at a position, the panel holds the element fields, and the band under the surface holds drafts and permissions."

screen
  column
    region
      size 44
      surface raised
      across 2
      chip "C3" "Viewport switch"
      chip "D1" "Save state"
    row
      region "PAGE"
        surface sunken
        chip "A1" "Text, live preview" emphasis
        chip "B4" "Insert at a position"
      region "PANEL"
        size 220
        surface raised
        chip "A4" "Element fields"
  band "UNDER THE SURFACE"
    chip "D3" "Drafts"
    chip "E1" "Permissions"
`),
};

/** `columns` with controls: a bar, a dialog, a list and keycaps, drawn as the parts of an interface. */
export const Interface: Story = {
  render: () => diagram(`columns
title "A save in two steps"
description "A bar with the save state and a dialog that asks before a save, beside the structure of the page."

column "Live page"
  place bar
  row
    button "Live" strong small
    text "Unsaved · 1" strong
    chip "D1,D3" push
  frame "Save to the live page?" close strong
    text "Visitors see this change at once."
    row
      button "Cancel" small push
      button "Save live" ink small
column "Structure"
  list handle
    row "Teaser cards" selected chip=B1
    row "  Card · Summer"
    row "Holiday notice" muted right="24.12."
  row
    keycap "Ctrl"
    keycap "↑"
    text "one position up"
`),
};

/** `compose`: two layouts in one drawing; here a sketch with a numbered place and the `notes` that explain it. */
export const Compose: Story = {
  render: () => diagram(`compose
title "A place and its principle"
description "A sketch with one numbered place, and the principle that it shows."

part
  weight 1.4
  sketch
    height 220
  screen
    region "PAGE"
      surface raised
      field lines=2 focus cursor marker=1
part
  notes
  note 1 "Change with one click"
    body "A click on a text starts the change."
`),
};

/** `slot` gives a node a colour of the chart palette (the same as a series of a chart of the same thing), `tone` a colour of meaning. */
export const NodeColours: Story = {
  name: "Node colours",
  render: () => diagram(`flow
  columns 1,1,1
title "A salary round in three parts"
description "The old salary, value retention in the colour of its series, and a bonus in the colour of its series; the budget check has a warning."

old "Old salary" at=0,0
  body "4,200"
retention "Value retention" at=1,0
  body "+180"
  slot 1
bonus "Bonus" at=2,0
  body "+120"
  slot 2
check "Budget check" at=1,1
  body "Over the plan by 2 %."
  tone warning

old -> retention
retention -> bonus
bonus -> check
`),
};

/** `zoomable`: a press (or Enter, Space) opens a dense drawing in a dialog at the width of the window. */
export const Zoomable: Story = {
  parameters: { width: "sm" },
  render: () => html`<bk-diagram zoomable .source=${flow}></bk-diagram>`,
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
    <bk-diagram .source=${flow} name="look-round" style="--bk-radius-scale: 2; --bk-space-scale: 1.25"></bk-diagram>
    <bk-diagram .source=${flow} name="look-angular" style="--bk-radius-scale: 0; --bk-space-scale: 0.85"></bk-diagram>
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
`}></bk-diagram><bk-diagram lang="de" .source=${`flow
  columns 1,1,1
title "Eine Gehaltsrunde"
description "Das Team nennt den Wunsch, der Werterhalt sichert die Kaufkraft, die Prämie belohnt das Jahr."
team "Arbeitnehmerwunsch" at=0,0
  body "Jede Person nennt ihren Wunsch."
werterhalt "Kaufkraftsicherung" at=1,0
  body "Gleicht die Teuerung aus."
  ink
praemie "Leistungsprämie" at=2,0
  body "Belohnt das Jahr."
team -> werterhalt
werterhalt -> praemie
`}></bk-diagram></bk-stack>`,
};
