import { html, nothing, type TemplateResult } from "lit";
import { FOUND, KEYS, MODEL, type Key } from "./data.js";
import type { App } from "./frame.js";
import { padPicture } from "./pad.js";
import "../../../components/bk-brand.js";
import "../../../components/bk-button.js";
import "../../../components/bk-cluster.js";
import "../../../components/bk-icon.js";
import "../../../components/bk-icon-tile.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-page-header.js";
import "../../../components/bk-progress.js";
import "../../../components/bk-shell-centered.js";
import "../../../components/bk-spinner.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/keyboard.js";
import "../../../icons/set/mic.js";
// end of icons

/** One step: one question, one thing to do, and a way past it. A wide window shows beside it what the step changes on the keypad. */
const step = (app: App, n: number, heading: string, description: string, picture: TemplateResult, content: TemplateResult) => html`<bk-shell-centered class="marblefinch" data-bk-scope>
  <bk-brand slot="header"><bk-icon slot="start" name="demo-marblefinch-accent"></bk-icon>Marblefinch</bk-brand>
  <bk-stack>
    <bk-page-header eyebrow=${`Step ${n} of 3`} heading=${heading} description=${description}></bk-page-header>
    ${content}
  </bk-stack>
  ${n < 3 ? html`<bk-button slot="footer" variant="ghost" size="sm" @click=${() => app.go("#/overview")}>Set up later</bk-button>` : nothing}
  <div slot="media">${picture}</div>
</bk-shell-centered>`;

const connect = (app: App) => step(app, 1, "Connect your keypad", "Plug it into this computer, and it connects by itself. Or choose one in your network.", padPicture(app, KEYS, "A keypad that is off", { off: true }), html`
  <bk-item-group label="Keypads" surface divided>
    ${FOUND.map((k) => html`<bk-item description=${k.address}>
      <bk-icon-tile slot="start" icon="keyboard"></bk-icon-tile>${k.name}
      <bk-button slot="end" size="sm" label=${`Connect ${k.name}`} @click=${() => { app.set({ keypads: [k] }); app.go("#/setup/voice"); }}>Connect</bk-button>
    </bk-item>`)}
  </bk-item-group>
  <bk-cluster><bk-spinner size="sm"></bk-spinner><bk-text variant="small" muted>Looking for more keypads…</bk-text></bk-cluster>`);

/** The keypad while the user talks: only the key for dictation has a light. */
const talking = KEYS.map((k) => (k.id === "mic" ? { ...k, looks: [k.looks[0], { icon: "mic", name: "Dictation", light: "3" }] as Key["looks"] } : { ...k, on: false, looks: [{ ...k.looks[0], light: "" }, k.looks[1]] as Key["looks"] }));

/** The choice starts the download and goes on at once: no step waits for it. */
const voice = (app: App) => step(app, 2, "Talk instead of typing?", "Hold a key, say the text, and the app writes it. Your voice stays on this computer.", padPicture(app, talking, "The keypad. The key for dictation shines."), html`
  <bk-button variant="solid" tone="accent" block @click=${() => { app.load(); app.go("#/setup/done"); }}>Load ${MODEL} MB and switch on</bk-button>
  <bk-button variant="ghost" block @click=${() => app.go("#/setup/done")}>Not now</bk-button>`);

const done = (app: App) => {
  const { voice, allowed, autostart } = app.state;
  return step(app, 3, "Your keypad is ready", "Two more questions. You can change the answers at any time.", padPicture(app, app.state.keys, "The keypad with its first keys"), html`
    ${voice.state === "loading" ? html`<bk-progress label="Dictation" value=${voice.loaded} max=${MODEL} unit="megabyte" show-value>You can close the window. The download goes on.</bk-progress>` : nothing}
    <bk-switch label="The keypad may press keys" description="Only the keys that you put on the list." .checked=${allowed}
      @change=${(e: Event) => app.set({ allowed: (e.target as HTMLInputElement).checked })}></bk-switch>
    <bk-switch label="Start with the computer" description="The keypad works only while Marblefinch runs." .checked=${autostart}
      @change=${(e: Event) => app.set({ autostart: (e.target as HTMLInputElement).checked })}></bk-switch>
    <bk-button variant="solid" tone="accent" block @click=${() => app.go("#/overview")}>Finish</bk-button>`);
};

/** The guided first setup. Its address has the step, so the window opens again where the user left. */
export const setupPage = (app: App, at: string | undefined) => (at === "voice" ? voice : at === "done" ? done : connect)(app);
