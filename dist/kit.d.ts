/**
 * The building blocks of the library, for an app that builds its own controls: a control of the app then behaves and
 * looks like the controls of the library. Compose elements of the library first (BUILDING.md, "Own controls").
 * Use the kit only for a control that you cannot compose.
 *
 * ```ts
 * import { FormControl, fieldTemplate, fieldStyles, interactive, base } from "@bk2k/ui/kit.js";
 * ```
 *
 * - Form fields: `FormControl` (value, validity, reset, fieldset, state restore, `<label for>`), `fieldTemplate`
 *   (label, hint, error, required marker), `describedBy`, `requiredMarker`, `optionalMarker`.
 * - Controllers: `SlotController` (an empty slot uses no space), `LocalizeController` (the locale and the texts of the
 *   library; a text of the library is there only when an element that uses it is loaded, or after
 *   `import "@bk2k/ui/i18n/en.js"`), `Typeahead` (type to move to an item).
 * - Events: `emit`, `emitDetail`, `emitLifecycle`, `emitToggle` fire the events with the flags of the conventions.
 * - Popups and triggers: `anchorPopover`, `setTriggerAria`.
 * - Colours: `resolveColor` (a token as a computed colour, for a canvas), `observeColors` (a call when they change).
 * - Styles: `base`, `cloak`, `interactive`, `focusRing`, `fieldStyles`, `controlBox`, `controlIcon`, `countBadge`,
 *   `srOnly`, `grip`, `popupSurface`, `popupMotion`.
 *
 * The CHANGELOG lists each change of these exports under "Changes that need a line in the app".
 */
export { FormControl } from "./internal/form-control.js";
export { fieldTemplate, describedBy, requiredMarker, optionalMarker } from "./internal/field.js";
export { SlotController, slotHasContent } from "./internal/slots.js";
export { LocalizeController } from "./i18n.js";
export { Typeahead } from "./internal/typeahead.js";
export { emit, emitDetail, emitLifecycle, emitToggle } from "./internal/events.js";
export { anchorPopover, setTriggerAria, type AnchorOptions, type Placement, type TriggerAria } from "./internal/anchor.js";
export { base, cloak } from "./base.js";
export { interactive, focusRing, fieldStyles, controlBox, controlIcon, countBadge, srOnly, grip, popupSurface, popupMotion, } from "./internal/styles.js";
export { hue as nameHue, nameColors } from "./internal/hue.js";
export { resolveColor, observeColors } from "./internal/resolve-color.js";
//# sourceMappingURL=kit.d.ts.map