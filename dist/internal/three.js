import { parseThreeMF } from "./three-mf.js";
const bare = (name) => () => import(
  /* @vite-ignore */
  name
);
const byName = {
  three: bare("three"),
  controls: bare("three/addons/controls/OrbitControls.js"),
  stl: bare("three/addons/loaders/STLLoader.js"),
  obj: bare("three/addons/loaders/OBJLoader.js")
};
let importers = byName;
let kit;
let logged = false;
function setThreeImporters(next) {
  importers = next ?? byName;
  kit = void 0;
  logged = false;
}
function loadThree() {
  kit ??= (async () => {
    const [THREE, controls] = await Promise.all([importers.three(), importers.controls()]);
    const parse = async (type, data, signal) => {
      if (type === "3mf")
        return parseThreeMF(THREE, data, { signal });
      const mod = await importers[type]();
      if (type === "stl")
        return new mod.STLLoader().parse(data);
      return new mod.OBJLoader().parse(new TextDecoder().decode(data));
    };
    return { THREE, OrbitControls: controls.OrbitControls, parse };
  })().catch((error) => {
    if (!logged) {
      logged = true;
      console.error('bk-model-viewer: cannot load the package "three" (an optional peer dependency of @bk2k/ui). With a bundler: install three and import "@bk2k/ui/model-viewer-three.js" once. Without a bundler: map "three" and "three/addons/" in the import map of the page.', error);
    }
    throw error;
  });
  return kit;
}
export {
  loadThree,
  setThreeImporters
};
//# sourceMappingURL=three.js.map
