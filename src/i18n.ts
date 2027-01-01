import type { ReactiveController, ReactiveControllerHost } from "lit";
import { languageLoaders } from "#bk/i18n/load.js";
import { isServer } from "lit";

/**
 * Translations for every text the components render themselves (button names, announcements,
 * validation messages). Content the app passes in (labels, headings, slots) is the app's job.
 *
 * - The locale of a component is the `lang` of its closest ancestor (crossing shadow roots),
 *   else `<html lang>`, else "en". Lookup: exact tag ("de-AT"), then language ("de"), then English.
 * - Each element loads only the texts that it uses (src/i18n/parts/, `make texts`). It brings its English texts with
 *   its code: they are the fallback, the first paint and the server render. For each other language of the library,
 *   the element loads its part when the first text in that language renders. Then the element renders again.
 * - To show a language from the first paint, import its whole catalog, or bundle with the condition `bk-lang-<lang>`
 *   (each element then brings its texts in that language with its code):
 *
 *     import "@bk2k/ui/i18n/de.js";
 *
 * - In a bundle with the condition `bk-static` (USAGE.md), nothing loads late: English is a module of its own
 *   (`@bk2k/ui/i18n/en.js`), and the app imports the catalog of each language. A text that no loaded catalog
 *   contains shows its key.
 *
 * - Apps add languages or override single texts:
 *
 *     import { registerTranslations } from "@bk2k/ui/i18n.js";
 *     registerTranslations("fr", { close: "Fermer", dismiss: "Ignorer" });
 *     registerTranslations("de", { notifications: "Mitteilungen" }); // override one text
 *
 * - Changing `<html lang>` or registering translations re-renders every component.
 * - Per-instance attributes (`close-label`, `remove-label`, ...) still win over the catalog.
 *
 * Messages are strings with {placeholders}. A message that depends on a number is a plural message:
 * one text per `Intl.PluralRules` category of the language (`zero`, `one`, `two`, `few`, `many`,
 * `other`; `other` is required), and exact values (`"=0"`) before the categories. The number is the
 * parameter `count`, or the one that `by` names:
 *
 *     registerTranslations("pl", { comboboxResults: { one: "{count} wynik", few: "{count} wyniki", many: "{count} wyników", other: "{count} wyniku" } });
 *     registerTranslations("fr", { filesSelected: { "=0": "Aucun fichier", one: "{count} fichier", other: "{count} fichiers" } });
 *
 * The category comes from the language of the catalog that has the message (French: 0 and 1 are
 * `one`). A function message returns a string or a plural message (for texts that change otherwise).
 */
export type PluralMessage = { [K in Intl.LDMLPluralRule | `=${number}`]?: string } & {
  other: string;
  /** The parameter that holds the number (default `count`). */
  by?: string;
};
export type Params = Record<string, string | number>;
export type Message = string | PluralMessage | ((params: Params) => string | PluralMessage);

/** The English texts. They are built in, except in a bundle with the condition `bk-static` (USAGE.md). */
export const en = {
  // generic
  // text (expandable), countdown, offline, QR code, media facade, image crop
  showMore: "Show more",
  showLess: "Show less",
  timerLeft: "{time} left",
  timerEnded: "Time has ended",
  offline: "You are offline. The app saves your changes when the connection is back.",
  backOnline: "Back online",
  qrCode: "QR code",
  play: "Play",
  playMedia: "Play: {label}",
  cropFrame: "Crop area",
  cropHelp: "The arrow keys move the picture. Plus and minus zoom. Zero resets the crop. Shift makes the steps larger. A click in the picture moves the centre of the crop there.",
  cropHelpFree: "The arrow keys move the crop. Shift and the arrow keys change its width or height. Plus and minus zoom the picture behind the crop. Zero selects the whole picture.",
  cropStatusFree: "Crop of {width} by {height} pixels, {x} pixels from the left and {y} pixels from the top.",
  cropStatus: "Zoom {zoom} percent. The centre of the crop is {x} percent from the left and {y} percent from the top.",
  close: "Close",
  dismiss: "Dismiss",
  options: "Options",
  loading: "Loading…",
  more: "More",
  // option lists, trees, chip groups
  selectAll: "Select all",
  loadingMore: "Loading more…",
  // chip
  remove: "Remove",
  removeItem: "Remove {item}",
  removed: "Removed",
  restore: "Restore",
  restoreItem: "Restore {item}",
  viewItem: "View {item}",
  selectItem: "Select {item}",
  attachmentUploading: "Uploading…",
  attachmentFailed: "Cannot attach the file.",
  // toaster
  notifications: "Notifications",
  toastsMore: { one: "{count} more notification", other: "{count} more notifications" },
  // avatar
  avatar: "Avatar",
  logo: "Logo",
  moreCount: { one: "Show {count} more person", other: "Show {count} more people" },
  morePeople: "More people",
  presence_online: "online",
  presence_away: "away",
  presence_busy: "busy",
  presence_offline: "offline",
  avatarActive: "active",
  // progress
  progress: "Progress",
  progressAmount: "{value} of {max}",
  progressEta: "About {time} left",
  // page header
  breadcrumb: "Breadcrumb",
  sites: "Sites",
  footerLegal: "Legal",
  // select / validation
  required: "required",
  optional: "optional",
  selectRequired: "Select an item in the list.",
  selectOption: "Select one of these options.",
  invalidValue: "Enter a valid value.",
  checkRequired: "Select this option to continue.",
  emailInvalid: "Enter an email address, for example name@example.com.",
  urlInvalid: "Enter a web address, for example https://example.com.",
  patternInvalid: "Enter the value in the requested format.",
  textTooShort: { by: "min", one: "Enter at least {min} character.", other: "Enter at least {min} characters." },
  textTooLong: { by: "max", one: "Enter at most {max} character.", other: "Enter at most {max} characters." },
  valueUnderflow: "Enter {min} or more.",
  valueOverflow: "Enter {max} or less.",
  stepInvalid: "Enter a valid value, for example {low} or {high}.",
  // checkbox group / error summary
  checkAtLeastOne: "Check at least one option.",
  checkAtLeast: { by: "min", one: "Check at least {min} option.", other: "Check at least {min} options." },
  checkAtMost: { by: "max", one: "Check at most {max} option.", other: "Check at most {max} options." },
  errorSummaryHeading: "There is a problem",
  errorSummaryEntry: "{label}: {message}",
  // dialog
  dialog: "Dialog",
  confirm: "Confirm",
  cancel: "Cancel",
  // lightbox
  imageStrip: "Pictures",
  imageStripPinned: "Compared",
  imageViewer: "Image viewer",
  imageEditor: "Image editor",
  editorCrop: "Crop",
  editorAdjust: "Adjust",
  editorFilters: "Filters",
  editorZoomIn: "Zoom in",
  editorZoomOut: "Zoom out",
  editorSize: "{width} × {height}",
  editorLight: "Light",
  editorColour: "Colour",
  editorEffects: "Effects",
  editorHighlights: "Highlights",
  editorShadows: "Shadows",
  editorWarmth: "Warmth",
  editorVignette: "Vignette",
  editorBefore: "Before",
  editorAfter: "After",
  editorFilterOriginal: "Original",
  editorFilterVivid: "Vivid",
  editorFilterWarm: "Warm",
  editorFilterCool: "Cool",
  editorFilterFade: "Fade",
  editorFilterVintage: "Vintage",
  editorFilterMono: "Mono",
  editorFilterNoir: "Noir",
  editorTool: "Tool",
  editorCompare: "Compare",
  editorCompareEdited: "Edited",
  editorCompareSlider: "Divider",
  editorCompareSide: "Side by side",
  editorFormat: "Format",
  editorFormatFree: "Free",
  editorFormatSquare: "Square",
  editorRotateLeft: "Rotate left",
  editorRotateRight: "Rotate right",
  editorFlipX: "Flip horizontally",
  editorFlipY: "Flip vertically",
  editorStraighten: "Straighten",
  editorBrightness: "Brightness",
  editorContrast: "Contrast",
  editorSaturation: "Saturation",
  editorUndo: "Undo",
  editorRedo: "Redo",
  editorReset: "Reset",
  editorResetCrop: "Reset the crop",
  editorResetFilters: "Remove the filter",
  editorResetAdjust: "Reset the adjustments",
  editorResetFocus: "Reset the focus",
  editorFocus: "Focus",
  editorFocusX: "From the left",
  editorFocusY: "From the top",
  editorFocusHint: "Put the point on the part of the picture that every crop shows.",
  editorFocusHelp: "The arrow keys move the focus. Shift and the arrow keys move it further. A click in the picture sets the focus there.",
  editorFormatOriginal: "Original",
  editorSwapRatio: "Swap width and height",
  editorStrength: "Strength",
  editorTarget: "Crop for",
  editorTargetPicture: "Main",
  editorAuto: "Follows the focus",
  editorFollowFocus: "Follow the focus",
  editorTurn: "Rotate and flip",
  imageCompare: "Image comparison",
  compareBefore: "Before",
  compareAfter: "After",
  compareDivider: "Divider between {before} and {after}",
  compareShown: "{item}: {percent}",
  compareShow: "Picture to show",
  compareZoomHelp: "Plus and Minus zoom. The 0 key shows the whole picture. The arrow keys pan.",
  previousImage: "Previous image",
  nextImage: "Next image",
  zoomIn: "Zoom in",
  zoomOut: "Zoom out",
  zoomFit: "Fit to view",
  zoomActual: "Actual size",
  zoomLevel: "Zoom level",
  zoom: "Zoom",
  zoomAtMax: "The zoom is at its largest level.",
  zoomAtMin: "The zoom is at its smallest level.",
  zoomInvalid: "Enter a valid zoom level in percent.",
  imageError: "Cannot load the image.",
  pictureRetry: "Try again",
  openPicture: "Open picture",
  selectPicture: "Select picture",
  addPicture: "Add picture",
  imageCounter: "{index} of {total}",
  openImage: "Open image {index}",
  // video
  video: "Video",
  pause: "Pause",
  mute: "Mute",
  captions: "Captions",
  fullscreen: "Full screen",
  exitFullscreen: "Exit full screen",
  videoSeek: "Position",
  videoTime: "{current} of {duration}",
  videoError: "Cannot play the video.",
  // transport
  transport: "Playback",
  transportStart: "Go to the start",
  transportBack: "Go one step back",
  transportForward: "Go one step forward",
  transportEnd: "Go to the end",
  // audio
  audio: "Audio",
  audioWaveform: "Waveform",
  audioEmpty: "No sound",
  audioMark: "{label}: {from} to {to}",
  audioMarkAt: "{label}: at {from}",
  audioError: "Cannot play the sound.",
  audioLevel: "Level",
  audioQuiet: "Too quiet",
  audioGood: "Good",
  audioLoud: "Too loud",
  // sequence
  sequence: "Sequence",
  sequencePosition: "Position",
  sequenceFrames: { one: "{count} frame", other: "{count} frames" },
  sequenceTracks: "Tracks",
  sequenceClipTimes: "{from} to {to}, length {length}",
  sequenceLocked: "locked",
  sequenceMuted: "muted",
  sequenceHidden: "hidden",
  sequenceClip: "Clip",
  sequenceWithin: "in {item}",
  sequenceMoments: "Moments: {items}.",
  sequenceFadeIn: "Fade in",
  sequenceFadeOut: "Fade out",
  sequenceFadeDown: "Fade to silence",
  sequenceFadeUp: "Fade from silence",
  sequenceBend: "{fade}, curve",
  sequenceBendValue: "{percent} loud in the middle",
  sequenceClipHint: "Press Enter to move or trim.",
  sequenceClipHintEnd: "Press Enter to trim the end.",
  sequencePickedUpEnd: "{item} picked up. Trim the end with Shift and the arrow keys. The clips after it follow. Press Enter to finish.",
  sequenceOnlyEnd: "Only the end changes on this track. Use Shift and the arrow keys.",
  sequencePickedUp: { one: "{item} picked up. Move it with the arrow keys. Trim the end with Shift or the start with Alt and the arrow keys. Press Enter to finish.", other: "{count} clips picked up. Move them with the arrow keys. Trim the end with Shift or the start with Alt and the arrow keys. Press Enter to finish." },
  sequenceTarget: "{from} to {to}.",
  sequenceStopsAt: "Stops at {item}.",
  sequenceStopsStart: "Stops at the start.",
  sequenceStopsEnd: "Stops at the end.",
  sequenceStopsShortest: "Shortest length.",
  sequenceAt: "At {item}.",
  sequenceOnTrack: "Track {track}. {from} to {to}.",
  sequenceNoTrack: "No other track in this direction takes the clips.",
  sequenceMovedTrack: { one: "{item} moved to {from} on the track {track}.", other: "{count} clips moved. {item} starts at {from} on the track {track}." },
  sequenceStopsLimit: "Stops at the limit of the clip.",
  sequenceNoTarget: "No target in this direction.",
  sequenceStopsMaterial: "No more material.",
  sequenceEdgeStart: "Start of {item}",
  sequenceEdgeEnd: "End of {item}",
  sequenceStepEarlier: "One step earlier",
  sequenceStepLater: "One step later",
  sequenceSecondEarlier: "One second earlier",
  sequenceSecondLater: "One second later",
  sequenceToPosition: "To the position",
  sequenceFinishFirst: "Press Enter to finish this change first.",
  sequenceMoved: { one: "{item} moved to {from}.", other: "{count} clips moved. {item} starts at {from}." },
  sequenceTrimmed: { one: "{item} trimmed. It is from {from} to {to}.", other: "{count} clips trimmed. {item} is from {from} to {to}." },
  sequenceStays: { one: "{item} stays at {from} to {to}.", other: "{count} clips keep their times." },
  sequenceCancelled: { one: "Cancelled. {item} stays at {from} to {to}.", other: "Cancelled. {count} clips keep their times." },
  sequenceInterrupted: { one: "Cancelled. {item} has changed.", other: "Cancelled. The clips have changed." },
  sequenceInsertHere: "Add here",
  sequenceInsert: { one: "Place for {item}", other: "Place for {count} clips" },
  sequenceInsertPickedUp: { one: "{item} picked up. Choose the place with the arrow keys. Press Enter to insert.", other: "{count} clips picked up. Choose the place with the arrow keys. Press Enter to insert." },
  sequenceInserted: { one: "{item} inserted at {from} on the track {track}.", other: "{count} clips inserted. {item} starts at {from} on the track {track}." },
  sequenceInsertedNew: { one: "{item} inserted at {from} on a new track.", other: "{count} clips inserted. {item} starts at {from} on a new track." },
  sequenceInsertCancelled: { one: "Cancelled. {item} is not inserted.", other: "Cancelled. The {count} clips are not inserted." },
  sequenceMovedNew: { one: "{item} moved to {from} on a new track.", other: "{count} clips moved. {item} starts at {from} on a new track." },
  sequenceNewTrack: "New track.",
  sequenceNewTrackAbove: "New track above {track}.",
  sequenceNewTrackBelow: "New track below {track}.",
  sequenceNoPlace: "No place in this direction.",
  sequenceReplaceHint: "Choose a clip to replace with Shift and the arrow keys.",
  sequenceReplaceHere: "Press Enter to replace {item}, {from} to {to}.",
  sequenceReplaceNone: "No clip to replace in this direction.",
  sequenceReplaced: "{by} replaces {item}.",
  sequenceGroup: { one: "{count} clip", other: "{count} clips" },
  sequenceGroupHint: "Press Enter to zoom in.",
  // transform
  transform: "Picture",
  transformHint: "Move with the arrow keys. Change the size with Alt and the arrow keys. Turn with Page Up and Page Down.",
  transformHintLocked: "Locked.",
  transformInvalid: "{item} is not valid.",
  transformPlace: "{item}: centre at {x}, {y}, {width} by {height} pixels, {angle} degrees.",
  recorder: "Recorder",
  recordStart: "Record",
  recordAgain: "Record again",
  recordStop: "Stop",
  recordReady: "Ready",
  recordStarting: "Waiting for the microphone…",
  recordRefused: "No access to the microphone",
  recordRefusedHint: "Allow the microphone for this page in the settings of the browser. Then record again.",
  recordSoon: "Get ready",
  recordOn: "Recording",
  recordRecorded: "Recorded",
  recordChecking: "Checking…",
  recordAccepted: "Accepted",
  recordRejected: "Not accepted",
  recordTake: "Take {take}",
  recordTakeOf: "Take {take} of {takes}",
  // date picker
  chooseDate: "Select date",
  previousMonth: "Previous month",
  nextMonth: "Next month",
  previousYear: "Previous year",
  nextYear: "Next year",
  today: "Today",
  selectMonthYear: "Select month and year",
  dateUnderflow: "Select {date} or later.",
  dateOverflow: "Select {date} or earlier.",
  dateInvalid: "Enter a valid date.",
  previousYears: "Earlier years",
  nextYears: "Later years",
  /** Letters of the default date placeholder; order and separator come from the locale. */
  dateFormatDay: "dd",
  dateFormatMonth: "mm",
  dateFormatYear: "yyyy",
  // date range (calendar range mode, date range picker)
  rangeStartDate: "start date",
  rangeEndDate: "end date",
  rangeStartChosen: "Start date {date}. Now select the end date.",
  rangeChosen: "Selected: {range}",
  chooseDateRange: "Select date range",
  dateRangeInvalid: "Enter a start date and an end date.",
  // calendar legend, relative ranges, cascade, transfer list, week view
  calendarLegend: "Legend",
  // moving an event in the week and month calendars
  calendarMonthMoveInstructions: "To move the event, press {keys}. Choose the day with the arrow keys and press Enter.",
  calendarWeekMoveInstructions: "To move the event, press {keys}. Choose the time with the arrow keys and press Enter. To change the end, use Shift and the up or down arrow.",
  calendarMovePickedUp: "{item} picked up. Choose the new time with the arrow keys.",
  calendarMoveTarget: "{item}, {when}.",
  calendarMoved: "{item} moved to {when}.",
  calendarMoveCancelled: "Move cancelled. {item} stays at its time.",
  dateRangeRelativeInvalid: "Enter two dates or a relative range such as now-15m to now.",
  dateRangeOrder: "The start must be before the end.",
  recentRanges: "Recent",
  startTime: "Start time",
  endTime: "End time",
  cascadeColumn: "Level {n}",
  cascadeBack: "Back",
  transferAvailable: "Available",
  transferChosen: "Added",
  transferAdd: "Add selected",
  transferAddAll: "Add all",
  transferRemove: "Remove selected",
  transferRemoveAll: "Remove all",
  transferMoveUp: "Move up",
  transferMoveDown: "Move down",
  transferMoved: { one: "{label} moved to {list}", other: "{count} items moved to {list}" },
  transferReordered: "{label} moved to position {position} of {count}",
  weekView: "Week view",
  weekPrevious: "Previous week",
  weekNext: "Next week",
  // month view, month and week fields
  eventsMore: { one: "+{count} more", other: "+{count} more" },
  eventsMoreLabel: { one: "Show {count} more event, {date}", other: "Show {count} more events, {date}" },
  eventCount: { one: "{count} event", other: "{count} events" },
  allDay: "All day",
  noEvents: "No events",
  chooseMonth: "Select month",
  chooseWeek: "Select week",
  monthInvalid: "Enter a valid month.",
  weekInvalid: "Enter a valid week.",
  monthUnderflow: "Select {month} or later.",
  monthOverflow: "Select {month} or earlier.",
  weekUnderflow: "Select {week} or later.",
  weekOverflow: "Select {week} or earlier.",
  weekOfYear: "Week {week}, {year}",
  /** Letters of the week number in the placeholder of a week field. */
  dateFormatWeek: "ww",
  // time field
  timeHours: "Hours",
  timeMinutes: "Minutes",
  timeSeconds: "Seconds",
  timeDayPeriod: "AM/PM",
  timeEmpty: "empty",
  timeInvalid: "Enter a complete time.",
  timeUnderflow: "Select {time} or later.",
  timeOverflow: "Select {time} or earlier.",
  timeStep: "Select a valid time, for example {time}.",
  // duration field
  durationUnderflow: "Enter {duration} or more.",
  durationOverflow: "Enter {duration} or less.",
  durationStep: "Enter a valid duration, for example {duration}.",
  // colour picker
  chooseColor: "Select colour",
  colorPicker: "Colour picker",
  colorArea: "Saturation and brightness",
  colorArea2d: "2D slider",
  colorAreaValue: "saturation {saturation}, brightness {brightness}",
  hue: "Hue",
  alpha: "Opacity",
  colorValue: "Colour value",
  colorFormat: "Colour format",
  colorSwatches: "Swatches",
  colorSwatch: "Colour {value}",
  eyedropper: "Select a colour on the screen",
  noColor: "No colour",
  colorRequired: "Select a colour.",
  colorInvalid: "Enter a valid colour.",
  // popover help, carousel, rating, code input, sheet, switch, calendar
  moreInformation: "More information",
  carousel: "Carousel",
  slideOf: "Slide {n} of {m}",
  slidesOf: "Slides {from} to {to} of {m}",
  slides: "Slides",
  previousSlide: "Previous slide",
  nextSlide: "Next slide",
  goToSlide: "Go to slide {n}",
  pauseSlides: "Pause automatic slide show",
  playSlides: "Start automatic slide show",
  rating: "Rating",
  ratingOf: "{value} of {max}",
  takePicture: "Take a picture",
  recordVideo: "Record a video",
  stopRecording: "Stop the recording",
  cancelTimer: "Cancel the timer",
  timerStarted: { one: "The timer runs: {count} second", other: "The timer runs: {count} seconds" },
  timerCancelled: "Timer cancelled",
  scaleGoal: "{value}, goal {goal}",
  scaleEmpty: "No value",
  scaleStale: "{value}, out of date",
  cropsLabel: "Crops",
  cropsHelp: "The arrow keys move the crop. Shift and the arrow keys change its width or height. Zero selects the largest crop.",
  cropsStatus: "{name}: {width} wide and {height} high, {x} from the left, {y} from the top",
  areasLabel: "Areas",
  areasHelp: "The arrow keys move the point. Enter adds a point after it. Delete removes it.",
  areasHelpFixed: "The arrow keys move the point.",
  areaPoint: "Point {number} of {count}",
  areaPointAdded: "Point added. The area has {count} points.",
  areaPointCurve: "Make a curve",
  areaPointCorner: "Make a corner",
  areaCurves: "Make all points curves",
  areaCorners: "Make all points corners",
  areaHandleIn: "Curve before the point",
  areaHandleOut: "Curve after the point",
  areaDraw: "Draw an area",
  areaDrawHelp: "Each click sets a point. Press and drag for a curve. A click on the first point or Enter closes the area. Backspace takes the last point back. Escape stops.",
  areaPointAdd: "Add a point",
  areaPointRemove: "Remove the point",
  areaPointRemoved: "Point removed. The area has {count} points.",
  sliderReset: "Reset to {value}",
  valueRefused: "{value} refused",
  valueRefusedStays: "{label}: {refused} refused. The value is {value}.",
  focusArea: "Focus area",
  focusAreaValue: "{x} from the left, {y} from the top",
  focusSeeking: "Focusing…",
  focusLocked: "In focus",
  focusFailed: "Cannot focus",
  chartLevels: "Brightness of the picture, from dark to bright",
  chartShadows: "Shadows",
  chartHighlights: "Highlights",
  chartTooDark: "{share} too dark",
  chartTooBright: "{share} too bright",
  ratedOf: "Rated {value} out of {max}",
  codeCharacter: "Character {n} of {m}",
  resizeSheet: "Drag or tap to resize. Drag down to close.",
  moveWindow: "Move window",
  resizeWindow: "Resize window",
  share: "Share",
  copyLink: "Copy link",
  linkCopied: "Link copied",
  backToTop: "Back to top",
  switchOn: "On",
  switchOff: "Off",
  week: "Week",
  weekNumber: "Wk",
  weekNumberOf: "Week {n}",
  // tabs / menu / popover / tooltip
  tabs: "Tabs",
  menu: "Menu",
  tabClose: "Close {item}",
  tabCloseHint: "Press Delete to close",
  menuItemRemove: "Remove {item}",
  menuItemRemoveHint: "Press Delete to remove",
  tabDot: "New activity",
  chipGroupMore: { one: "+{count} more", other: "+{count} more" },
  chipGroupLess: "Show less",
  buttonCount: "{count} new",
  buttonDot: "New activity",
  contextMenu: "Context menu",
  // app shell / nav
  collapseSidebar: "Collapse sidebar",
  expandSidebar: "Expand sidebar",
  openNavigation: "Open navigation",
  closeNavigation: "Close navigation",
  skipToContent: "Skip to content",
  mainNavigation: "Main navigation",
  sidePanel: "Side panel",
  closePanel: "Close panel",
  resizePanel: "Resize side panel",
  navPanel: "Navigation panel",
  showNavPanel: "Show navigation panel",
  hideNavPanel: "Hide navigation panel",
  resizeNavPanel: "Resize navigation panel",
  navGroupToggle: "{label} items",
  menuFilter: "Filter",
  menuNoMatches: "No matches",
  menuBar: "Menu bar",
  tableOfContents: "On this page",
  tabAdd: "Add tab",
  splitBack: "Back",
  openSearch: "Search",
  searchShortcut: "Go to search",
  // alert
  alertInfo: "Information",
  alertSuccess: "Success",
  alertWarning: "Warning",
  alertAttention: "Needs your attention",
  alertDanger: "Error",
  // split
  resizePane: "Resize pane {index}",
  resizeColumn: "Resize column {index}",
  resizeRow: "Resize row {index}",
  // keypad
  keypadAdd: "New key on place {place}",
  keypadChange: "Change {key}",
  keypadDelete: "Delete {key}",
  // shortcuts / kbd
  keyboardShortcuts: "Keyboard shortcuts",
  keyCtrl: "Ctrl",
  keyAlt: "Alt",
  keyShift: "Shift",
  keyMeta: "Win",
  keyEnter: "Enter",
  keyEscape: "Esc",
  keySpace: "Space",
  keyTab: "Tab",
  keyBackspace: "Backspace",
  keyDelete: "Del",
  keyCommand: "Command",
  keyOption: "Option",
  keyControl: "Control",
  shortcutPlaceholder: "Press the keys",
  shortcutRequired: "Press the keys for the shortcut.",
  shortcutSet: "Shortcut: {keys}",
  shortcutRemoved: "Shortcut removed",
  shortcutNeedsModifier: "Hold {keys} while you press the key.",
  shortcutKeyUnusable: "A shortcut cannot contain this key. Press another key.",
  // meter
  meter: "Meter",
  // inline edit
  edit: "Edit",
  editItem: "Edit {item}",
  unsavedHeading: "Discard changes?",
  unsavedMessage: "You have unsaved changes.",
  discardChanges: "Discard",
  keepEditing: "Keep editing",
  maskIncomplete: "Enter the complete value.",
  stepProgress: "Step {current} of {total}",
  stepBack: "Back",
  stepNext: "Next",
  stepSubmit: "Submit",
  searchFilters: { one: "{count} filter", other: "{count} filters" },
  searchQualifiers: "Qualifiers",
  searchSuggestions: "Suggestions",
  save: "Save",
  valueRequired: "Enter a value.",
  actionFailed: "Cannot complete the action.",
  // number field
  decrease: "Decrease",
  increase: "Increase",
  // input
  clear: "Clear",
  showPassword: "Show password",
  characterCount: "{count} / {max}",
  characterCountLabel: ({ max }: Params): string | PluralMessage => (max === "" ? { one: "{count} character", other: "{count} characters" } : "{count} of {max} characters"),
  charactersLeft: { one: "{left} character left", other: "{left} characters left" },
  // input-tags
  valuesAtMost: { by: "max", one: "Enter at most {max} value.", other: "Enter at most {max} values." },
  valueCountLabel: ({ max }: Params): string | PluralMessage => (max === "" ? { one: "{count} value", other: "{count} values" } : "{count} of {max} values"),
  valuesLeft: { one: "{left} value left", other: "{left} values left" },
  // combobox
  comboboxLoading: "Loading…",
  comboboxNoResults: "No results",
  comboboxResults: { one: "{count} result", other: "{count} results" },
  comboboxSelected: "Selected: {items}",
  comboboxAdd: "Add “{query}”",
  // range slider: names of the two thumbs and fields
  rangeStart: "Minimum",
  rangeEnd: "Maximum",
  // charts
  chartShowTable: "Show as table",
  chartShowChart: "Show as chart",
  chartData: "Chart data",
  chartLegend: "Legend",
  chartLegendLast: "Show another series before you hide this one.",
  chartCategory: "Category",
  chartValue: "Value",
  chartTotal: "Total",
  chartShare: "Share",
  chartReference: "Reference",
  chartNoData: "No data",
  chartMark: "{category}, {series}: {value}",
  chartNoValue: "no value",
  chartCategoryDetail: "{category}, {detail}",
  chartTrend: "Trend",
  chartSummary: "{label}: minimum {min}, maximum {max}, last {last}",
  chartRange: "Range",
  chartCount: "Count",
  chartMarkAt: "{label} at {value}",
  chartMarkRange: "{label} from {from} to {to}",
  chartPrevious: "Previous period",
  chartChange: "Change",
  chartBetter: "{change} better",
  chartWorse: "{change} worse",
  chartSummaryBridge: { one: "{label}: from {first} to {last} in one step.", other: "{label}: from {first} to {last} in {count} steps. Largest step: {top} ({change}).", by: "count" },
  diagramError: "Cannot draw the diagram: {message}",
  diagramZoom: "Enlarge the diagram: {title}",
  diagramSignYes: "yes, available",
  diagramSignPartly: "in part",
  diagramSignNo: "no, missing",
  diagramSignUnknown: "not known",
  diagramSignDot: "present",
  diagramSignRing: "planned",
  diagramSignPage: "in the page",
  diagramSignPanel: "in a panel next to the page",
  diagramSignBoth: "both",
  diagramSignForm: "in a form or dialog",
  diagramSignBar: "in the bar over the page",
  diagramSignNav: "in the navigation beside the page",
  diagramSignDocheader: "in the head of a module",
  diagramSignAny: "in the editing interface, filled for each case",
  diagramNew: "NEW",
  diagramChanged: "CHANGED",
  chartResetZoom: "Reset zoom",
  chartSelectionStart: "Range starts at {from}. Move to the end, then press Enter.",
  chartSelectionRange: "Range {from} to {to}. Press Enter to apply or Escape to cancel.",
  chartZoomed: "Showing {from} to {to}",
  chartSize: "Size",
  chartGroup: "Group",
  chartPoint: "{group}{x}, {y}",
  chartLess: "Less",
  chartMore: "More",
  chartDay: "{date}: {value}",
  chartDate: "Date",
  chartStatus: "Status",
  chartDetail: "Detail",
  chartStatusSuccess: "Success",
  chartStatusWarning: "Warning",
  chartStatusDanger: "Failure",
  chartStatusNeutral: "No data",
  chartCell: "{label}, {status}",
  chartSummaryUp: "{label} rose from {first} to {last} between {from} and {to}. Highest: {max} ({maxAt}).",
  chartSummaryDown: "{label} fell from {first} to {last} between {from} and {to}. Highest: {max} ({maxAt}).",
  chartSummaryBetter: "{label} improved from {first} to {last} between {from} and {to}. Best: {best} ({bestAt}).",
  chartSummaryWorse: "{label} worsened from {first} to {last} between {from} and {to}. Best: {best} ({bestAt}).",
  chartSummaryFlat: "{label} did not change. It was {last} between {from} and {to}.",
  chartSummaryCategories: { one: "{label}: one category, {top} with {max}.", other: "{label}: {count} categories. Highest: {top} ({max}). Lowest: {bottom} ({min}).", by: "count" },
  chartSummaryLayers: { one: "{label}: one layer, {top}. Total {first} at the start, {last} at the end.", other: "{label}: {count} layers. Largest: {top} ({share}). Total {first} at the start, {last} at the end.", by: "count" },
  chartSummaryPoints: { one: "{label}: one point.", other: "{label}: {count} points. {xLabel} from {xMin} to {xMax}, {yLabel} from {yMin} to {yMax}.", by: "count" },
  chartSummaryCells: { one: "{label}: one cell.", other: "{label}: {count} cells. Highest: {max} ({maxAt}). Lowest: {min} ({minAt}).", by: "count" },
  chartSummaryDays: { one: "{label}: one day with data, {total} in total.", other: "{label}: {total} on {count} days between {from} and {to}. Busiest day: {maxAt} ({max}).", by: "count" },
  chartSummaryTracker: { one: "{label}: one entry, {status}.", other: "{label}: {share} {status} in {count} entries. Latest: {latest}.", by: "count" },
  chartSummaryCompare: "Compared with {previous}: {change}.",
  chartPart: "{label}: {value} ({share})",
  chartStage: "Stage",
  chartFunnelStep: "Conversion from the previous stage",
  chartFunnelOverall: "Conversion from the first stage",
  chartFunnelFirst: "{stage}: {value}",
  chartFunnelMark: "{stage}: {value}, {step} of the previous stage, {overall} of the first stage",
  chartSummaryFunnel: { one: "{label}: one stage with {first}.", other: "{label}: {count} stages from {first} ({from}) to {last} ({to}). Overall conversion: {overall}. Largest drop: {drop} at {dropAt}.", by: "count" },
  chartSummaryMarks: "Marked: {marks}.",
  chartValueUnit: "{value} {unit}",
  chartBulletAbove: "{deviation} above",
  chartBulletBelow: "{deviation} below",
  chartBulletEqual: "the same",
  chartBulletBand: "Typical range",
  chartBulletRange: "{from} to {to}",
  chartBulletDeviation: "Deviation",
  chartBulletSummaryValue: "{label} {value}",
  chartBulletSummary: "{label} {value}, {reference} {target}, {deviation}",
  chartBulletSummaryBand: "{label} {value}, {reference} {target}, {deviation}. {band}: {from} to {to}",
  statUp: "Up",
  statDown: "Down",
  statFlat: "No change",
  // delta
  deltaUp: "Up {value}",
  deltaDown: "Down {value}",
  deltaNew: "New",
  deltaRank: "#{rank}",
  deltaRankUp: { one: "Rank {to}, up one place from rank {from}", other: "Rank {to}, up {count} places from rank {from}", by: "count" },
  deltaRankDown: { one: "Rank {to}, down one place from rank {from}", other: "Rank {to}, down {count} places from rank {from}", by: "count" },
  deltaRankSame: "Rank {to}, no change",
  deltaRankNew: "Rank {to}, new",
  deltaRankTier: "{rank}, in the top {tier}",
  // panel / columns / command palette
  collapsePanel: "Collapse panel",
  expandPanel: "Expand panel",
  content: "Content",
  folderBrowserTrail: "Current folder",
  folderBrowserRoot: "Root folder",
  folderBrowserHidden: "Show the folders of the path",
  folderBrowserUp: "Up to “{folder}”",
  folderBrowserPlaces: "Go to",
  folderBrowserNoMatches: "No folder matches “{filter}”.",
  folderBrowserPickItem: "Use {name}",
  folderBrowserNew: "New folder",
  folderBrowserName: "Folder name",
  folderBrowserCreate: "Create folder “{name}”",
  folderBrowserCreating: "Creating folder…",
  folderBrowserNameEmpty: "Enter a name for the folder.",
  folderBrowserNameDots: "Enter a name other than “.” or “..”.",
  folderBrowserNameSlash: "Enter a name without “/” and “\\”.",
  folderBrowserList: "Folders in {folder}",
  folderBrowserEmpty: "This folder contains no folders.",
  details: "Details",
  table: "Table",
  tableSortedAscending: "Sorted by {column}, ascending",
  tableSortedDescending: "Sorted by {column}, descending",
  tableSelectRow: "Select {row}",
  tableSelectAll: "Select all rows",
  tableSelection: "Selection",
  tableExpandRow: "Expand {row}",
  tableCollapseRow: "Collapse {row}",
  tableExpandGroup: "Expand {group}",
  tableCollapseGroup: "Collapse {group}",
  tableResizeColumn: "Resize column {column}",
  tableColumnWidth: "{width} pixels",
  tableColumnWider: "Wider",
  tableColumnNarrower: "Narrower",
  tableColumnReset: "Reset width",
  tableFilterColumn: "Filter {column}",
  tableFilterColumnActive: "Filter {column} (active)",
  tableFilterApply: "Apply",
  tableFilterClear: "Clear filter",
  filtersActive: { "=0": "No filters active", one: "{count} filter active", other: "{count} filters active" },
  filterBarLabel: "Active filters",
  filterBarClear: "Clear all",
  tableColumnMenu: "Options for {column}",
  tableSortAscending: "Sort ascending",
  tableSortDescending: "Sort descending",
  tableSortBy: "Sort by",
  tablePinStart: "Pin to start",
  tablePinEnd: "Pin to end",
  tableUnpin: "Unpin",
  tableMoveLeft: "Move left",
  tableMoveRight: "Move right",
  tableHideColumn: "Hide column",
  tableColumns: "Columns",
  tableResetColumns: "Reset columns",
  tableColumnHidden: "{column} hidden",
  tableColumnShown: "{column} shown",
  tableColumnPinned: "{column} pinned",
  tableColumnUnpinned: "{column} unpinned",
  tableColumnsReset: "Columns reset",
  tableOrder: "Order",
  tableCopiedRows: { one: "{count} row copied", other: "{count} rows copied" },
  tableCellChanged: "{column} changed to {value}",
  tableYes: "Yes",
  tableNo: "No",
  tableRecommended: "Recommended",
  selectedCount: "{count} selected",
  opensInNewTab: "(opens in a new tab)",
  opensInNewTabNamed: "{label} (opens in a new tab)",
  unread: "Unread",
  editModeOn: "Edit mode on",
  editModeOff: "Edit mode off",
  listSearchPlaceholder: "Search",
  listSearchLabel: "Search",
  listSearchResults: { one: "{count} option", other: "{count} options" },
  listSearchNone: "No options found",
  listSearchReset: "Reset",
  listSearchApply: "Apply",
  clearSelection: "Clear selection",
  selectionActions: "Actions for the selection",
  commandPalette: "Command palette",
  openCommandPalette: "Open command palette",
  commandPlaceholder: "Search or run a command",
  commandResults: "Results",
  commandNoResults: "No results",
  commandNoResultsFor: "No results for “{query}”",
  commandResultCount: { one: "{count} result", other: "{count} results" },
  commandRecent: "Recent",
  commandNavigate: "to navigate",
  commandSelect: "to select",
  commandClose: "to close",
  // steps
  stepDone: "completed",
  stepDoneChange: "completed, can be changed",
  stepCurrent: "current",
  stepPending: "pending",
  stepError: "failed",
  stepSkipped: "skipped",
  stepCancelled: "cancelled",
  stepOutput: "Output",
  taskPending: "queued",
  taskRunning: "running",
  taskWaiting: "waiting for you",
  taskDone: "done",
  taskError: "failed",
  taskSkipped: "skipped",
  taskCancelled: "cancelled",
  // pagination
  pagination: "Pagination",
  previousPage: "Previous",
  nextPage: "Next",
  pagerLabel: "More pages",
  periodNavLabel: "Period navigation",
  periodPrevious: "Previous period",
  periodNext: "Next period",
  periodCurrent: "Current period",
  pageNumber: "Page {page}",
  pageOf: "Page {page} of {pages}",
  paginationSummary: "{from}–{to} of {total}",
  loadMore: "Load more",
  loadMoreCount: "{count} of {total} loaded",
  loadMoreAll: { one: "The only entry is loaded", other: "All {total} entries are loaded" },
  loadMoreRetry: "Try again",
  paginationEmpty: "No items",
  // code
  copy: "Copy",
  copied: "Copied",
  copyFailed: "Cannot copy.",
  copyItem: "Copy {item}",
  copyItemLabel: "{label}: {item}",
  copyByHandHeading: "Copy the text",
  copyByHandLabel: "Text to copy",
  copyByHandKeys: "The browser does not let the page copy. Press {keys} to copy the selected text.",
  copyByHandTouch: "The browser does not let the page copy. Touch and hold the selected text, then select Copy.",
  copyByHandDone: "Done",
  // json
  jsonCopyValue: "Copy value",
  jsonCopyPath: "Copy path",
  jsonShowText: "Show as text",
  jsonEntries: { by: "n", one: "{count} entry", other: "{count} entries" },
  jsonItems: { by: "n", one: "{count} item", other: "{count} items" },
  jsonShowMore: "Show {count} more",
  jsonInvalid: "Not valid JSON",
  jsonSearch: "Search keys and values",
  jsonMatches: { by: "n", "=0": "No matches", one: "{count} match", other: "{count} matches" },
  jsonMatchOf: "{index} of {count}",
  jsonPreviousMatch: "Previous match",
  jsonNextMatch: "Next match",
  jsonOnlyMatches: "Show only matches",
  jsonExpandAll: "Expand all",
  jsonCollapseAll: "Collapse all",
  jsonCopyAll: "Copy all",
  jsonView: "View",
  jsonViewTree: "Tree",
  jsonViewRaw: "Raw",
  jsonValueView: "View of the value",
  jsonViewFormatted: "Formatted",
  jsonViewText: "Text",
  jsonViewTable: "Table",
  jsonSelected: "Selected value",
  jsonCharacters: { by: "n", one: "{count} character", other: "{count} characters" },
  // file drop
  fileDropPrompt: "Drop a file here or",
  fileDropPromptMany: "Drop files here or",
  fileBrowse: "select a file",
  fileBrowseMany: "select files",
  fileBrowseFolder: "select a folder",
  fileDropPromptFolders: "Drop files or folders here or",
  fileList: "Selected files",
  fileRequired: "Select a file.",
  fileTooLarge: "{name} is larger than {max}.",
  fileRetryItem: "Retry {item}",
  fileCount: { one: "{count} file", other: "{count} files" },
  fileCountOf: { by: "max", one: "{count} of {max} file", other: "{count} of {max} files" },
  fileRemoveAll: "Remove all",
  fileAdd: "Add",
  fileReplace: "Replace",
  fileMoveItem: "{position}: Move {item}",
  filesLeftOut: { one: "Cannot add {count} file. Remove a file to add this one.", other: "Cannot add {count} files. Remove files to add them." },
  filesSelected: { "=0": "No file selected", one: "{count} file selected", other: "{count} files selected" },
  // sortable
  sortableInstructions: "Press Space or Enter to pick up the item. Use the arrow keys to move it. Press Space or Enter to drop it, or Escape to cancel.",
  sortableHandle: "Move {item}",
  sortablePickedUp: "{item} picked up. Position {position} of {total}.",
  sortableMoved: "{item}, position {position} of {total}.",
  sortableMovedList: "{item}, in {list}, position {position} of {total}.",
  sortableDropped: "{item} dropped. Position {position} of {total}.",
  sortableDroppedList: "{item} dropped in {list}. Position {position} of {total}.",
  sortableCancelled: "Move cancelled. {item} is back at position {position} of {total}.",
  sortableMoveUp: "Move up",
  sortableMoveDown: "Move down",
  sortableMoveTop: "Move to top",
  sortableMoveBottom: "Move to bottom",
  sortableMoveToList: "Move to {list}",
  sortableListN: "list {n}",
  // tree: move and rename
  treeInstructionsMove: "To move the item, press {keys}. Choose a place with the arrow keys and press Enter.",
  treeInstructionsRename: "To rename the item, press F2.",
  treeInstructionsMoveRename: "To move the item, press {keys}. Choose a place with the arrow keys and press Enter. To rename it, press F2.",
  treeMovePickedUp: "{item} picked up. Choose a place with the arrow keys.",
  treeMoveBefore: "{item}, before {target}.",
  treeMoveAfter: "{item}, after {target}.",
  treeMoveInto: "{item}, into {target}.",
  treeMovedBefore: "{item} moved before {target}.",
  treeMovedAfter: "{item} moved after {target}.",
  treeMovedInto: "{item} moved into {target}.",
  treeMoveCancelled: "Move cancelled. {item} stays in its place.",
  treeRenameField: "New name for {item}",
  sizeWider: "Wider",
  sizeNarrower: "Narrower",
  sizeReset: "Reset size",
  sizeCollapse: "Collapse",
  sizeRestore: "Restore",
  panGroup: "Pan the image",
  panLeft: "Pan left",
  panRight: "Pan right",
  panUp: "Pan up",
  panDown: "Pan down",
  // chat: message, message list, composer
  messageFromUser: "You",
  messageFromAssistant: "Assistant",
  messageFromSystem: "System",
  messageLabel: "{author}, {time}",
  messageSending: "Sending…",
  messageWriting: "Writing…",
  messageNotSent: "Not sent",
  messageRetry: "Retry",
  conversation: "Conversation",
  jumpToLatest: "Go to latest",
  newMessages: { one: "{count} new message", other: "{count} new messages" },
  pinnedPrompt: "Your message",
  messageRail: "Your messages",
  messageRailItem: "{time}: {text}",
  composerLabel: "Message",
  composerSend: "Send",
  composerStop: "Stop",
  dictate: "Dictate",
  dictateStop: "Stop dictation",
  dictationRecording: "Recording",
  composerCompletions: "Suggestions",
  diffNew: "new",
  diffDeleted: "deleted",
  diffRenamed: "renamed",
  diffRetry: "Try again",
  diffAdded: "added",
  diffRemoved: "removed",
  diffCounts: { by: "added", one: "{added} line added, {removed} removed", other: "{added} lines added, {removed} removed" },
  diffNoChanges: "No line changes",
  // conversation: tool calls, approvals, reasoning, sources, feedback, versions; code lines, stack traces, waterfall
  toolPending: "Pending",
  toolRunning: "Running",
  toolWaiting: "Waiting for you",
  toolDone: "Done",
  toolError: "Failed",
  toolDenied: "Denied",
  toolInput: "Input",
  toolOutput: "Result",
  toolGroupFailed: { one: "{count} step failed", other: "{count} steps failed" },
  approvalAllow: "Allow",
  approvalDeny: "Deny",
  approvalApproved: "You approved",
  approvalDenied: "You denied",
  reasoningBusy: "Thinking…",
  reasoningDone: "Thought for {duration}",
  reasoningDoneNoTime: "Thoughts",
  sourceN: "Source {index}: {name}",
  sourceIndex: "Source {index}",
  footnoteN: "Footnote {number}",
  footnoteBack: "Go back to reference {label}",
  footnoteAsOf: "As of {date}",
  footnotes: "Footnotes",
  feedbackLabel: "Rate this answer",
  feedbackGood: "Good answer",
  feedbackBad: "Bad answer",
  branchesLabel: "Versions",
  branchPrevious: "Previous version",
  branchNext: "Next version",
  branchPosition: "{index} of {count}",
  branchFirst: "This is the first version",
  branchLast: "This is the last version",
  composerTokenAdded: "{label} added",
  composerTokenRemoved: "{label} removed",
  // rich text field
  richTextToolbar: "Formatting",
  richTextBlock: "Text style",
  richTextParagraph: "Paragraph",
  richTextBold: "Bold",
  richTextItalic: "Italic",
  richTextCode: "Code",
  richTextLink: "Link",
  richTextHeading2: "Heading 2",
  richTextHeading3: "Heading 3",
  richTextQuote: "Quote",
  richTextBulletedList: "Bulleted list",
  richTextNumberedList: "Numbered list",
  richTextLinkAddress: "Link address",
  richTextLinkApply: "Apply link",
  richTextLinkRemove: "Remove link",
  richTextLinkInvalid: "Enter a web address, an email address or a path.",
  richTextRequired: "Enter some text.",
  richTextTooLong: { by: "max", one: "Enter at most {max} character.", other: "Enter at most {max} characters." },
  codeMarkedLines: "Marked lines: {lines}",
  codeLineRange: "{from} to {to}",
  proseMarkdownView: "Markdown view",
  proseMarkdownSource: "Source",
  proseMarkdownPreview: "Preview",
  stackInternalFrames: { one: "{count} internal frame", other: "{count} internal frames" },
  waterfallStep: "Step",
  waterfallTime: "Time",
  waterfallDuration: "Duration",
  waterfallRange: "from {from} to {to}",
  // model viewer
  modelViewer: "3D view",
  modelViewerHelp: "Drag the model, or turn and tilt it with the arrow keys. Scroll or press Plus and Minus to zoom. Home resets the view.",
  modelViewerStepHelp: "Page Up and Page Down show the previous or next model.",
  modelLoading: "Loading the model…",
  modelError: "Cannot load the model.",
  modelUnavailable: "Cannot show 3D models on this page.",
  modelCounter: "{index} of {total}",
  modelStatus: "{index} of {total} · {name}",
  previousModel: "Previous model",
  nextModel: "Next model",
  turnLeft: "Turn left",
  turnRight: "Turn right",
  tiltUp: "Tilt up",
  tiltDown: "Tilt down",
  resetView: "Reset view",
};

export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, Message>;


const catalogs = new Map<string, Partial<Messages>>();
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((fn) => fn());

/** Adds a language or overrides single texts of one (merged into what is there). */
export function registerTranslations(locale: string, messages: Partial<Messages>) {
  const key = locale.toLowerCase();
  catalogs.set(key, { ...catalogs.get(key), ...messages });
  notify();
}

/**
 * Adds the texts of one part of the library (src/i18n/parts/). A text that is there already stays: the app can
 * register its own texts before an element loads. Internal: the generated parts call it.
 */
export function registerDefaults(locale: string, messages: Partial<Messages>) {
  const key = locale.toLowerCase();
  // No re-render: an element imports its part before it renders.
  catalogs.set(key, { ...messages, ...catalogs.get(key) });
}

// Texts by element (scripts/text-parts.mjs). Each module of the library imports its English part. Another language loads as one
// catalog (src/i18n/load.ts) with the first element that shows a text in it, and the first render of these elements waits for it.
// So a page does not show English first, and it renders once. Internal: the generated modules and the base element call these.

/** How long a first render waits for its language, ms. After it, the element shows English until the catalog comes. */
const LANGUAGE_WAIT = 1000;
/** The languages whose texts are there: a whole catalog, or the parts of each module (the condition `bk-lang-<lang>`). */
const readyLanguages = new Set<string>();
/** The catalogs that load now: the load, and what a first render waits for. */
const loadingLanguages = new Map<string, { load: Promise<unknown>; wait: Promise<unknown> }>();

/** Waits for the texts that load now. Resolves to true when it waited. Internal: `settled()` of testing.ts calls it. */
export async function textsLoaded(): Promise<boolean> {
  if (!loadingLanguages.size) return false;
  await Promise.all([...loadingLanguages.values()].map((l) => l.load));
  return true;
}

/** Registers the texts of one module in one language (a generated part). A text that the app registered stays. Internal. */
export function registerTextPart(locale: string, _module: string, messages: Partial<Messages>) {
  registerDefaults(locale, messages);
  readyLanguages.add(locale);
}

/** Marks the whole catalog of a language as registered (`@bk2k/ui/i18n/<lang>.js`). Internal. */
export function registerCompleteCatalog(locale: string, messages: Partial<Messages>) {
  readyLanguages.add(locale.toLowerCase());
  registerDefaults(locale, messages);
  notify();
}

/** Starts the load of the language of `locale`, when its texts are not there. Returns what a first render waits for. */
function wantLanguage(locale: string): Promise<unknown> | undefined {
  const lang = locale.toLowerCase().split("-")[0], load = languageLoaders[lang];
  if (isServer || !load || readyLanguages.has(lang)) return undefined;
  let running = loadingLanguages.get(lang);
  if (!running) {
    const done = load().catch((error: unknown) => console.error(error)).then(() => {
      readyLanguages.add(lang);
      loadingLanguages.delete(lang);
    });
    running = { load: done, wait: Promise.race([done, new Promise((late) => setTimeout(late, LANGUAGE_WAIT))]) };
    loadingLanguages.set(lang, running);
  }
  return running.wait;
}

/** The locale an element renders in: closest [lang] up through shadow hosts, else `<html lang>`, else "en". */
export function localeOf(el: Element): string {
  // The server has no tree to walk: the element's own `lang`, else English.
  if (isServer) return el.getAttribute?.("lang") || "en";
  let node: Node | null = el;
  while (node) {
    if (node instanceof Element) {
      const lang = node.getAttribute("lang");
      if (lang) return lang;
    }
    node = node.parentNode ?? (node instanceof ShadowRoot ? node.host : null);
  }
  return globalThis.document?.documentElement.lang || "en";
}

const pluralRules = new Map<string, Intl.PluralRules>();
/** The plural category of `n` in `locale` ("one", "few", ...), with cached rules. */
export function pluralCategory(locale: string, n: number): Intl.LDMLPluralRule {
  let rules = pluralRules.get(locale);
  if (!rules) {
    try {
      rules = new Intl.PluralRules(locale);
    } catch {
      rules = new Intl.PluralRules("en");
    }
    pluralRules.set(locale, rules);
  }
  return rules.select(n);
}

/** The text of a plural message for the number in `params` (exact value, then category, then `other`). */
function pluralText(msg: PluralMessage, locale: string, params: Params): string {
  const n = Number(params[msg.by ?? "count"]);
  if (!Number.isFinite(n)) return msg.other;
  return msg[`=${n}`] ?? msg[pluralCategory(locale, n)] ?? msg.other;
}

/** The languages that ship as a module of their own (`@bk2k/ui/i18n/<lang>.js`). English is one in a bundle with the condition `bk-static`. */
const SHIPPED = new Set(["de", "en"]);
const warned = new Set<string>();
/** The keys that no loaded catalog contained. The tests fail on one: a module did not bring a text that it uses (`make texts`). */
export const missingTexts = new Set<string>();

/** Translates `key` for `locale`, filling {placeholders} from `params`. Plural messages pick their form in the language of their catalog. */
export function translate(locale: string, key: MessageKey, params: Params = {}): string {
  const tag = locale.toLowerCase();
  const lang = tag.split("-")[0];
  void wantLanguage(lang);
  // A page in a language that ships as a module, without that module and without loaders (a bundle with the condition
  // `bk-static`): say once which line is missing.
  if (SHIPPED.has(lang) && !catalogs.has(lang) && !warned.has(lang) && !languageLoaders[lang]) {
    warned.add(lang);
    console.warn(`@bk2k/ui: the page is in "${lang}", but its texts are not loaded. Add: import "@bk2k/ui/i18n/${lang}.js";`);
  }
  // The exact tag, then the language, then English.
  const found = [tag, lang, "en"].map((from): [Message | undefined, string] => [catalogs.get(from)?.[key], from]).find(([m]) => m !== undefined);
  // No catalog has the text (a bundle without English, and a page in a language that it does not contain): show the key.
  if (!found) {
    missingTexts.add(key);
    if (!warned.has(`text:${key}`)) {
      warned.add(`text:${key}`);
      console.warn(`@bk2k/ui: no loaded catalog contains the text "${key}" for "${locale}". Import a catalog, for example: import "@bk2k/ui/i18n/en.js";`);
    }
    return key;
  }
  const [msg, from] = found;
  const resolved = typeof msg === "function" ? msg(params) : msg!;
  const text = typeof resolved === "string" ? resolved : pluralText(resolved, from, params);
  return text.replace(/\{(\w+)\}/g, (_, p) => String(params[p] ?? `{${p}}`));
}

// <html lang> changes re-render everything (the usual way an app switches language).
if (typeof MutationObserver !== "undefined" && globalThis.document) {
  new MutationObserver(notify).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
}

/**
 * Reactive controller for components: `this.i18n.t("close")`. Re-renders the host when
 * translations or `<html lang>` change.
 */
export class LocalizeController implements ReactiveController {
  private readonly host: ReactiveControllerHost & HTMLElement;
  private readonly update = () => this.host.requestUpdate();

  constructor(host: ReactiveControllerHost & HTMLElement) {
    this.host = host;
    host.addController(this);
    // The base element asks before its first render (internal/element.ts).
    (host as { languageLoad?: () => Promise<unknown> | undefined }).languageLoad = () => wantLanguage(this.locale);
  }

  hostConnected() {
    listeners.add(this.update);
  }

  hostDisconnected() {
    listeners.delete(this.update);
  }

  /** The locale during a render: it asks for many texts, and each question walks up the page. */
  private known: string | undefined;
  private rendering = false;

  hostUpdate() {
    this.known = undefined;
    this.rendering = true;
  }

  hostUpdated() {
    this.rendering = false;
    this.known = undefined;
  }

  /** The host's current locale. */
  get locale() {
    if (!this.rendering) return localeOf(this.host);
    return (this.known ??= localeOf(this.host));
  }

  t(key: MessageKey, params?: Record<string, string | number>) {
    return translate(this.locale, key, params);
  }
}
