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
export type PluralMessage = {
    [K in Intl.LDMLPluralRule | `=${number}`]?: string;
} & {
    other: string;
    /** The parameter that holds the number (default `count`). */
    by?: string;
};
type Params = Record<string, string | number>;
export type Message = string | PluralMessage | ((params: Params) => string | PluralMessage);
declare const en: {
    showMore: string;
    showLess: string;
    timerLeft: string;
    timerEnded: string;
    offline: string;
    backOnline: string;
    qrCode: string;
    play: string;
    playMedia: string;
    cropFrame: string;
    cropHelp: string;
    cropMove: string;
    moveLeft: string;
    moveRight: string;
    moveUp: string;
    moveDown: string;
    cropStatus: string;
    close: string;
    dismiss: string;
    options: string;
    loading: string;
    more: string;
    selectAll: string;
    loadingMore: string;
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
    progressAmount: string;
    breadcrumb: string;
    required: string;
    optional: string;
    selectRequired: string;
    selectOption: string;
    invalidValue: string;
    checkAtLeastOne: string;
    checkAtLeast: {
        by: string;
        one: string;
        other: string;
    };
    checkAtMost: {
        by: string;
        one: string;
        other: string;
    };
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
    calendarLegend: string;
    dateRangeRelativeInvalid: string;
    dateRangeOrder: string;
    recentRanges: string;
    startTime: string;
    endTime: string;
    cascadeColumn: string;
    cascadeBack: string;
    transferAvailable: string;
    transferChosen: string;
    transferAdd: string;
    transferAddAll: string;
    transferRemove: string;
    transferRemoveAll: string;
    transferMoveUp: string;
    transferMoveDown: string;
    transferMoved: {
        one: string;
        other: string;
    };
    transferReordered: string;
    weekView: string;
    weekPrevious: string;
    weekNext: string;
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
    moreInformation: string;
    carousel: string;
    slideOf: string;
    slides: string;
    previousSlide: string;
    nextSlide: string;
    goToSlide: string;
    pauseSlides: string;
    playSlides: string;
    rating: string;
    ratingOf: string;
    codeCharacter: string;
    resizeSheet: string;
    moveWindow: string;
    resizeWindow: string;
    share: string;
    copyLink: string;
    linkCopied: string;
    backToTop: string;
    switchOn: string;
    switchOff: string;
    week: string;
    weekNumber: string;
    weekNumberOf: string;
    tabs: string;
    menu: string;
    tabClose: string;
    tabCloseHint: string;
    buttonCount: string;
    buttonDot: string;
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
    menuBar: string;
    tableOfContents: string;
    tabAdd: string;
    splitBack: string;
    openSearch: string;
    tilesSpanMore: string;
    tilesSpanLess: string;
    tilesSpanned: string;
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
    unsavedHeading: string;
    unsavedMessage: string;
    discardChanges: string;
    keepEditing: string;
    maskIncomplete: string;
    stepProgress: string;
    stepBack: string;
    stepNext: string;
    stepSubmit: string;
    searchFilters: {
        one: string;
        other: string;
    };
    searchQualifiers: string;
    searchSuggestions: string;
    save: string;
    valueRequired: string;
    decrease: string;
    increase: string;
    clear: string;
    showPassword: string;
    characterCount: string;
    characterCountLabel: ({ max }: Params) => string | PluralMessage;
    charactersLeft: {
        one: string;
        other: string;
    };
    comboboxLoading: string;
    comboboxNoResults: string;
    comboboxResults: {
        one: string;
        other: string;
    };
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
    chartMarkAt: string;
    chartMarkRange: string;
    chartPrevious: string;
    chartChange: string;
    chartResetZoom: string;
    chartSelectionStart: string;
    chartSelectionRange: string;
    chartZoomed: string;
    chartSize: string;
    chartGroup: string;
    chartPoint: string;
    chartLess: string;
    chartMore: string;
    chartDay: string;
    chartDate: string;
    chartStatus: string;
    chartDetail: string;
    chartStatusSuccess: string;
    chartStatusWarning: string;
    chartStatusDanger: string;
    chartStatusNeutral: string;
    chartCell: string;
    chartSummaryUp: string;
    chartSummaryDown: string;
    chartSummaryFlat: string;
    chartSummaryCategories: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryLayers: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryPoints: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryCells: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryDays: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryTracker: {
        one: string;
        other: string;
        by: string;
    };
    chartSummaryCompare: string;
    chartSummaryMarks: string;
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
    tableSortedAscending: string;
    tableSortedDescending: string;
    tableSelectRow: string;
    tableSelectAll: string;
    tableSelection: string;
    tableExpandRow: string;
    tableCollapseRow: string;
    tableResizeColumn: string;
    tableColumnWidth: string;
    tableColumnWider: string;
    tableColumnNarrower: string;
    tableColumnReset: string;
    tableFilterColumn: string;
    tableFilterColumnActive: string;
    tableFilterApply: string;
    tableFilterClear: string;
    filtersActive: {
        "=0": string;
        one: string;
        other: string;
    };
    filterBarLabel: string;
    filterBarClear: string;
    tableColumnMenu: string;
    tableSortAscending: string;
    tableSortDescending: string;
    tablePinStart: string;
    tablePinEnd: string;
    tableUnpin: string;
    tableMoveLeft: string;
    tableMoveRight: string;
    tableHideColumn: string;
    tableColumns: string;
    tableResetColumns: string;
    tableColumnHidden: string;
    tableColumnShown: string;
    tableColumnPinned: string;
    tableColumnUnpinned: string;
    tableColumnsReset: string;
    tableOrder: string;
    tableCopiedRows: {
        one: string;
        other: string;
    };
    tableCellChanged: string;
    selectedCount: string;
    opensInNewTab: string;
    unread: string;
    editModeOn: string;
    editModeOff: string;
    listSearchPlaceholder: string;
    listSearchLabel: string;
    listSearchResults: {
        one: string;
        other: string;
    };
    listSearchNone: string;
    listSearchReset: string;
    listSearchApply: string;
    clearSelection: string;
    selectionActions: string;
    commandPalette: string;
    openCommandPalette: string;
    commandPlaceholder: string;
    commandResults: string;
    commandNoResults: string;
    commandNoResultsFor: string;
    commandResultCount: {
        one: string;
        other: string;
    };
    commandRecent: string;
    commandNavigate: string;
    commandSelect: string;
    commandClose: string;
    stepDone: string;
    stepCurrent: string;
    stepPending: string;
    stepError: string;
    stepSkipped: string;
    stepCancelled: string;
    stepOutput: string;
    pagination: string;
    previousPage: string;
    nextPage: string;
    pagerLabel: string;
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
    fileTooLarge: string;
    fileRetryItem: string;
    filesSelected: {
        "=0": string;
        one: string;
        other: string;
    };
    sortableInstructions: string;
    sortableHandle: string;
    sortablePickedUp: string;
    sortableMoved: string;
    sortableMovedList: string;
    sortableDropped: string;
    sortableDroppedList: string;
    sortableCancelled: string;
    sortableMoveUp: string;
    sortableMoveDown: string;
    sortableMoveTop: string;
    sortableMoveBottom: string;
    sortableMoveToList: string;
    sortableListN: string;
    tilesMoveEarlier: string;
    tilesMoveLater: string;
    sizeWider: string;
    sizeNarrower: string;
    sizeReset: string;
    sizeCollapse: string;
    sizeRestore: string;
    panGroup: string;
    panLeft: string;
    panRight: string;
    panUp: string;
    panDown: string;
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
    newMessages: {
        one: string;
        other: string;
    };
    pinnedPrompt: string;
    composerLabel: string;
    composerSend: string;
    composerStop: string;
    composerCompletions: string;
    diffNew: string;
    diffDeleted: string;
    diffAdded: string;
    diffRemoved: string;
    diffCounts: {
        by: string;
        one: string;
        other: string;
    };
    diffNoChanges: string;
    toolPending: string;
    toolRunning: string;
    toolWaiting: string;
    toolDone: string;
    toolError: string;
    toolDenied: string;
    toolInput: string;
    toolOutput: string;
    toolGroupFailed: {
        one: string;
        other: string;
    };
    approvalAllow: string;
    approvalDeny: string;
    approvalApproved: string;
    approvalDenied: string;
    reasoningBusy: string;
    reasoningDone: string;
    reasoningDoneNoTime: string;
    sourceN: string;
    sourceIndex: string;
    feedbackLabel: string;
    feedbackGood: string;
    feedbackBad: string;
    branchesLabel: string;
    branchPrevious: string;
    branchNext: string;
    branchPosition: string;
    branchFirst: string;
    branchLast: string;
    composerTokenAdded: string;
    composerTokenRemoved: string;
    codeMarkedLines: string;
    codeLineRange: string;
    stackInternalFrames: {
        one: string;
        other: string;
    };
    waterfallStep: string;
    waterfallTime: string;
    waterfallDuration: string;
    waterfallRange: string;
};
export type MessageKey = keyof typeof en;
export type Messages = Record<MessageKey, Message>;
/** Adds a language or overrides single texts of one (merged into what is there). */
export declare function registerTranslations(locale: string, messages: Partial<Messages>): void;
/** The locale an element renders in: closest [lang] up through shadow hosts, else `<html lang>`, else "en". */
export declare function localeOf(el: Element): string;
/** The plural category of `n` in `locale` ("one", "few", ...), with cached rules. */
export declare function pluralCategory(locale: string, n: number): Intl.LDMLPluralRule;
/** Translates `key` for `locale`, filling {placeholders} from `params`. Plural messages pick their form in the language of their catalog. */
export declare function translate(locale: string, key: MessageKey, params?: Params): string;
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