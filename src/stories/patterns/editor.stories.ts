import type { Meta, StoryObj } from "@storybook/web-components-vite";
import { html, render, svg } from "lit";
import type { BkSplit } from "../../components/bk-split.js";
import type { SequenceMoveDetail, SequenceSelectDetail } from "../../components/bk-sequence.js";
import type { TransformChange, TransformItem, TransformSelectDetail } from "../../components/bk-transform.js";
import "../../components/bk-bar.js";
import "../../components/bk-brand.js";
import "../../components/bk-button.js";
import "../../components/bk-form-row.js";
import "../../components/bk-grid.js";
import "../../components/bk-image-strip.js";
import "../../components/bk-image-tile.js";
import "../../components/bk-input-inline.js";
import "../../components/bk-input-number.js";
import "../../components/bk-input-slider.js";
import "../../components/bk-nav.js";
import "../../components/bk-nav-item.js";
import "../../components/bk-pane.js";
import "../../components/bk-panel.js";
import "../../components/bk-segmented.js";
import "../../components/bk-sequence.js";
import "../../components/bk-sequence-clip.js";
import "../../components/bk-sequence-track.js";
import "../../components/bk-shell-app.js";
import "../../components/bk-split.js";
import "../../components/bk-stack.js";
import "../../components/bk-stage.js";
import "../../components/bk-text.js";
import "../../components/bk-transform.js";
import { photos } from "../photos.js";

const meta = {
  title: "Patterns/Editor",
  parameters: {
    docs: {
      description: {
        component: `An editor that fills the window: a picture in the middle, tools around it and the time below (BUILDING.md, "Editor").

- A \`bk-nav stacked\` is the rail of the sections. An item opens its panel beside it, and a click on the open one closes the panel (\`split.toggle()\`).
- Two \`bk-split\` arrange the panes: a vertical one with the time below, and in its upper pane a horizontal one with the panels left and right of the picture. The side panes and the time have \`data-keep-size\`: a
  larger window gives its room to the picture.
- The picture is a \`bk-stage\`, with a \`bk-transform\` over it. The panel at the right shows the numbers of the chosen item. Both change the same data.
- The time is a \`bk-sequence\`. A clip and its item in the picture are one choice.
- In a narrow window, the side panes float over the picture (\`float-below\`).`,
      },
    },
  },
} satisfies Meta;
export default meta;

interface Part extends TransformItem { rotation: number; kind: "picture" | "words"; src?: string; words?: string; start: number; end: number; track: string }

function editor() {
  const host = document.createElement("div");
  host.className = "demo-contents";
  let parts: Part[] = [
    { value: "boats", label: "Harbour", kind: "picture", src: photos.boats.src, x: 1380, y: 640, width: 720, height: 450, rotation: 0, corners: "ratio", sides: "none", start: 3, end: 12, track: "over" },
    { value: "title", label: "By the sea", kind: "words", words: "By the sea", x: 620, y: 300, width: 860, height: 190, rotation: 0, corners: "ratio", sides: "none", start: 1, end: 9, track: "words" },
  ];
  let chosen = "title", open: string | undefined = "media", last = "media";
  const sections = [["media", "photo-library", "My media"], ["text", "format-text", "Text"], ["sound", "graphic-eq", "Sound"], ["format", "ratio-16-9", "Format"]] as const;
  const split = () => host.querySelector<BkSplit>("#editor-panes")!, pane = () => host.querySelector<HTMLElement>("#editor-library")!;
  const choose = (id: string) => { open = open === id ? undefined : id; last = open ?? last; split().toggle(pane(), !!open); draw(); };
  const synced = () => { const closed = pane().hasAttribute("data-collapsed"); if (closed === !!open) { open = closed ? undefined : last; draw(); } };
  const change = (value: string, more: Partial<Part>) => { parts = parts.map((p) => (p.value === value ? { ...p, ...more } : p)); draw(); };
  const transformed = ({ detail: { value, x, y, width, height, rotation } }: CustomEvent<TransformChange>) => change(value, { x, y, width, height, rotation });
  const times = (e: CustomEvent<Pick<SequenceMoveDetail, "clips">>) => { for (const c of e.detail.clips) change(c.clip.value, { start: c.start, end: c.end }); };
  const selected = ({ detail }: CustomEvent<SequenceSelectDetail>) => { chosen = parts.find((p) => p.value === detail.clip?.value)?.value ?? ""; draw(); };
  const picture = (p: Part) => svg`<g transform=${`translate(${p.x} ${p.y}) rotate(${p.rotation}) translate(${-p.width / 2} ${-p.height / 2})`}>${p.src
    ? svg`<image href=${p.src} width=${p.width} height=${p.height} preserveAspectRatio="xMidYMid slice"></image>`
    : svg`<text class="demo-picture-text" font-size=${p.height * 0.8} x=${p.width / 2} y=${p.height * 0.78}>${p.words}</text>`}</g>`;
  const number = (label: string, key: "x" | "y" | "width" | "rotation") => {
    const part = parts.find((p) => p.value === chosen)!;
    return html`<bk-input-number label=${label} .value=${String(Math.round(part[key]))} @change=${(e: Event) => {
      const n = Number((e.target as HTMLInputElement).value);
      change(chosen, key === "width" ? { width: n, height: (n * part.height) / part.width } : { [key]: n });
    }}></bk-input-number>`;
  };
  const clips = (track: string) => parts.filter((p) => p.track === track).map((p) => html`<bk-sequence-clip value=${p.value} label=${p.label} start=${p.start} end=${p.end} .pictures=${p.src ? [p.src] : []}></bk-sequence-clip>`);
  const draw = () => render(html`<bk-shell-app>
    <bk-brand slot="header">Reelwick</bk-brand>
    <bk-button slot="header-end" variant="solid" tone="accent">Export</bk-button>
    <bk-pane class="demo-editor-page">
      <div class="demo-editor">
        <bk-nav stacked label="Sections">${sections.map(([id, icon, label]) => html`<bk-nav-item icon=${icon} panel="editor-library" ?expanded=${open === id} @click=${() => choose(id)}>${label}</bk-nav-item>`)}</bk-nav>
        <bk-split orientation="vertical" sizes="70 30">
          <bk-split id="editor-panes" sizes="24 54 22" float-below="md" data-min="sm" @change=${synced} @resize=${synced}>
            <bk-panel id="editor-library" heading=${sections.find(([id]) => id === last)![2]} data-min="sm" data-max="lg" data-keep-size data-collapsible="toggle">
              ${last === "media" ? html`<bk-grid min="2xs">${[photos.boats, photos.pool, photos.walk, photos.coast].map((p) => html`<bk-image-tile src=${p.src} alt=${p.alt} label=${p.alt} ratio="16/9"></bk-image-tile>`)}</bk-grid>`
                : html`<bk-text muted>The content of the section.</bk-text>`}
            </bk-panel>
            <bk-pane class="demo-editor-picture" data-min="sm"><bk-stage label="Picture">
              <svg class="demo-picture" viewBox="0 0 1920 1080" aria-hidden="true"><image href=${photos.coast.src} width="1920" height="1080" preserveAspectRatio="xMidYMid slice"></image>${parts.map(picture)}</svg>
              <bk-transform slot="overlay" label="Picture" .items=${parts} .value=${chosen} @select=${(e: CustomEvent<TransformSelectDetail>) => { chosen = e.detail.value; draw(); }} @input=${transformed}></bk-transform>
            </bk-stage></bk-pane>
            <bk-panel heading=${parts.find((p) => p.value === chosen)?.label ?? "Nothing chosen"} data-min="sm" data-max="lg" data-keep-size data-collapsible>
              ${chosen ? html`<bk-stack><bk-form-row>${number("X", "x")}${number("Y", "y")}</bk-form-row>${number("Width", "width")}${number("Rotation", "rotation")}</bk-stack>` : html`<bk-text muted>Choose a thing in the picture.</bk-text>`}
            </bk-panel>
          </bk-split>
          <bk-pane data-min="2xs" data-keep-size>
            <bk-sequence label="Film" duration="20" .selection=${chosen ? [chosen] : []} @select=${selected} @move=${times} @trim=${times}>
              <bk-sequence-track value="words" label="Words">${clips("words")}</bk-sequence-track>
              <bk-sequence-track value="over" label="Pictures">${clips("over")}</bk-sequence-track>
              <bk-sequence-track value="base" label="Film"><bk-sequence-clip value="coast" label="Coast" start="0" end="20" .pictures=${[photos.coast.src]}></bk-sequence-clip></bk-sequence-track>
            </bk-sequence>
          </bk-pane>
        </bk-split>
      </div>
    </bk-pane>
  </bk-shell-app>`, host);
  draw();
  return host;
}

/** The whole window. Choose a thing in the picture or its clip, and drag the lines between the panes. */
export const Editor: StoryObj = { parameters: { stage: "full" }, render: editor };

/**
 * An app with a picture and a panel of its own: a bar, the picture with a row under it, the controls, and the strip. The same elements
 * work from a phone to a wide window. `orientation="auto"` puts the controls beside the picture or under it, whichever
 * leaves more room. Use `bk-image-editor` when its tools are enough.
 */
export const PictureTool: StoryObj = {
  name: "Picture tool",
  parameters: { stage: "full", layout: "fullscreen" },
  render: () => {
    const strip = [photos.coast, photos.pool, photos.walk, photos.boats, photos.ceramics, photos.dining, photos.sauna, photos.texture].map((p, i) => ({ value: String(i + 1), src: p.src, alt: p.alt }));
    const slider = (label: string, value: number, min = -100) => html`<bk-input-slider size="sm" label=${label} label-position="start" min=${min} max="100" origin="0" reference="0" value=${value} show-value></bk-input-slider>`;
    return html`<bk-shell-app class="demo-tool-app" data-theme="dark" data-bk-scope><bk-pane class="demo-tool">
      <bk-bar slot="header">
        <bk-button slot="start" variant="ghost" icon="arrow-back" label="Back to the pictures"></bk-button>
        <bk-input-inline value="Coast at dusk" label="Name"></bk-input-inline>
        <bk-button slot="end" variant="ghost" icon="undo" label="Undo"></bk-button>
        <bk-button slot="end" variant="solid" tone="accent">Export</bk-button>
      </bk-bar>
      <bk-split orientation="auto" sizes="60 40">
        <bk-pane class="demo-tool-picture" data-min="xs">
          <bk-stage ratio="3/2" label="Picture"><img src=${photos.coast.src} alt=${photos.coast.alt}></bk-stage>
          <bk-bar slot="footer">
            <bk-text variant="small" muted>1 of 8</bk-text>
            <bk-button slot="end" size="sm" variant="ghost" icon="compare">Compare</bk-button>
          </bk-bar>
        </bk-pane>
        <bk-panel heading="Light" data-min-inline="md" data-min-block="2xs" data-max="lg" data-keep-size>
          <bk-stack>${slider("Brightness", 20)}${slider("Contrast", 0)}${slider("Highlights", -35)}${slider("Shadows", 0)}${slider("Saturation", 10)}${slider("Sharpness", 0, 0)}</bk-stack>
        </bk-panel>
      </bk-split>
      <div slot="footer"><bk-image-strip label="Pictures" .items=${strip} value="1"></bk-image-strip></div>
    </bk-pane></bk-shell-app>`;
  },
};
