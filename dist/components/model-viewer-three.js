import { setThreeImporters } from "../internal/three.js";
setThreeImporters({
  three: () => import("three"),
  controls: () => import("three/addons/controls/OrbitControls.js"),
  stl: () => import("three/addons/loaders/STLLoader.js"),
  "3mf": () => import("three/addons/loaders/3MFLoader.js"),
  obj: () => import("three/addons/loaders/OBJLoader.js")
});
//# sourceMappingURL=model-viewer-three.js.map
