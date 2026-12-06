// three.js for bk-model-viewer: an optional peer dependency, loaded only when a model viewer needs it.
//
// No module of the library imports three at the top. The element asks `loadThree()` when it shows a
// model. By default the browser resolves the bare names ("three", "three/addons/…") at run time:
// through the import map of a page without a bundler. A bundler does not see these names, so an app
// without three still builds. An app with a bundler imports `@bk2k/ui/model-viewer-three.js` once:
// that module registers imports that the bundler sees, and three becomes a lazy chunk of the app.
// The library reads 3MF files itself (three-mf.ts): ThreeMFLoader blocked the main thread for a
// second and more with the files of a slicer.
import type * as Three from "three";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { parseThreeMF } from "./three-mf.js";

/** The file formats of a model. */
export type ModelType = "stl" | "3mf" | "obj";

/** The modules that the model viewer needs, each a function that loads it. */
export interface ThreeImporters {
  three: () => Promise<unknown>;
  controls: () => Promise<unknown>;
  stl: () => Promise<unknown>;
  /** Not used: the library reads 3MF files itself. The key stays, so older code still compiles. */
  "3mf"?: () => Promise<unknown>;
  obj: () => Promise<unknown>;
}

/** three, the orbit controls and a parser for each file format. */
export interface ThreeKit {
  THREE: typeof Three;
  OrbitControls: typeof OrbitControls;
  /**
   * Parses the bytes of a file: a geometry (STL) or an object of the scene (3MF, OBJ). The signal
   * stops a 3MF file between two slices of its work.
   */
  parse(type: ModelType, data: ArrayBuffer, signal?: AbortSignal): Promise<Three.BufferGeometry | Three.Object3D>;
}

/** A run-time import of a bare name: the bundler of the library and of an app leaves it alone. */
const bare = (name: string) => () => import(/* @vite-ignore */ name);

const byName: ThreeImporters = {
  three: bare("three"),
  controls: bare("three/addons/controls/OrbitControls.js"),
  stl: bare("three/addons/loaders/STLLoader.js"),
  obj: bare("three/addons/loaders/OBJLoader.js"),
};

let importers: ThreeImporters = byName;
let kit: Promise<ThreeKit> | undefined;
let logged = false;

/**
 * Sets the functions that load three and its addons (`model-viewer-three.ts` gives imports that a
 * bundler sees). Without an argument, the viewer goes back to the bare names of the import map.
 */
export function setThreeImporters(next?: ThreeImporters) {
  importers = next ?? byName;
  kit = undefined;
  logged = false;
}

/** Loads three once for all viewers. The promise rejects when the page cannot load three; the console says it once. */
export function loadThree(): Promise<ThreeKit> {
  kit ??= (async () => {
    const [THREE, controls] = (await Promise.all([importers.three(), importers.controls()])) as [typeof Three, { OrbitControls: typeof OrbitControls }];
    const parse = async (type: ModelType, data: ArrayBuffer, signal?: AbortSignal) => {
      if (type === "3mf") return parseThreeMF(THREE, data, { signal });
      const mod = (await importers[type]()) as Record<string, new () => { parse(data: ArrayBuffer | string): Three.BufferGeometry | Three.Object3D }>;
      if (type === "stl") return new mod.STLLoader().parse(data);
      return new mod.OBJLoader().parse(new TextDecoder().decode(data));
    };
    return { THREE, OrbitControls: controls.OrbitControls, parse };
  })().catch((error) => {
    if (!logged) {
      logged = true;
      console.error(
        "bk-model-viewer: cannot load the package \"three\" (an optional peer dependency of @bk2k/ui). " +
        "With a bundler: install three and import \"@bk2k/ui/model-viewer-three.js\" once. " +
        "Without a bundler: map \"three\" and \"three/addons/\" in the import map of the page.",
        error,
      );
    }
    throw error;
  });
  return kit;
}
