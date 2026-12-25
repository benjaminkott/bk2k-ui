import { FormControl } from "./internal/form-control.js";
import { fieldTemplate, describedBy, requiredMarker, optionalMarker } from "./internal/field.js";
import { SlotController, slotHasContent } from "./internal/slots.js";
import { LocalizeController } from "./i18n.js";
import { Typeahead } from "./internal/typeahead.js";
import { emit, emitDetail, emitLifecycle, emitToggle } from "./internal/events.js";
import { anchorPopover, setTriggerAria } from "./internal/anchor.js";
import { base, cloak } from "./base.js";
import { interactive, focusRing, fieldStyles, controlBox, controlIcon, countBadge, srOnly, grip, popupSurface, popupMotion } from "./internal/styles.js";
import { hue, nameColors } from "./internal/hue.js";
import { resolveColor, observeColors } from "./internal/resolve-color.js";
export {
  FormControl,
  LocalizeController,
  SlotController,
  Typeahead,
  anchorPopover,
  base,
  cloak,
  controlBox,
  controlIcon,
  countBadge,
  describedBy,
  emit,
  emitDetail,
  emitLifecycle,
  emitToggle,
  fieldStyles,
  fieldTemplate,
  focusRing,
  grip,
  interactive,
  nameColors,
  hue as nameHue,
  observeColors,
  optionalMarker,
  popupMotion,
  popupSurface,
  requiredMarker,
  resolveColor,
  setTriggerAria,
  slotHasContent,
  srOnly
};
//# sourceMappingURL=kit.js.map
