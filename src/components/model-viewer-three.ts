/**
 * three.js for `bk-model-viewer` in an app with a bundler. Install the optional peer dependency
 * `three` and import this module once, next to the element:
 *
 * ```ts
 * import "@bk2k/ui/bk-model-viewer.js";
 * import "@bk2k/ui/model-viewer-three.js";
 * ```
 *
 * The module imports nothing at once. It gives the viewer imports of three that the bundler sees:
 * the bundler puts three in a chunk of its own, and the browser loads it when a viewer shows a model.
 * A page without a bundler does not need this module: it maps `three` in its import map.
 *
 * The module does not import the 3MF loader of three: the library reads 3MF files itself, in slices
 * that do not block the page.
 */
import { setThreeImporters } from "../internal/three.js";

setThreeImporters({
  three: () => import("three"),
  controls: () => import("three/addons/controls/OrbitControls.js"),
  stl: () => import("three/addons/loaders/STLLoader.js"),
  obj: () => import("three/addons/loaders/OBJLoader.js"),
});

export {};
