import { html, nothing } from "lit";
import { logo } from "./stage.js";

/*
 * The page of a device: processor, graphics, memory, power, drives, Wi-Fi and what uses them. The values are invented
 * and fixed, so each run of the visual check shows the same page. An app loads them again every few seconds
 * (BUILDING.md, "Live data").
 */

const GB = { style: "unit", unit: "gigabyte", maximumFractionDigits: 1 } as const;
const number = (value: number, options: Intl.NumberFormatOptions) => new Intl.NumberFormat("en", options).format(value);
const gb = (value: number) => (value >= 1000 ? number(value / 1000, { ...GB, unit: "terabyte" }) : number(value, GB));

/** A part of a limit. From 75 % the bar warns, from 90 % it is critical. */
const usage = (label: string, used: number, total: number, text: string, note: unknown = nothing) => html`<bk-meter label=${label} min="0" max=${total}
  value=${used} low=${total * 0.75} high=${total * 0.9} optimum="0" show-value value-text=${text}>${note}</bk-meter>`;
const share = (label: string, percent: number, note?: unknown) => usage(label, percent, 100, `${percent} %`, note);
const room = (label: string, used: number, total: number) => usage(label, used, total, `${gb(used)} of ${gb(total)}`);
const fact = (label: string, value: unknown) => html`<bk-facts-item label=${label}>${value}</bk-facts-item>`;

const CPU = [22, 24, 31, 28, 26, 35, 48, 62, 58, 44, 39, 36, 33, 41, 52, 47, 38, 34, 31, 34];
const GPU = [8, 9, 12, 40, 66, 71, 74, 72, 70, 68, 73, 75, 70, 52, 31, 28, 44, 58, 63, 61];
const MEMORY = [49, 49, 50, 52, 55, 56, 56, 57, 58, 58, 58, 57, 57, 56, 56, 55, 56, 57, 57, 57];
const DISK = [84.1, 84.1, 84.2, 84.4, 84.4, 84.6, 84.7, 84.7, 84.9, 85, 85, 85.1, 85.2, 85.2, 85.3, 85.4, 85.4, 85.5, 85.5, 85.6];
const RECEIVED = [12, 14, 11, 38, 64, 72, 70, 58, 49, 44, 61, 75, 68, 41, 22, 18, 35, 52, 50, 48];
const SENT = [3, 3, 4, 5, 9, 12, 11, 8, 6, 6, 7, 10, 9, 6, 4, 4, 5, 7, 6, 6];
const POWER = [96, 98, 108, 168, 214, 226, 238, 241, 232, 221, 228, 231, 218, 190, 158, 149, 176, 205, 214, 212];
const clock = (i: number) => `11:${30 + Math.floor((i * 6) / 60)}:${String((i * 6) % 60).padStart(2, "0")}`;
const LOAD = CPU.map((cpu, i) => ({ at: clock(i), cpu, gpu: GPU[i] }));
const TRAFFIC = RECEIVED.map((received, i) => ({ at: clock(i), received, sent: SENT[i] }));
const CORES = [71, 48, 39, 31, 28, 22, 19, 14].map((load, i) => ({ label: `Core ${i + 1}`, load }));

const FIGURES = [
  { label: "Processor", icon: "memory", value: 34, unit: "%", note: "58 °C, 4.2 GHz", trend: CPU },
  { label: "Graphics", icon: "monitoring", value: 61, unit: "%", note: "67 °C, 9.3 GB in use", trend: GPU },
  { label: "Memory", icon: "dns", value: 57, unit: "%", note: "18.2 GB of 32 GB", trend: MEMORY },
  { label: "Drives", icon: "hard-drive", value: 86, unit: "%", note: "1.6 TB of 11 TB free", trend: DISK },
  { label: "Network", icon: "wifi", value: 48, unit: "Mbit/s", note: "6 Mbit/s sent", trend: RECEIVED },
  { label: "Power", icon: "bolt", value: 212, unit: "W", note: "3.1 kWh today", trend: POWER },
] as const;

const DRIVES = [
  { name: "System", kind: "NVMe SSD, /", icon: "memory", used: 412, total: 1000, read: "180 MB/s", write: "42 MB/s", temperature: 46, hours: 9120, state: ["success", "Healthy"] },
  { name: "Projects", kind: "NVMe SSD, /projects", icon: "folder", used: 1480, total: 2000, read: "12 MB/s", write: "3 MB/s", temperature: 44, hours: 6480, state: ["success", "Healthy"] },
  { name: "Archive", kind: "Hard disk, /archive", icon: "archive", used: 7520, total: 8000, read: "0 MB/s", write: "0 MB/s", temperature: 38, hours: 21350, state: ["danger", "Almost full"] },
] as const;

const NETWORKS = [
  { name: "Harbour Guest", icon: "wifi-3-bar", note: "Good signal, open" },
  { name: "Pier Meeting Room", icon: "wifi-3-bar", note: "Good signal, WPA3" },
  { name: "Courtyard 12", icon: "wifi-2-bar", note: "Fair signal, WPA3" },
  { name: "Sailmaker", icon: "wifi-2-bar", note: "Fair signal, WPA2" },
  { name: "Boathouse", icon: "wifi-1-bar", note: "Weak signal, WPA2" },
] as const;

const USERS = [
  { id: "noonpetal", name: "Noonpetal", cpu: 14.2, gpu: 48, memory: 6.4 },
  { id: "tallyway", name: "Tallyway", cpu: 8.1, gpu: 0, memory: 3.1 },
  { id: "paylark", name: "Paylark", cpu: 4.6, gpu: 13, memory: 2.2 },
  { id: "inkwhistle", name: "Inkwhistle", cpu: 1.3, gpu: 0, memory: 0.9 },
  { id: "bramblecart", name: "Bramblecart", cpu: 0.4, gpu: 0, memory: 0.5 },
] as const;

const figures = () => html`<bk-grid cols="3" min="xs">${FIGURES.map((f) => html`<bk-card>
  <bk-stat label=${f.label} value=${f.value} unit=${f.unit} note=${f.note}>
    <bk-icon-tile slot="start" icon=${f.icon}></bk-icon-tile>
    <bk-chart-sparkline slot="chart" label=${`${f.label} in the last two minutes`} .values=${[...f.trend]}></bk-chart-sparkline>
  </bk-stat>
</bk-card>`)}</bk-grid>`;

const load = () => html`<bk-grid ratio="2:1">
  <bk-card heading="Load" description="The last two minutes, in percent" level="2">
    <bk-chart-line bare variant="area" x="at" x-type="category" min="0" .data=${LOAD}
      .series=${[{ key: "cpu", label: "Processor" }, { key: "gpu", label: "Graphics" }]}></bk-chart-line>
  </bk-card>
  <bk-card heading="Temperatures" description="Both fans run at 1,100 rpm" level="2">
    <bk-stack>
      ${([["Graphics", 67, 90], ["Processor", 58, 95], ["System drive", 46, 70], ["Projects drive", 44, 70], ["Archive drive", 38, 60], ["Case", 31, 50]] as const)
        .map(([label, value, limit]) => usage(label, value, limit, `${value} °C`))}
    </bk-stack>
  </bk-card>
</bk-grid>`;

const parts = () => html`<bk-grid cols="2">
  <bk-card heading="Processor" description="8 cores, 16 threads" level="2">
    <bk-icon-tile slot="start" icon="memory"></bk-icon-tile>
    <bk-stack>
      <bk-chart-bar bare variant="minimal" labels .data=${CORES} .series=${[{ key: "load", label: "Load in %" }]}></bk-chart-bar>
      <bk-facts min="2xs">${fact("Load", "34 %")}${fact("Clock", "4.2 of 5.1 GHz")}${fact("Temperature", "58 °C")}${fact("Processes", "312")}${fact("Power", "52 W")}${fact("Cache", "32 MB")}</bk-facts>
    </bk-stack>
  </bk-card>
  <bk-card heading="Graphics" description="2 apps use it" level="2">
    <bk-icon-tile slot="start" icon="monitoring"></bk-icon-tile>
    <bk-stack>
      ${share("Load", 61)}${room("Graphics memory", 9.3, 12)}${share("Video encoder", 22)}${share("Video decoder", 9)}${share("Fan", 48)}
      <bk-facts min="2xs">${fact("Clock", "2.1 of 2.6 GHz")}${fact("Temperature", "67 °C")}${fact("Power", "128 W")}${fact("Driver", "8.4")}${fact("Screens", "1")}${fact("Connection", "PCIe 4.0 × 16")}</bk-facts>
    </bk-stack>
  </bk-card>
  <bk-card heading="Memory" description="18.2 GB of 32 GB in use" level="2">
    <bk-icon-tile slot="start" icon="dns"></bk-icon-tile>
    <bk-stack>
      <bk-chart-stacked-bar show="amount" max="32" rest-label="Free" .valueFormat=${GB}
        .data=${[{ label: "Apps", value: 13.1 }, { label: "Cache", value: 7.6 }, { label: "System", value: 5.1 }]}></bk-chart-stacked-bar>
      <bk-facts min="2xs">${fact("Modules", "2 × 16 GB")}${fact("Speed", "5600 MT/s")}${fact("Swap", "0.4 of 8 GB")}${fact("Slots", "2 of 4 used")}${fact("Type", "DDR5")}${fact("Errors", "None")}</bk-facts>
    </bk-stack>
  </bk-card>
  <bk-card heading="Power" description="212 of 650 watts, by part" level="2">
    <bk-icon-tile slot="start" icon="bolt"></bk-icon-tile>
    <bk-stack>
      <bk-chart-stacked-bar show="amount"
        .data=${[{ label: "Graphics", value: 128 }, { label: "Processor", value: 52 }, { label: "Drives", value: 14 }, { label: "Other", value: 18 }]}></bk-chart-stacked-bar>
      <bk-facts min="2xs">${fact("Today", "3.1 kWh")}${fact("This month", "41 kWh")}${fact("Highest today", "241 W")}${fact("Profile", "Balanced")}${fact("Average today", "148 W")}${fact("Supply", "650 W, 90 %")}</bk-facts>
    </bk-stack>
  </bk-card>
</bk-grid>`;

const drives = () => html`<bk-grid ratio="1:1:1">${DRIVES.map((d) => html`<bk-card heading=${d.name} description=${d.kind} level="2">
  <bk-icon-tile slot="start" icon=${d.icon}></bk-icon-tile>
  <bk-chip slot="actions" size="sm" dot tone=${d.state[0]}>${d.state[1]}</bk-chip>
  <bk-stack>
    ${usage(`${gb(d.total - d.used)} free`, d.used, d.total, `${Math.round((d.used / d.total) * 100)} %`, `${gb(d.used)} of ${gb(d.total)} in use`)}
    <bk-facts min="2xs">${fact("Read", d.read)}${fact("Write", d.write)}${fact("Temperature", `${d.temperature} °C`)}${fact("Hours on", number(d.hours, {}))}</bk-facts>
  </bk-stack>
</bk-card>`)}</bk-grid>`;

const network = () => html`<bk-grid cols="2">
  <bk-card heading="Wi-Fi" description="Connected to Harbour Office" level="2">
    <bk-icon-tile slot="start" icon="wifi"></bk-icon-tile>
    <bk-button slot="actions" variant="ghost" icon="refresh" label="Search for networks"></bk-button>
    <bk-stack>
      <bk-meter label="Signal" min="0" max="100" value="82" low="35" high="60" optimum="100" show-value value-text="Strong, −52 dBm"></bk-meter>
      ${share("Use of the channel", 23)}
      <bk-facts min="2xs">${fact("Band", "5 GHz, channel 44")}${fact("Link speed", "866 Mbit/s")}${fact("Security", "WPA3")}${fact("Connected for", "3 days")}${fact("Standard", "Wi-Fi 6")}${fact("Lost packets", "0.1 %")}</bk-facts>
      <bk-item-group heading="Other networks" level="3" divided>${NETWORKS.map((n) => html`<bk-item icon=${n.icon} description=${n.note}>${n.name}
        <bk-button slot="end" size="sm" aria-label=${`Connect to ${n.name}`}>Connect</bk-button></bk-item>`)}</bk-item-group>
    </bk-stack>
  </bk-card>
  <bk-card heading="Network" description="The last two minutes, in Mbit/s" level="2">
    <bk-icon-tile slot="start" icon="language"></bk-icon-tile>
    <bk-stack>
      <bk-chart-line bare variant="area" x="at" x-type="category" min="0" .data=${TRAFFIC}
        .series=${[{ key: "received", label: "Received" }, { key: "sent", label: "Sent" }]}></bk-chart-line>
      <bk-facts min="2xs">${fact("Address", "192.0.2.40")}${fact("Router", "192.0.2.1")}${fact("Name server", "192.0.2.1")}${fact("Delay", "14 ms")}${fact("Received today", "18.4 GB")}${fact("Sent today", "2.1 GB")}</bk-facts>
      <bk-item-group label="Other connections" divided>
        <bk-item icon="link" description="No cable in the port">Cable<bk-chip slot="end" size="sm">Not connected</bk-chip></bk-item>
        <bk-item icon="devices" description="Keyboard and headphones">Bluetooth<bk-chip slot="end" size="sm" dot tone="success">2 devices</bk-chip></bk-item>
      </bk-item-group>
    </bk-stack>
  </bk-card>
</bk-grid>`;

const users = () => html`<bk-grid ratio="2:1">
  <bk-card heading="Use by app" description="The app that uses the most is first" level="2"><bk-table flush responsive="cards" label="Use by app">
    <table>
      <thead><tr>
        <th scope="col" data-card="title">App</th><th scope="col" data-card="block">Processor</th>
        <th scope="col" data-card="block">Graphics</th><th scope="col" data-type="number">Memory</th>
      </tr></thead>
      <tbody>${USERS.map((u) => html`<tr>
        <td><bk-cluster nowrap>${logo(u.id, "sm", undefined)}<bk-link href=${`#/apps/${u.id}`}>${u.name}</bk-link></bk-cluster></td>
        <td><bk-meter tone="accent" aria-label=${`Processor, ${u.name}`} max="100" value=${u.cpu} show-value value-text=${`${u.cpu} %`}></bk-meter></td>
        <td><bk-meter tone="accent" aria-label=${`Graphics, ${u.name}`} max="100" value=${u.gpu} show-value value-text=${`${u.gpu} %`}></bk-meter></td>
        <td data-type="number">${gb(u.memory)}</td>
      </tr>`)}</tbody>
    </table>
  </bk-table></bk-card>
  <bk-card heading="System" description="tilewick-01" level="2">
    <bk-facts layout="rows">
      ${fact("Version", "Tilewick 4.2")}${fact("Last update", "3 May 2026")}${fact("Last backup", "Today, 02:00")}${fact("Screen", "2560 × 1440, 60 Hz")}
    </bk-facts>
  </bk-card>
</bk-grid>`;

export const devicePage = () => html`<bk-stack>
  <bk-page-header heading="Device" description="tilewick-01, on for 12 days and 4 hours">
    <bk-icon-tile slot="start" size="lg" icon="desktop-windows"></bk-icon-tile>
    <bk-chip slot="badges" dot tone="danger">1 problem</bk-chip>
    <bk-menu slot="actions" placement="bottom-end">
      <bk-button slot="trigger" icon="power-settings-new" label="Restart or switch off"></bk-button>
      <bk-menu-item value="restart" icon="restart-alt">Restart</bk-menu-item>
      <bk-menu-item value="off" icon="power-settings-new" tone="danger">Switch off</bk-menu-item>
    </bk-menu>
  </bk-page-header>
  <bk-alert tone="danger" heading="The drive Archive is almost full">480 GB are free. Delete files or move them to another drive.</bk-alert>
  ${figures()}${load()}${parts()}${network()}${drives()}${users()}
</bk-stack>`;
