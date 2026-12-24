import { html, nothing } from "lit";
import { fact, openDialog, settingsPage, toggle, type SettingsOptions, type Values } from "./form.js";
import { APPS } from "./data.js";
import "../../../components/bk-alert.js";
import "../../../components/bk-button.js";
import "../../../components/bk-button-copy.js";
import "../../../components/bk-card.js";
import "../../../components/bk-chip.js";
import "../../../components/bk-code.js";
import "../../../components/bk-dialog.js";
import "../../../components/bk-facts.js";
import "../../../components/bk-fieldset.js";
import "../../../components/bk-grid.js";
import "../../../components/bk-input-number.js";
import "../../../components/bk-input-slider.js";
import "../../../components/bk-input-text.js";
import "../../../components/bk-input-time.js";
import "../../../components/bk-input-time-zone.js";
import "../../../components/bk-item.js";
import "../../../components/bk-item-group.js";
import "../../../components/bk-meter.js";
import "../../../components/bk-radio.js";
import "../../../components/bk-radio-group.js";
import "../../../components/bk-segmented.js";
import "../../../components/bk-segmented-item.js";
import "../../../components/bk-select.js";
import "../../../components/bk-stack.js";
import "../../../components/bk-surface.js";
import "../../../components/bk-switch.js";
import "../../../components/bk-table.js";
import "../../../components/bk-text.js";
// icons: the core icons that this module draws (scripts/icon-imports.mjs, `make icons`)
import "../../../icons/set/dns.js";
import "../../../icons/set/refresh.js";
import "../../../icons/set/webhook.js";
import "../../../icons/set/wifi-1-bar.js";
import "../../../icons/set/wifi-2-bar.js";
import "../../../icons/set/wifi-3-bar.js";
// end of icons

/*
 * The settings of the screen: the display, the controls, the network, the connections and the general ones. Each page is
 * one form. The addresses are from the ranges for documentation.
 */

export const DEFAULTS: Values = {
  // Screen
  auto: true, brightness: "80", lowest: "10", warmth: "20", theme: "dark", rotation: "0", size: "md",
  rotate: true, seconds: "15", transition: "slide", hold: true,
  night: true, "night-from": "22:00", "night-to": "06:30", "night-mode": "dim", "night-brightness": "5", sleep: "never", "wake-touch": true, "wake-motion": true,
  // Controls
  "left-press": "previous", "left-hold": "brightness", "middle-press": "open", "middle-hold": "off", "right-press": "next", "right-hold": "none",
  swipe: true, "tap-open": true, sound: true, volume: "40", beep: false, quiet: true, light: "messages", "light-level": "30", "offset-temperature": "-1.5", "offset-humidity": "3",
  // Network
  hostname: "tilewick-01", "ip-mode": "automatic", address: "192.0.2.40", mask: "255.255.255.0", router: "192.0.2.1", dns: "192.0.2.1",
  hotspot: true, "hotspot-name": "Tilewick-01 setup", "hotspot-password": "example-password", "wifi-sleep": false, bluetooth: true,
  // Connections
  broker: true, "broker-host": "broker.example.com", "broker-port": "8883", "broker-user": "tilewick", "broker-password": "example-password", prefix: "tilewick/01", tls: true, discovery: true,
  api: true, webhook: "", calls: false,
  // General
  name: "Desk", place: "Office, first floor", language: "en", units: "metric", zone: "Europe/Berlin", "time-server": "time.example.com", clock: "24", date: "day", week: "monday",
  "sign-in": true, password: "example-password", timeout: "30", https: true,
};

const card = (heading: string, description: string, content: unknown, actions: unknown = nothing) => html`<bk-card heading=${heading} description=${description} level="2">
  ${actions}<bk-stack>${content}</bk-stack>
</bk-card>`;
const options = (list: readonly (readonly [string, string])[]) => list.map(([value, label]) => html`<option value=${value}>${label}</option>`);
const select = (v: Values, name: string, label: string, list: readonly (readonly [string, string])[], hint = "") =>
  html`<bk-select name=${name} label=${label} hint=${hint} value=${v[name]}>${options(list)}</bk-select>`;
const PERCENT = { style: "unit", unit: "percent" } as const;
const slider = (v: Values, name: string, label: string, hint = "", min = 0, max = 100) =>
  html`<bk-input-slider name=${name} label=${label} hint=${hint} min=${min} max=${max} value=${v[name]} show-value .formatOptions=${PERCENT}></bk-input-slider>`;

/* ---- Screen ---- */

/** The screen as the changes make it: its theme, its brightness and the app that it shows. */
const preview = (v: Values) => {
  const app = APPS[0];
  return html`<bk-card heading="Preview" description="The screen with your changes" level="2"><bk-stack>
    <bk-surface class="tile-stage" tone="accent" padding="lg" radius="lg" inert>
      <bk-surface class="screen" data-theme=${v.theme === "light" ? "light" : "dark"} radius="md">${app.tile()}</bk-surface>
    </bk-surface>
    <bk-facts min="2xs">
      ${fact("Brightness", v.auto ? `Automatic, up to ${v.brightness} %` : `${v.brightness} %`)}${fact("Next app", v.rotate ? `After ${v.seconds} s` : "With a button")}
      ${fact("Night", v.night ? `${v["night-from"]} to ${v["night-to"]}` : "Off")}${fact("Resolution", "480 × 480")}
      ${fact("Size", "4 inch")}${fact("Hours on", "1,284")}
    </bk-facts>
  </bk-stack></bk-card>`;
};

export const screenPage = (o: SettingsOptions) => {
  const { saved: v, live } = o;
  return settingsPage("Screen", "Brightness, look, the change of the apps and the night.", o, html`<bk-grid ratio="1:1" min="lg">
    <bk-stack>
      ${card("Brightness", "", html`
        ${toggle(v, "auto", "Follow the light in the room", "The sensor sets the brightness between the two limits.")}
        ${slider(v, "brightness", live.auto ? "Highest brightness" : "Brightness", "", 5)}
        ${live.auto ? slider(v, "lowest", "Lowest brightness", "", 1) : nothing}
        ${slider(v, "warmth", "Warmth", "A warm screen has less blue light.")}`)}
      ${card("Change of the apps", "The order is the order in Apps", html`
        ${toggle(v, "rotate", "Show the apps in turn", "Off: the screen stays on one app until you press a button.")}
        ${live.rotate ? html`<bk-input-number name="seconds" label="Time for each app" hint="An app can have a time of its own." suffix="s" min="5" max="600" step="5" value=${v.seconds}></bk-input-number>` : nothing}
        ${select(v, "transition", "Transition", [["slide", "Slide"], ["fade", "Fade"], ["none", "None"]])}
        ${toggle(v, "hold", "Wait after a touch", "The screen stays on the app for one minute.")}`)}
      ${card("Look", "", html`
        <bk-segmented name="theme" label="Theme of the screen" value=${v.theme} block>
          <bk-segmented-item value="dark">Dark</bk-segmented-item><bk-segmented-item value="light">Light</bk-segmented-item>
        </bk-segmented>
        <bk-segmented name="size" label="Text size" value=${v.size} block>
          <bk-segmented-item value="sm">Small</bk-segmented-item><bk-segmented-item value="md">Medium</bk-segmented-item><bk-segmented-item value="lg">Large</bk-segmented-item>
        </bk-segmented>
        ${select(v, "rotation", "Orientation", [["0", "Cable at the bottom"], ["90", "Cable at the left"], ["180", "Cable at the top"], ["270", "Cable at the right"]])}`)}
    </bk-stack>
    <bk-stack>
      ${preview(live)}
      ${card("Night", "", html`
        ${toggle(v, "night", "Change the screen at night")}
        ${live.night ? html`<bk-grid cols="2" min="2xs">
            <bk-input-time name="night-from" label="From" hour-cycle="h23" value=${v["night-from"]}></bk-input-time><bk-input-time name="night-to" label="To" hour-cycle="h23" value=${v["night-to"]}></bk-input-time>
          </bk-grid>
          ${select(v, "night-mode", "At night, the screen", [["dim", "Is dim"], ["clock", "Shows only the clock"], ["off", "Is off"]])}
          ${live["night-mode"] === "off" ? nothing : slider(v, "night-brightness", "Brightness at night", "", 1, 30)}` : nothing}`)}
      ${card("Sleep", "", html`
        ${select(v, "sleep", "Switch the screen off", [["never", "Never"], ["5", "After 5 minutes"], ["15", "After 15 minutes"], ["60", "After 1 hour"]], "The time starts after the last touch or movement.")}
        ${toggle(v, "wake-touch", "Wake with a touch")}
        ${toggle(v, "wake-motion", "Wake when someone is near", "The motion sensor sees up to 3 metres.")}`)}
    </bk-stack>
  </bk-grid>`);
};

/* ---- Controls ---- */

const ACTIONS = [["none", "Do nothing"], ["previous", "Previous app"], ["next", "Next app"], ["open", "Open the app"], ["brightness", "Change the brightness"], ["mute", "Mute the sound"], ["off", "Switch the screen off"], ["message", "Send a message"]] as const;
const button = (v: Values, id: string, name: string) => html`<bk-fieldset legend=${name}><bk-grid cols="2" min="xs">
  ${select(v, `${id}-press`, "Press", ACTIONS)}${select(v, `${id}-hold`, "Hold for 1 second", ACTIONS)}
</bk-grid></bk-fieldset>`;

export const controlsPage = (o: SettingsOptions) => {
  const { saved: v, live } = o;
  return settingsPage("Controls", "Buttons, touch, sound, the light and the sensors.", o, html`<bk-grid ratio="1:1" min="lg">
    <bk-stack>
      ${card("Buttons", "The three buttons on the top edge", html`${button(v, "left", "Left button")}${button(v, "middle", "Middle button")}${button(v, "right", "Right button")}`)}
      ${card("Touch", "", html`
        ${toggle(v, "swipe", "Swipe to change the app")}
        ${toggle(v, "tap-open", "Tap to open the app", "An open app stays until you swipe down.")}`)}
    </bk-stack>
    <bk-stack>
      ${card("Sensors", "The values now", html`
        <bk-facts min="2xs">${fact("Temperature", "22.4 °C")}${fact("Humidity", "46 %")}${fact("Light", "310 lx")}${fact("Movement", "2 minutes ago")}</bk-facts>
        <bk-grid cols="2" min="2xs">
          <bk-input-number name="offset-temperature" label="Correct the temperature" suffix="°C" min="-10" max="10" step="0.5" value=${v["offset-temperature"]}></bk-input-number>
          <bk-input-number name="offset-humidity" label="Correct the humidity" suffix="%" min="-20" max="20" value=${v["offset-humidity"]}></bk-input-number>
        </bk-grid>
        <bk-text variant="small" muted>The screen warms the sensor. Compare the values with a thermometer after one hour.</bk-text>`)}
      ${card("Sound", "", html`
        ${toggle(v, "sound", "Sound")}
        ${live.sound ? html`${slider(v, "volume", "Volume")}
          ${toggle(v, "beep", "Beep when you press a button")}
          ${toggle(v, "quiet", "Silent at night", "The times are in Screen, Night.")}` : nothing}`)}
      ${card("Light on the back", "", html`
        ${select(v, "light", "The light shows", [["off", "Nothing"], ["messages", "New messages"], ["state", "The state of the apps"], ["room", "A soft light for the room"]])}
        ${live.light === "off" ? nothing : slider(v, "light-level", "Brightness of the light", "", 1)}`)}
    </bk-stack>
  </bk-grid>`);
};

/* ---- Network ---- */

const NETWORKS = [
  { name: "Harbour Guest", icon: "wifi-3-bar", note: "Good signal, open", open: true },
  { name: "Pier Meeting Room", icon: "wifi-3-bar", note: "Good signal, WPA3", open: false },
  { name: "Courtyard 12", icon: "wifi-2-bar", note: "Fair signal, WPA3", open: false },
  { name: "Boathouse", icon: "wifi-1-bar", note: "Weak signal, WPA2", open: false },
] as const;

export const networkPage = (o: SettingsOptions) => {
  const { saved: v, live } = o;
  return html`${settingsPage("Network", "Connected to Harbour Office.", o, html`<bk-grid ratio="1:1" min="lg">
    <bk-stack>
      ${card("Wi-Fi", "Harbour Office", html`
        <bk-meter label="Signal" min="0" max="100" value="82" low="35" high="60" optimum="100" show-value value-text="Strong, −52 dBm"></bk-meter>
        <bk-facts min="2xs">${fact("Band", "2.4 GHz, channel 6")}${fact("Link speed", "72 Mbit/s")}${fact("Security", "WPA3")}${fact("Connected for", "3 days")}${fact("Hardware address", "00:00:5E:00:53:2A")}${fact("Connection lost", "2 times this week")}</bk-facts>`,
        html`<bk-chip slot="actions" size="sm" dot tone="success">Connected</bk-chip>`)}
      ${card("Other networks", "The screen uses networks with 2.4 GHz", html`
        <bk-item-group label="Other networks" divided>${NETWORKS.map((n) => html`<bk-item icon=${n.icon} description=${n.note}>${n.name}
          <bk-button slot="end" type="button" size="sm" aria-label=${`Connect to ${n.name}`} @click=${(e: Event) => openDialog(e, n.name)}>Connect</bk-button></bk-item>`)}
        </bk-item-group>`, html`<bk-button slot="actions" type="button" variant="ghost" icon="refresh" label="Search for networks"></bk-button>`)}
    </bk-stack>
    <bk-stack>
      ${card("Address", "", html`
        <bk-input-text name="hostname" label="Name in the network" hint="You open this page at http://tilewick-01.local" suffix=".local" value=${v.hostname} required></bk-input-text>
        <bk-radio-group name="ip-mode" label="Address of the screen" value=${v["ip-mode"]}>
          <bk-radio value="automatic" description="The router gives the address. Now it is 192.0.2.40.">Automatic</bk-radio>
          <bk-radio value="fixed" description="The address never changes.">Fixed</bk-radio>
        </bk-radio-group>
        ${live["ip-mode"] === "fixed" ? html`<bk-grid cols="2" min="2xs">
          <bk-input-text name="address" label="Address" mono value=${v.address} required></bk-input-text><bk-input-text name="mask" label="Network mask" mono value=${v.mask} required></bk-input-text>
          <bk-input-text name="router" label="Router" mono value=${v.router} required></bk-input-text><bk-input-text name="dns" label="Name server" mono value=${v.dns} required></bk-input-text>
        </bk-grid>` : nothing}`)}
      ${card("Network of the screen", "For the setup, and when no network is there", html`
        ${toggle(v, "hotspot", "Start when the Wi-Fi is lost", "After 5 minutes you can connect to the screen directly.")}
        ${live.hotspot ? html`<bk-input-text name="hotspot-name" label="Name" value=${v["hotspot-name"]} required></bk-input-text>
          <bk-input-text name="hotspot-password" type="password" label="Password" minlength="8" value=${v["hotspot-password"]} required></bk-input-text>` : nothing}`)}
      ${card("More", "", html`
        ${toggle(v, "bluetooth", "Bluetooth", "Apps can read sensors that are near.")}
        ${toggle(v, "wifi-sleep", "Save power", "The Wi-Fi sleeps between two requests. The screen answers later.")}`)}
    </bk-stack>
  </bk-grid>`, html`<bk-chip slot="badges" dot tone="success">Online</bk-chip>`)}
  ${NETWORKS.map((n) => html`<bk-dialog data-dialog=${n.name} size="sm" heading=${`Connect to ${n.name}`} description="The screen restarts its Wi-Fi. This page is away for some seconds.">
    <bk-stack>
      ${n.open ? html`<bk-alert tone="warning">This network is open. Others can read what the screen sends.</bk-alert>`
        : html`<bk-input-text type="password" label="Password" minlength="8"></bk-input-text>`}
      <bk-switch label="Keep the old network" description="The screen goes back to it when the new one fails." label-position="start" checked></bk-switch>
    </bk-stack>
    <bk-button slot="footer" data-close value="cancel">Cancel</bk-button>
    <bk-button slot="footer" data-close value="connect" variant="solid" tone="accent">Connect</bk-button>
  </bk-dialog>`)}`;
};

/* ---- Connections ---- */

const TOPICS = [["state", "Sends", "online"], ["app", "Sends and receives", "paylark"], ["brightness", "Sends and receives", "62"], ["button/left", "Sends", "press"], ["temperature", "Sends", "22.4"], ["message", "Receives", "—"]] as const;

export const connectionsPage = (o: SettingsOptions) => {
  const { saved: v, live } = o;
  return settingsPage("Connections", "How other systems read and control the screen.", o, html`<bk-grid ratio="1:1" min="lg">
    <bk-stack>
      ${card("Message broker", "MQTT", html`
        ${toggle(v, "broker", "Use a broker")}
        ${live.broker ? html`
          <bk-grid ratio="2:1" min="2xs">
            <bk-input-text name="broker-host" label="Server" value=${v["broker-host"]} required></bk-input-text>
            <bk-input-number name="broker-port" label="Port" steppers="none" min="1" max="65535" value=${v["broker-port"]} required></bk-input-number>
          </bk-grid>
          <bk-grid cols="2" min="2xs">
            <bk-input-text name="broker-user" label="User" autocomplete="off" value=${v["broker-user"]}></bk-input-text>
            <bk-input-text name="broker-password" type="password" label="Password" autocomplete="off" value=${v["broker-password"]}></bk-input-text>
          </bk-grid>
          <bk-input-text name="prefix" label="Start of each topic" mono value=${v.prefix} required></bk-input-text>
          ${toggle(v, "tls", "Encrypt the connection", "The broker needs a certificate.")}
          ${toggle(v, "discovery", "Announce the screen", "Systems for home control find its sensors and buttons by themselves.")}` : nothing}`,
        live.broker ? html`<bk-chip slot="actions" size="sm" dot tone="success">Connected, 12 ms</bk-chip>` : nothing)}
    </bk-stack>
    <bk-stack>
      ${card("Web interface for programs", "HTTP, at http://tilewick-01.local/api", html`
        ${toggle(v, "api", "Allow requests", "A program needs the key below.")}
        ${live.api ? html`<bk-input-text label="Key" type="password" readonly mono value="tilewick-example-key">
            <bk-button-copy slot="end" size="sm" value="tilewick-example-key" label="Copy key"></bk-button-copy>
          </bk-input-text>
          <bk-code language="sh" copyable wrap heading="Show a message">curl http://tilewick-01.local/api/message -H "Authorization: Bearer $KEY" -d "text=Lunch is ready"</bk-code>` : nothing}`)}
      ${card("Calls to other systems", "", html`
        ${toggle(v, "calls", "Call an address", "The screen calls it when someone presses a button or an app has a problem.")}
        ${live.calls ? html`<bk-input-text name="webhook" type="url" label="Address" placeholder="https://example.com/hook" value=${v.webhook} required></bk-input-text>` : nothing}`)}
    </bk-stack>
  </bk-grid>
  ${live.broker ? html`<bk-card heading="Topics" description="What the screen sends and receives, with the last value" level="2"><bk-table flush responsive="cards" label="Topics"><table>
    <thead><tr><th scope="col" data-card="title">Topic</th><th scope="col">Direction</th><th scope="col">Last value</th></tr></thead>
    <tbody>${TOPICS.map(([topic, way, value]) => html`<tr><td><code>${live.prefix}/${topic}</code></td><td>${way}</td><td><code>${value}</code></td></tr>`)}</tbody>
  </table></bk-table></bk-card>` : nothing}`);
};

/* ---- General ---- */

export const generalPage = (o: SettingsOptions) => {
  const { saved: v, live } = o;
  return settingsPage("General", "Name, language, time and who can open this page.", o, html`<bk-grid ratio="1:1" min="lg">
    <bk-stack>
      ${card("The screen", "", html`
        <bk-input-text name="name" label="Name" value=${v.name} required></bk-input-text>
        <bk-input-text name="place" label="Place" hint="Apps for the weather and the light use it." value=${v.place}></bk-input-text>`)}
      ${card("Language and units", "", html`
        ${select(v, "language", "Language", [["en", "English"], ["de", "Deutsch"], ["fr", "Français"], ["es", "Español"]])}
        ${select(v, "units", "Units", [["metric", "°C, km, kg"], ["imperial", "°F, miles, pounds"]])}`)}
      ${card("Access", "", html`
        ${toggle(v, "sign-in", "Ask for a password", "Without it, everyone in the network can change the screen.")}
        ${live["sign-in"] ? html`<bk-input-text name="password" type="password" label="Password" minlength="8" autocomplete="new-password" value=${v.password} required></bk-input-text>
          ${select(v, "timeout", "Sign out", [["10", "After 10 minutes"], ["30", "After 30 minutes"], ["0", "Never"]])}`
          : html`<bk-alert tone="warning">Everyone in the network can open this page and read the keys of the apps.</bk-alert>`}
        ${toggle(v, "https", "Encrypt this page", "The browser shows a warning, because the screen made the certificate.")}`)}
    </bk-stack>
    <bk-stack>
      ${card("Date and time", "", html`
        <bk-facts min="2xs">${fact("Time on the screen", live.clock === "24" ? "14:32" : "2:32 PM")}${fact("Last sync", "4 minutes ago")}</bk-facts>
        <bk-input-time-zone name="zone" label="Time zone" locale="en" value=${v.zone}></bk-input-time-zone>
        <bk-input-text name="time-server" label="Time server" hint="The screen asks it every hour." value=${v["time-server"]} required></bk-input-text>
        <bk-segmented name="clock" label="Clock" value=${v.clock} block><bk-segmented-item value="24">24 hours</bk-segmented-item><bk-segmented-item value="12">12 hours</bk-segmented-item></bk-segmented>
        ${select(v, "date", "Date", [["day", "14 May 2026"], ["month", "May 14, 2026"], ["iso", "2026-05-14"]])}
        ${select(v, "week", "The week starts on", [["monday", "Monday"], ["sunday", "Sunday"]])}`)}
    </bk-stack>
  </bk-grid>`);
};
