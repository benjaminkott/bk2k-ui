// The tests of logo-set.mjs. Run them with: node --test scripts/logo-set.test.mjs
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("logo-set.mjs", import.meta.url));
const folder = mkdtempSync(join(tmpdir(), "logo-set-"));
after(() => rmSync(folder, { recursive: true, force: true }));

const PATHS = {
  light: "M3 6q0-2 2-2h14q2 0 2 2v8H3Z",
  shadow: "M3 14h6l-3 4Z",
  dark: "M9 12h12v6q0 2-2 2H9Z",
};
const mark = (name, content, viewBox = "0 0 24 24") => {
  const file = join(folder, `${name}.svg`);
  writeFileSync(file, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${content}</svg>`);
  return file;
};
const paths = (ids = Object.keys(PATHS)) => ids.map((id) => `<path id="${id}" d="${PATHS[id] ?? "M1 1h2v2Z"}"/>`).join("");
const good = mark("good", paths());
const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd: folder, encoding: "utf8" });
const options = (out) => ["--name", "Paylark <&> Ö", "--hue", "255", "--out", out];

test("writes the set with hex colours and outlines", () => {
  const out = join(folder, "set");
  execFileSync(process.execPath, [script, good, ...options(out), "--second", "85"]);
  assert.deepEqual(readdirSync(out).sort(), [
    "app-icon.svg", "apple-touch-icon.png", "favicon.ico", "favicon.svg", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "icons.html",
    "logo.svg", "mark-dark.svg", "mark-light.svg", "mark.svg", "wordmark-dark.svg", "wordmark-light.svg",
  ]);
  const read = (file) => readFileSync(join(out, file), "utf8");
  for (const file of readdirSync(out).filter((name) => name.endsWith(".svg"))) assert.doesNotMatch(read(file), /oklch|<text/, file);
  assert.match(read("app-icon.svg"), /<rect [^>]*rx="5.5" fill="#[0-9a-f]{6}"/);
  for (const file of readdirSync(out).filter((name) => name.endsWith(".svg") && name !== "app-icon.svg")) assert.doesNotMatch(read(file), /<rect/, `${file} has no box`);
  assert.match(read("logo.svg"), /prefers-color-scheme:dark/);
  assert.match(read("mark.svg"), /fill="currentColor" fill-opacity="0.5"/);
  assert.match(read("wordmark-light.svg"), /<title>Paylark &#60;&#38;&#62; Ö<\/title>/);
  for (const [file, size] of [["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512], ["icon-maskable-512.png", 512]]) {
    const png = readFileSync(join(out, file));
    assert.equal(png.readUInt32BE(16), size, file);
    assert.equal(png.readUInt32BE(20), size, file);
  }
  const ico = readFileSync(join(out, "favicon.ico"));
  assert.deepEqual([0, 1, 2].map((i) => ico[6 + 16 * i]), [16, 32, 48]);
});

test("uses the colours of the project", () => {
  const out = join(folder, "own");
  const onLight = ["#ffb98f", "#f2793a", "#b8481a"];
  const onDark = ["#ffd0b0", "#ff9a62", "#e0652b"];
  const made = run(good, ...options(out), "--ground", "deep", "--on-light", onLight.join(","), "--on-dark", onDark.join(","));
  assert.equal(made.status, 0, made.stderr);
  const has = (file, colours, expected) => colours.forEach((colour) => assert.equal(readFileSync(join(out, file), "utf8").includes(colour), expected, `${file} ${colour}`));
  for (const file of ["mark-light.svg", "wordmark-light.svg"]) { has(file, onLight, true); has(file, onDark, false); }
  for (const file of ["mark-dark.svg", "wordmark-dark.svg", "app-icon.svg"]) { has(file, onDark, true); has(file, onLight, false); }
  has("logo.svg", [...onLight, ...onDark], true);
});

test("keeps existing files without --force", () => {
  const out = join(folder, "taken");
  assert.equal(run(good, ...options(out)).status, 0);
  writeFileSync(join(out, "logo.svg"), "mine");
  const again = run(good, ...options(out));
  assert.equal(again.status, 1);
  assert.match(again.stderr, /--force/);
  assert.equal(readFileSync(join(out, "logo.svg"), "utf8"), "mine");
  assert.equal(run(good, ...options(out), "--force").status, 0);
  assert.notEqual(readFileSync(join(out, "logo.svg"), "utf8"), "mine");
});

test("stops with a message for a wrong input", () => {
  const out = join(folder, "none");
  const cases = [
    [[join(folder, "absent.svg"), ...options(out)], /Cannot read/],
    [[mark("broken", "<path"), ...options(out)], /not a valid SVG/],
    [[mark("box", paths(), "0 0 32 32"), ...options(out)], /viewBox/],
    [[mark("two", paths(["light", "dark"])), ...options(out)], /exactly three/],
    [[mark("names", paths(["light", "dark", "fold"])), ...options(out)], /exactly three/],
    [[mark("extra", `${paths()}<rect width="2" height="2"/>`), ...options(out)], /exactly three/],
    [[mark("moved", `<g transform="scale(2)">${paths()}</g>`), ...options(out)], /transform/],
    [[mark("empty", paths().replace(PATHS.dark, "")), ...options(out)], /"dark" is empty/],
    [[good, "--hue", "255", "--out", out], /--name is missing/],
    [[good, "--name", "x", "--hue", "400", "--out", out], /--hue must be/],
    [[good, ...options(out), "--ground", "dim"], /--ground must be/],
    [[good, ...options(out), "--on-light", "#fff,#000"], /--on-light must be/],
    [[good, "--name", "漢", "--hue", "1", "--out", out], /no glyph/],
  ];
  for (const [args, message] of cases) {
    const result = run(...args);
    assert.equal(result.status, 1, String(message));
    assert.match(result.stderr, message);
  }
  assert.throws(() => readdirSync(out), "no case writes a file");
});
