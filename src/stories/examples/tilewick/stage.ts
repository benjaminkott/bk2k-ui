import { html, nothing } from "lit";
import { demoLogo } from "../../demo-logos/mark.js";
import "../../../components/bk-logo.js";
import "../../../components/bk-surface.js";

/** The tile of an app on a tinted ground, as the screen shows it. The user looks at it, so nothing in it takes the focus. */
export const stage = (tile: unknown, slot?: "media") => html`<bk-surface class="tile-stage" slot=${slot ?? nothing} tone="accent" padding="lg" radius=${slot ? "none" : "lg"} inert>
  <bk-surface radius="md">${tile}</bk-surface>
</bk-surface>`;

/** The logo of an app in its own colours, at the size of an icon tile. The navigation shows the form in one colour. */
export const logo = (id: string, size: "sm" | "md" | "lg" = "md", slot: "start" | null = "start") =>
  html`<bk-logo slot=${slot ?? nothing} variant="tile" size=${size} name=${id} src=${demoLogo(id)} decorative></bk-logo>`;
