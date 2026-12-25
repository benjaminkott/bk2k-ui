import type * as Three from "three";
import type { OrbitControls } from "three/addons/controls/OrbitControls.js";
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
/**
 * Sets the functions that load three and its addons (`model-viewer-three.ts` gives imports that a
 * bundler sees). Without an argument, the viewer goes back to the bare names of the import map.
 */
export declare function setThreeImporters(next?: ThreeImporters): void;
/** Loads three once for all viewers. The promise rejects when the page cannot load three; the console says it once. */
export declare function loadThree(): Promise<ThreeKit>;
//# sourceMappingURL=three.d.ts.map