// Generates src/icons/core.ts from Material Symbols (Rounded, weight 400, Apache-2.0).
// The core set covers what the components use internally plus the icons apps use; it is always registered.
// Apps register more icons with registerIcons(); see src/icons/registry.ts.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const dir = require.resolve("@material-symbols/svg-400/package.json").replace(/package\.json$/, "rounded/");

// bk name -> Material Symbols file name
const ICONS = {
  "add": "add", "arrow-back": "arrow_back", "arrow-forward": "arrow_forward", "calendar": "calendar_today",
  "check": "check", "check-circle": "check_circle", "chevron-down": "keyboard_arrow_down",
  "chevron-left": "chevron_left", "chevron-right": "chevron_right", "chevron-up": "keyboard_arrow_up",
  "close": "close", "copy": "content_copy", "dark-mode": "dark_mode", "delete": "delete",
  "description": "description", "download": "download", "edit": "edit", "error": "error",
  "external": "open_in_new", "favorite": "favorite", "filter": "filter_list", "folder": "folder",
  "home": "home", "image": "image", "inbox": "inbox", "info": "info", "light-mode": "light_mode",
  "link": "link", "logout": "logout", "menu": "menu", "more-horiz": "more_horiz", "more-vert": "more_vert",
  "notifications": "notifications", "person": "person", "refresh": "refresh", "remove": "remove",
  "schedule": "schedule", "search": "search", "settings": "settings", "sort": "sort", "star": "star",
  "upload": "upload", "visibility": "visibility", "visibility-off": "visibility_off", "warning": "warning",
  "zoom-in": "zoom_in", "zoom-out": "zoom_out", "contrast": "contrast", "dashboard": "dashboard", "language": "language",
  "help": "help", "bar-chart": "bar_chart", "group": "group", "label": "label", "archive": "archive", "lock": "lock", "mail": "mail",
  "check-small": "check_small", "sidebar-collapse": "left_panel_close", "sidebar-expand": "left_panel_open", "trending-up": "trending_up", "trending-down": "trending_down", "photo-library": "photo_library",
  "arrow-up": "arrow_upward", "arrow-down": "arrow_downward", "unfold-more": "unfold_more", "unfold-less": "unfold_less", "eyedropper": "colorize",
  "send": "send", "stop": "stop", "drag-indicator": "drag_indicator", "fit-screen": "fit_screen", "actual-size": "crop_free",
  // More Material Symbols that apps use (an app dashboard, an agent UI); names in kebab-case.
  "ac-unit": "ac_unit", "account-tree": "account_tree", "add-circle": "add_circle", "alt-route": "alt_route",
  "apps": "apps", "arrow-drop-down": "arrow_drop_down", "arrow-right": "arrow_right",
  "assignment-turned-in": "assignment_turned_in", "attach-file": "attach_file", "block": "block",
  "bolt": "bolt", "book-2": "book_2", "build": "build", "chat": "chat", "chat-bubble": "chat_bubble",
  "close-fullscreen": "close_fullscreen", "close-small": "close_small", "cloud": "cloud",
  "cloud-done": "cloud_done", "cloud-off": "cloud_off", "code": "code", "coffee": "coffee", "compress": "compress",
  "desktop-windows": "desktop_windows", "devices": "devices", "dns": "dns",
  "do-not-disturb-on": "do_not_disturb_on", "done-all": "done_all", "edit-note": "edit_note",
  "extension": "extension", "folder-open": "folder_open", "create-new-folder": "create_new_folder", "format-color-fill": "format_color_fill",
  "forum": "forum", "front-hand": "front_hand", "hard-drive": "hard_drive", "history": "history",
  "pause-circle": "pause_circle", "sync": "sync", "hourglass-empty": "hourglass_empty", "hourglass-top": "hourglass_top", "key": "key", "keyboard": "keyboard",
  "keyboard-double-arrow-left": "keyboard_double_arrow_left",
  "keyboard-double-arrow-right": "keyboard_double_arrow_right",
  "local-fire-department": "local_fire_department", "lock-open": "lock_open", "login": "login",
  "memory": "memory", "monitor-heart": "monitor_heart", "monitoring": "monitoring", "neurology": "neurology",
  "notifications-active": "notifications_active", "open-in-full": "open_in_full", "palette": "palette",
  "payments": "payments", "play-arrow": "play_arrow", "play-circle": "play_circle",
  "power-settings-new": "power_settings_new", "progress-activity": "progress_activity",
  "radio-button-checked": "radio_button_checked", "radio-button-unchecked": "radio_button_unchecked",
  "replay": "replay", "restart-alt": "restart_alt", "savings": "savings", "schedule-send": "schedule_send",
  "search-off": "search_off", "shield": "shield", "smart-toy": "smart_toy",
  "space-dashboard": "space_dashboard", "star-shine": "star_shine", "stop-circle": "stop_circle",
  "subject": "subject", "swap-horiz": "swap_horiz", "sync-problem": "sync_problem", "task-alt": "task_alt",
  "terminal": "terminal", "timeline": "timeline", "tune": "tune", "update": "update",
  "view-agenda": "view_agenda", "view-column": "view_column", "view-sidebar": "view_sidebar",
  "webhook": "webhook",
  "layers": "layers", "orbit": "orbit", "printer": "print", "save": "save", "save-as": "save_as", "sparkle": "wand_stars", "grid": "grid_view",
  "thumb-up": "thumb_up", "thumb-up-fill": "thumb_up-fill", "thumb-down": "thumb_down", "thumb-down-fill": "thumb_down-fill", "call-split": "call_split", "play-arrow-fill": "play_arrow-fill",
  // Steps of a menu that does what a drag does (internal/handle-menu.ts): to the first and the last place, wider, narrower, the share of a pane.
  "vertical-align-top": "vertical_align_top", "vertical-align-bottom": "vertical_align_bottom", "arrows-outward": "arrows_outward", "horizontal-align-center": "horizontal_align_center",
  "dock-to-left": "dock_to_left", "dock-to-right": "dock_to_right", "dock-to-bottom": "dock_to_bottom", "dock-to-top": "toolbar",
  "splitscreen-landscape": "splitscreen_landscape", "splitscreen-portrait": "splitscreen_portrait",
  // Commerce: a shop header, a product page, a store locator.
  "shopping-bag": "shopping_bag", "shopping-cart": "shopping_cart", "local-shipping": "local_shipping", "location-on": "location_on",
  "storefront": "storefront", "credit-card": "credit_card", "sell": "sell", "receipt": "receipt_long", "redeem": "redeem",
  "inventory": "inventory_2", "verified": "verified", "call": "call", "chair": "chair", "eco": "eco",
  // Media: the controls of bk-video. Quotes: bk-testimonial. Announcements: bk-banner.
  "pause": "pause", "pause-fill": "pause-fill", "skip-previous": "skip_previous", "skip-next": "skip_next", "volume-up": "volume_up", "volume-off": "volume_off",
  "closed-caption": "closed_caption", "closed-caption-fill": "closed_caption-fill",
  "fullscreen": "fullscreen", "fullscreen-exit": "fullscreen_exit", "format-quote": "format_quote-fill", "campaign": "campaign",
  // Text formatting: the toolbar of bk-input-rich.
  "format-bold": "format_bold", "format-italic": "format_italic", "format-h2": "format_h2", "format-h3": "format_h3",
  "format-list-bulleted": "format_list_bulleted", "format-list-numbered": "format_list_numbered",
  "format-align-left": "format_align_left", "format-align-center": "format_align_center", "format-align-right": "format_align_right", "format-text": "title",
  // The formats of a picture, a film or a page: width to height.
  "ratio-16-9": "crop_16_9", "ratio-4-3": "crop_7_5", "ratio-1-1": "crop_square", "ratio-4-5": "crop_portrait", "ratio-9-16": "crop_9_16",
  // Image editing: the tools of bk-image-editor.
  "rotate-left": "rotate_left", "rotate-right": "rotate_right", "flip": "flip", "undo": "undo", "redo": "redo", "crop": "crop", "straighten": "straighten",
  "compare": "compare", "center-focus": "filter_center_focus", "crop-rotate": "crop_rotate",
  // Photography: the tools of a camera view and the directions of a tripod.
  "spirit-level": "tools_level", "line-curve": "line_curve", "polyline": "polyline", "tilt-up": "tilt_arrow_up", "tilt-down": "tilt_arrow_down", "arrows-inward": "arrows_input", "arrows-apart": "arrows_output",
  "grid-lines": "grid_on", "exposure": "exposure", "brightness-alert": "brightness_alert", "frame-inspect": "frame_inspect", "aim": "target",
  "flash-on": "flash_on", "flash-off": "flash_off",
  // Calls: the controls of a video call.
  "mic": "mic", "mic-off": "mic_off", "videocam": "videocam", "videocam-off": "videocam_off", "call-end": "call_end", "screen-share": "screen_share", "front-hand": "front_hand",
  // Devices and games: a companion device on a game table (signal, battery, dice, scores, players).
  "wifi": "wifi", "wifi-off": "wifi_off", "wifi-0-bar": "signal_wifi_0_bar", "wifi-1-bar": "network_wifi_1_bar",
  "wifi-2-bar": "network_wifi_2_bar", "wifi-3-bar": "network_wifi_3_bar", "wifi-4-bar": "signal_wifi_4_bar",
  "battery-full": "battery_full", "battery-0-bar": "battery_0_bar", "battery-1-bar": "battery_1_bar",
  "battery-2-bar": "battery_2_bar", "battery-3-bar": "battery_3_bar", "battery-4-bar": "battery_4_bar",
  "battery-5-bar": "battery_5_bar", "battery-6-bar": "battery_6_bar", "battery-charging": "battery_charging_full",
  "battery-alert": "battery_alert", "casino": "casino", "timer": "timer", "hourglass": "hourglass",
  "qr-code": "qr_code", "qr-code-scanner": "qr_code_scanner", "shuffle": "shuffle", "leaderboard": "leaderboard",
  "trophy": "trophy", "groups": "groups", "person-add": "person_add", "smartphone": "mobile", "sd-card": "sd_card",
  // The weather and the home: a small screen, a widget, a smart home.
  "partly-cloudy-day": "partly_cloudy_day", "rainy": "rainy", "thunderstorm": "thunderstorm", "weather-snowy": "weather_snowy", "foggy": "foggy",
  "air": "air", "water-drop": "water_drop", "thermostat": "thermostat", "lightbulb": "lightbulb", "power": "power",
  // Symbols that a user chooses for an entry of their own (a key, a shortcut, a module).
  "backspace": "backspace", "photo-camera": "photo_camera", "music-note": "music_note", "newspaper": "newspaper", "deployed-code": "deployed_code",
  // Voices and sound: a voice app. The filled star and the filled heart are the pressed state of a favourite toggle.
  "record-voice-over": "record_voice_over", "graphic-eq": "graphic_eq", "settings-backup-restore": "settings_backup_restore",
  "star-fill": "star-fill", "favorite-fill": "favorite-fill",
};

// One module per icon (src/icons/set/<name>.ts): a component imports the icons that it draws, an app the icons that
// its markup names, and nobody loads the rest. src/icons/core.ts imports them all: the whole set for an app that wants it.
const ident = (name) => `i_${name.replace(/-/g, "_")}`;
rmSync("src/icons/set", { recursive: true, force: true });
mkdirSync("src/icons/set", { recursive: true });
const svgs = {};
for (const [name, file] of Object.entries(ICONS)) {
  const svg = readFileSync(`${dir}${file}.svg`, "utf8").trim().replace(/ width="48" height="48"/, "");
  svgs[name] = svg;
  writeFileSync(`src/icons/set/${name}.ts`, `// Generated by scripts/icons.mjs from Material Symbols Rounded (Apache-2.0). Do not edit.
import { registerIcons } from "../registry.js";

/** The icon \`${name}\`. Importing this module registers it for \`<bk-icon name="${name}">\`. */
export const icon = ${JSON.stringify(svg)};
registerIcons({ "${name}": icon });
`);
}
const names = Object.keys(ICONS);
writeFileSync("src/icons/core.ts", `// Generated by scripts/icons.mjs from Material Symbols Rounded (Apache-2.0). Do not edit.
// The whole core set: importing this module registers every icon. A component imports only the icons that it draws
// (src/icons/set/<name>.ts); an app imports this module, or the icons that its markup names.
${names.map((n) => `import { icon as ${ident(n)} } from "./set/${n}.js";`).join("\n")}

export const coreIcons = {
${names.map((n) => `  "${n}": ${ident(n)},`).join("\n")}
} as const;

export type CoreIconName = keyof typeof coreIcons;
`);
// The flags (src/icons/flags/<code>.ts) from flag-icons (MIT): one module per flag, the icon `flag-<code>`. The code is
// that of ISO 3166-1 alpha-2 in lower case (`de`, `gb`), or a code of the set for a part or an organisation (`gb-sct`,
// `eu`, `un`). The flags are not in the core set: a page loads only the flags that it shows.
// The flag is 4:3 in the middle of the square of an icon, with round corners and a hairline in the colour of the text,
// so a white flag has an edge on a white surface. The flag keeps its own colours.
const flagDir = require.resolve("flag-icons/package.json").replace(/package\.json$/, "flags/4x3/");
rmSync("src/icons/flags", { recursive: true, force: true });
mkdirSync("src/icons/flags", { recursive: true });
const flags = readdirSync(flagDir).filter((f) => f.endsWith(".svg")).map((f) => f.replace(/\.svg$/, "")).sort();
for (const code of flags) {
  // A style attribute of the source only contains text properties of the editor, which draw nothing. A strict CSP
  // blocks a style attribute, so the flag has none.
  const source = readFileSync(`${flagDir}${code}.svg`, "utf8").trim().replace(/>\s+</g, "><").replace(/\s+/g, " ").replace(/ style="[^"]*"/g, "");
  // The flag itself is an inner <svg> with its own viewBox. It has a fill (its own, else black), so a shape without one
  // does not take the colour of the text.
  const inner = source.replace(/^<svg ([^>]*)>/, (_, attrs) => `<svg ${attrs.replace(/ ?id="[^"]*"/, "").trim()} y="3" width="24" height="18"${/(^| )fill="/.test(attrs) ? "" : ' fill="#000"'}>`);
  if (inner === source || /id="bk-flag"/.test(inner)) throw new Error(`flag ${code}: cannot read the SVG`);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"><clipPath id="bk-flag"><rect y="3" width="24" height="18" rx="2"/></clipPath><g clip-path="url(#bk-flag)">${inner}</g><rect x=".25" y="3.25" width="23.5" height="17.5" rx="1.75" stroke="currentColor" stroke-opacity=".25" stroke-width=".5"/></svg>`;
  writeFileSync(`src/icons/flags/${code}.ts`, `// Generated by scripts/icons.mjs from flag-icons (MIT). Do not edit.
import { registerIcons } from "../registry.js";

/** The flag \`${code}\`. Importing this module registers it for \`<bk-icon name="flag-${code}">\`. */
export const icon: string = ${JSON.stringify(svg)};
registerIcons({ "flag-${code}": icon });
`);
}
writeFileSync("src/icons/flag-codes.ts", `// Generated by scripts/icons.mjs from flag-icons (MIT). Do not edit.
/** The codes of the flags: \`<bk-icon name="flag-<code>">\` draws one, and \`@bk2k/ui/icons/flags/<code>.js\` registers it. */
export const flagCodes = ${JSON.stringify(flags)} as const;

/** The code of a flag: a country of ISO 3166-1 alpha-2 in lower case, a part of a country (\`gb-sct\`) or an organisation (\`eu\`). */
export type FlagCode = (typeof flagCodes)[number];
`);
// The loaders: <bk-icon> loads an icon or a flag that nobody imported when a page first names it. A bundler
// splits each one into a chunk of its own, so a page loads only the icons and the flags that it shows.
writeFileSync("src/icons/load.ts", `// Generated by scripts/icons.mjs. Do not edit.
// icon-imports: none
/** The loader of each icon of the core set and of each flag: <bk-icon> calls it for a name that no module registered yet. */
export const iconLoaders: Readonly<Record<string, () => Promise<unknown>>> = {
${names.map((n) => `  "${n}": () => import("./set/${n}.js"),`).join("\n")}
${flags.map((c) => `  "flag-${c}": () => import("./flags/${c}.js"),`).join("\n")}
};
`);
// The raw SVG of each icon as data, for a tool that draws the icons without the library (a native UI, a build step).
// package.json exports it as @bk2k/ui/icons.json; the build copies it to dist/icons/icons.json.
const pkg = JSON.parse(readFileSync(`${dir}../package.json`, "utf8"));
writeFileSync("src/icons/icons.json", `${JSON.stringify({
  source: "Material Symbols Rounded", package: "@material-symbols/svg-400", version: pkg.version,
  license: "Apache-2.0", weight: 400, viewBox: "0 -960 960 960", icons: svgs,
}, null, 2)}\n`);
console.log(`wrote ${names.length} icons and ${flags.length} flags`);
