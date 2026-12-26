// Makes a release: a tag that contains the build. When the tag arrives on GitHub, the workflow "Publish"
// (.github/workflows/publish.yml) publishes it on npm and makes its release page.
//
//   node scripts/release.mjs            release the version of package.json
//   node scripts/release.mjs 0.2.0      set that version on main first, then release it
//   node scripts/release.mjs --dry-run  do all steps but the tag and the push
//
// dist/ and custom-elements.json are not in git on main. The release commit has them: it is a
// commit of its own on top of main's HEAD, and only the tag v<version> points to it. main stays
// free of build output. An app installs "@bk2k/ui": "^<version>" from npm.
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const args = process.argv.slice(2);
const dry = args.includes("--dry-run");
const wanted = args.find((a) => !a.startsWith("--"));

const run = (cmd, argv, opts = {}) => execFileSync(cmd, argv, { encoding: "utf8", stdio: ["ignore", "pipe", "inherit"], ...opts }).trim();
const git = (...argv) => run("git", argv);
const show = (cmd, argv) => execFileSync(cmd, argv, { stdio: "inherit" });
const fail = (message) => { console.error(`✗ ${message}`); process.exit(1); };

// 1. Release only what is on origin/main.
if (git("rev-parse", "--abbrev-ref", "HEAD") !== "main") fail("Release from main.");
if (git("status", "--porcelain")) fail("The working tree has changes. Commit them first.");
git("fetch", "--quiet", "--tags", "origin", "main");

// The workflow "Check" ran all tests and all browser checks for this commit on GitHub, without a failure.
const head = git("rev-parse", "HEAD");
if (head !== git("rev-parse", "origin/main")) fail("main is not what origin/main has. Push it, and wait for the workflow Check.");
const [check] = JSON.parse(run("gh", ["run", "list", "--workflow=check.yml", `--commit=${head}`, "--limit=1", "--json=status,conclusion,url"]));
if (check?.conclusion !== "success") fail(`The workflow Check has no successful run for ${head.slice(0, 8)}: ${check ? `${check.conclusion || check.status}, ${check.url}` : "no run"}`);

// 2. The version: the one of package.json, or a new one that goes to main first.
let version = JSON.parse(readFileSync("package.json", "utf8")).version;
// The release page on GitHub gets its notes from the section of the version in CHANGELOG.md.
if (!readFileSync("CHANGELOG.md", "utf8").includes(`\n## ${wanted ?? version}\n`)) fail(`CHANGELOG.md has no section "## ${wanted ?? version}". Write it first.`);
if (wanted && wanted !== version) {
  if (!/^\d+\.\d+\.\d+$/.test(wanted)) fail(`"${wanted}" is not a version (x.y.z).`);
  if (dry) console.log(`· dry run: package.json stays at ${version}; the run checks ${wanted}`);
  else {
    show("npm", ["version", wanted, "--no-git-tag-version"]);
    git("commit", "--quiet", "-am", `Release v${wanted}`);
  }
  version = wanted;
}
const tag = `v${version}`;
if (git("tag", "--list", tag)) fail(`The tag ${tag} exists. Give a new version: node scripts/release.mjs x.y.z`);
if (!dry) git("push", "--quiet", "origin", "main");
if (!dry && git("rev-parse", "HEAD") !== git("rev-parse", "origin/main")) fail("main is not what origin/main has. Pull or push first.");

// 3. Build this state. GitHub tested it, and the version is the only change since then.
show("npm", ["run", "build"]);

// 4. The release commit: HEAD's tree plus the build, made in an index of its own.
const dir = mkdtempSync(join(tmpdir(), "bk-release-"));
const env = { ...process.env, GIT_INDEX_FILE: join(dir, "index") };
const staged = (...argv) => run("git", argv, { env });
let commit;
try {
  staged("read-tree", "HEAD");
  staged("add", "--force", "dist", "custom-elements.json");
  commit = staged("commit-tree", staged("write-tree"), "-p", "HEAD", "-m", `Release ${tag} (with the build)`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}

// 5. Every file that package.json exports is in the release.
const files = new Set(git("ls-tree", "-r", "--name-only", commit).split("\n"));
const targets = [];
const collect = (value) => (typeof value === "string" ? targets.push(value) : Object.values(value).forEach(collect));
collect(JSON.parse(readFileSync("package.json", "utf8")).exports);
const missing = targets.map((t) => t.replace(/^\.\//, "")).filter((t) => (t.includes("*")
  ? ![...files].some((f) => new RegExp(`^${t.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace("*", ".+")}$`).test(f))
  : !files.has(t)));
if (missing.length) fail(`The release lacks: ${missing.join(", ")}`);

if (dry) {
  console.log(`✓ dry run: ${tag} would be ${commit} (${files.size} files, ${[...files].filter((f) => f.startsWith("dist/")).length} of them in dist/)`);
  process.exit(0);
}

// 6. Tag it and publish the tag.
git("tag", "--annotate", tag, commit, "-m", `Release ${tag}`);
git("push", "--quiet", "origin", tag);
console.log(`✓ ${tag} is released. The workflow "Publish" puts it on npm and makes the release page:\n  https://github.com/benjaminkott/bk2k-ui/actions/workflows/publish.yml\nInstall it with:\n  "@bk2k/ui": "^${version}"`);
