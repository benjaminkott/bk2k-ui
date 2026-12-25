import type * as Three from "three";
type ThreeNS = typeof Three;
/** The options of `parseThreeMF`. */
export interface ThreeMFOptions {
    /** Stops the parser between two slices. The promise then rejects with the reason of the signal. */
    signal?: AbortSignal;
    /** The longest time of one slice in milliseconds (default 25). */
    budget?: number;
}
/**
 * Parses a 3MF file into a `Group` of meshes, in slices that do not block the main thread.
 *
 * The result matches ThreeMFLoader in what `bk-model-viewer` uses:
 * - one mesh for each build item, each mesh object of its components and each property group;
 *   the transforms of the item and the components are the matrix of the mesh (not baked into the
 *   geometry; `matrixAutoUpdate` is false, so a shear stays exact);
 * - a mesh without properties: an indexed geometry and a `MeshPhongMaterial` with the name
 *   `Loader.DEFAULT_MATERIAL_NAME`;
 * - a base material: a material with the name and the `displaycolor` of the base (sRGB), shared by
 *   the meshes that use it; a colour group: vertex colours (`vertexColors: true`); a texture group:
 *   a texture (`map`). These geometries have no index, as in ThreeMFLoader;
 * - no normals: the caller computes them.
 *
 * It reads the production extension (`p:path` of a component or an item: an object in another
 * model part, with its own ids). Beam lattices, implicit functions and the slice extension are not
 * read. The promise rejects with an Error for a broken zip or a package without a model, and with
 * the reason of `signal` when it aborts.
 */
export declare function parseThreeMF(THREE: ThreeNS, data: ArrayBuffer, options?: ThreeMFOptions): Promise<Three.Group>;
export {};
//# sourceMappingURL=three-mf.d.ts.map