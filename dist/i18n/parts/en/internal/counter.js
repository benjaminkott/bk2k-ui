import { registerTextPart } from "../../../../i18n.js";
registerTextPart("en", "internal/counter", {
  characterCount: "{count} / {max}",
  characterCountLabel: ({ max }) => max === "" ? { one: "{count} character", other: "{count} characters" } : "{count} of {max} characters",
  charactersLeft: { one: "{left} character left", other: "{left} characters left" }
});
//# sourceMappingURL=counter.js.map
