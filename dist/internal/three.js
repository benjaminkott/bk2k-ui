/** A run-time import of a bare name: the bundler of the library and of an app leaves it alone. */
const bare = (name) => () => import(/* @vite-ignore */ name);
const byName = {
    three: bare("three"),
    controls: bare("three/addons/controls/OrbitControls.js"),
    stl: bare("three/addons/loaders/STLLoader.js"),
    "3mf": bare("three/addons/loaders/3MFLoader.js"),
    obj: bare("three/addons/loaders/OBJLoader.js"),
};
let importers = byName;
let kit;
let logged = false;
/**
 * Sets the functions that load three and its addons (`model-viewer-three.ts` gives imports that a
 * bundler sees). Without an argument, the viewer goes back to the bare names of the import map.
 */
export function setThreeImporters(next) {
    importers = next ?? byName;
    kit = undefined;
    logged = false;
}
/** Loads three once for all viewers. The promise rejects when the page cannot load three; the console says it once. */
export function loadThree() {
    kit ??= (async () => {
        const [THREE, controls] = (await Promise.all([importers.three(), importers.controls()]));
        const parse = async (type, data) => {
            const mod = (await importers[type]());
            if (type === "stl")
                return new mod.STLLoader().parse(data);
            if (type === "3mf")
                return new mod.ThreeMFLoader().parse(data);
            return new mod.OBJLoader().parse(new TextDecoder().decode(data));
        };
        return { THREE, OrbitControls: controls.OrbitControls, parse };
    })().catch((error) => {
        if (!logged) {
            logged = true;
            console.error("bk-model-viewer: cannot load the package \"three\" (an optional peer dependency of @bk2k/ui). " +
                "With a bundler: install three and import \"@bk2k/ui/model-viewer-three.js\" once. " +
                "Without a bundler: map \"three\" and \"three/addons/\" in the import map of the page.", error);
        }
        throw error;
    });
    return kit;
}
//# sourceMappingURL=three.js.map