import type { ReactiveController, ReactiveControllerHost } from "lit";
/**
 * Translations for every text the components render themselves (button names, announcements,
 * validation messages, ...). Content the app passes in (labels, headings, slots) is the app's job.
 *
 * - The locale of a component is the `lang` of its closest ancestor (crossing shadow roots),
 *   else `<html lang>`, else "en". Lookup: exact tag ("de-AT"), then language ("de"), then English.
 * - English and German ship with the library. Apps add languages or override single texts:
 *
 *     import { registerTranslations } from "@bk2k/ui/i18n.js";
 *     registerTranslations("fr", { close: "Fermer", dismiss: "Ignorer" });
 *     registerTranslations("de", { notifications: "Mitteilungen" }); // override one text
 *
 * - Changing `<html lang>` or registering translations re-renders every component.
 * - Per-instance attributes (`close-label`, `remove-label`, ...) still win over the catalog.
 *
 * Messages are strings with {placeholders}, or functions for plurals and the like.
 */
export type Message = string | ((params: Record<string, string | number>) => string);
declare const en: {
    close: string;
    dismiss: string;
    options: string;
    loading: string;
    more: string;
    remove: string;
    removeItem: string;
    viewItem: string;
    attachmentUploading: string;
    attachmentFailed: string;
    notifications: string;
    avatar: string;
    logo: string;
    moreCount: string;
    presence_online: string;
    presence_away: string;
    presence_busy: string;
    presence_offline: string;
    progress: string;
    breadcrumb: string;
    required: string;
    optional: string;
    selectRequired: string;
    selectOption: string;
    invalidValue: string;
    checkAtLeastOne: string;
    checkAtLeast: string;
    checkAtMost: string;
    errorSummaryHeading: string;
    errorSummaryEntry: string;
    dialog: string;
    confirm: string;
    cancel: string;
    imageViewer: string;
    previousImage: string;
    nextImage: string;
    zoomIn: string;
    zoomOut: string;
    zoomFit: string;
    zoomActual: string;
    zoomLevel: string;
    imageError: string;
    imageCounter: string;
    openImage: string;
    chooseDate: string;
    previousMonth: string;
    nextMonth: string;
    previousYear: string;
    nextYear: string;
    today: string;
    selectMonthYear: string;
    dateUnderflow: string;
    dateOverflow: string;
    dateInvalid: string;
    previousYears: string;
    nextYears: string;
    /** Letters of the default date placeholder; order and separator come from the locale. */
    dateFormatDay: string;
    dateFormatMonth: string;
    dateFormatYear: string;
    rangeStartDate: string;
    rangeEndDate: string;
    rangeStartChosen: string;
    rangeChosen: string;
    chooseDateRange: string;
    dateRangeInvalid: string;
    timeHours: string;
    timeMinutes: string;
    timeSeconds: string;
    timeDayPeriod: string;
    timeEmpty: string;
    timeInvalid: string;
    timeUnderflow: string;
    timeOverflow: string;
    timeStep: string;
    chooseColor: string;
    colorPicker: string;
    colorArea: string;
    colorArea2d: string;
    colorAreaValue: string;
    hue: string;
    alpha: string;
    colorValue: string;
    colorSwatches: string;
    colorSwatch: string;
    eyedropper: string;
    noColor: string;
    colorRequired: string;
    colorInvalid: string;
    tabs: string;
    menu: string;
    contextMenu: string;
    collapseSidebar: string;
    expandSidebar: string;
    openNavigation: string;
    closeNavigation: string;
    skipToContent: string;
    mainNavigation: string;
    sidePanel: string;
    closePanel: string;
    resizePanel: string;
    navGroupToggle: string;
    menuFilter: string;
    menuNoMatches: string;
    alertInfo: string;
    alertSuccess: string;
    alertWarning: string;
    alertAttention: string;
    alertDanger: string;
    resizePane: string;
    resizeColumn: string;
    keyboardShortcuts: string;
    keyCtrl: string;
    keyAlt: string;
    keyShift: string;
    keyMeta: string;
    keyEnter: string;
    keyEscape: string;
    keySpace: string;
    keyTab: string;
    keyBackspace: string;
    keyDelete: string;
    keyCommand: string;
    keyOption: string;
    keyControl: string;
    meter: string;
    edit: string;
    editItem: string;
    save: string;
    valueRequired: string;
    decrease: string;
    increase: string;
    clear: string;
    showPassword: string;
    characterCount: string;
    characterCountLabel: ({ count, max }: Record<string, string | number>) => string;
    charactersLeft: ({ count, left }: Record<string, string | number>) => string;
    comboboxLoading: string;
    comboboxNoResults: string;
    comboboxResults: ({ count }: Record<string, string | number>) => string;
    comboboxSelected: string;
    comboboxAdd: string;
    rangeStart: string;
    rangeEnd: string;
    chartShowTable: string;
    chartShowChart: string;
    chartData: string;
    chartLegend: string;
    chartCategory: string;
    chartValue: string;
    chartTotal: string;
    chartShare: string;
    chartReference: string;
    chartNoData: string;
    chartMark: string;
    chartTrend: string;
    chartSummary: string;
    chartRange: string;
    chartCount: string;
    statUp: string;
    statDown: string;
    statFlat: string;
    collapsePanel: string;
    expandPanel: string;
    content: string;
    folderBrowserTrail: string;
    folderBrowserPlaces: string;
    folderBrowserGoTo: string;
    folderBrowserList: string;
    folderBrowserEmpty: string;
    details: string;
    table: string;
    commandPalette: string;
    openCommandPalette: string;
    commandPlaceholder: string;
    commandResults: string;
    commandNoResults: string;
    commandNoResultsFor: string;
    commandResultCount: string;
    commandRecent: string;
    commandNavigate: string;
    commandSelect: string;
    commandClose: string;
    stepDone: string;
    stepCurrent: string;
    stepPending: string;
    stepError: string;
    pagination: string;
    previousPage: string;
    nextPage: string;
    pageNumber: string;
    pageOf: string;
    paginationSummary: string;
    paginationEmpty: string;
    copy: string;
    copied: string;
    fileDropPrompt: string;
    fileDropPromptMany: string;
    fileBrowse: string;
    fileBrowseMany: string;
    fileBrowseFolder: string;
    fileDropPromptFolders: string;
    fileList: string;
    fileRequired: string;
    filesSelected: ({ count }: Record<string, string | number>) => string;
    sortableInstructions: string;
    sortableHandle: string;
    sortablePickedUp: string;
    sortableMoved: string;
    sortableMovedList: string;
    sortableDropped: string;
    sortableDroppedList: string;
    sortableCancelled: string;
    messageFromUser: string;
    messageFromAssistant: string;
    messageFromSystem: string;
    messageLabel: string;
    messageSending: string;
    messageWriting: string;
    messageNotSent: string;
    messageRetry: string;
    conversation: string;
    jumpToLatest: string;
    newMessages: ({ count }: Record<string, string | number>) => string;
    pinnedPrompt: string;
    composerLabel: string;
    composerSend: string;
    composerStop: string;
    composerCompletions: string;
    diffNew: string;
    diffDeleted: string;
    diffAdded: string;
    diffRemoved: string;
    diffCounts: ({ added, removed }: Record<string, string | number>) => string;
    diffNoChanges: string;
};
export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, Message>;
/** Adds a language or overrides single texts of one (merged into what is there). */
export declare function registerTranslations(locale: string, messages: Partial<Messages>): void;
/** The locale an element renders in: closest [lang] up through shadow hosts, else `<html lang>`, else "en". */
export declare function localeOf(el: Element): string;
/** Translates `key` for `locale`, filling {placeholders} from `params`. */
export declare function translate(locale: string, key: MessageKey, params?: Record<string, string | number>): string;
/**
 * Reactive controller for components: `this.i18n.t("close")`. Re-renders the host when
 * translations or `<html lang>` change.
 */
export declare class LocalizeController implements ReactiveController {
    private readonly host;
    private readonly update;
    constructor(host: ReactiveControllerHost & HTMLElement);
    hostConnected(): void;
    hostDisconnected(): void;
    /** The host's current locale. */
    get locale(): string;
    t(key: MessageKey, params?: Record<string, string | number>): string;
}
export {};
//# sourceMappingURL=i18n.d.ts.map