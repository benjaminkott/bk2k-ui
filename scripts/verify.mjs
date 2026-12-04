// All checks before a commit, one after the other, with one short result line each.
//
//   node scripts/verify.mjs            typecheck, the touched tests, build, then the browser checks
//                                      on the stories the uncommitted change touches (--changed)
//   node scripts/verify.mjs --all      all tests, the browser checks on all stories
//   node scripts/verify.mjs --changed=<ref>     the change since a commit
//   node scripts/verify.mjs --only=a11y,states   some checks only
//   node scripts/verify.mjs --no-cache           the browser checks open every story again
//
// The visual check is not part of the run: it fails only on a story that does not render, and a11y and
// spacing render every story too. Run `make visual` to look at the changes.
//
// The browser checks keep the result of each story in a cache, under the fingerprint of its code
// (scripts/storybook.mjs, scripts/fingerprint.mjs): a story that did not change since an earlier run is not
// opened again. `--no-cache` checks every story again.
//
// The checks run one after the other: each one uses several browser pages already, and two at
// once only fight for the memory. For the same reason a second run (another session) waits.
// Between two checks, the run gives the lock to waiting quick runs (`make check`, scripts/lock.mjs).
// The full output of each check is in .run/verify/<check>.log.
//
// Sessions share the working tree. When a run finds that the last run checked the same state (the
// same commit, the same uncommitted change, the same arguments), it prints that result again and
// does not run the checks. A run whose state changed while it ran leaves no such result.
import { execFileSync, spawn } from "node:child_process";
import { createHash } from "node:crypto";
import { createWriteStream, existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { lockChecks, yieldChecks } from "./lock.mjs";

const argv = process.argv.slice(2);
const since = argv.find((a) => a.startsWith("--changed="));
const scope = argv.includes("--all") ? [] : [since ?? "--changed"];
/** The arguments of the browser checks: the scope, and `--no-cache` to check every story again. */
const stories = [...scope, ...(argv.includes("--no-cache") ? ["--no-cache"] : [])];
const only = argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const CHECKS = [
  ["typecheck", "npm", ["run", "--silent", "typecheck"]],
  ["test", "node", ["scripts/test.mjs", ...scope]],
  ["build", "npm", ["run", "--silent", "build"]],
  ["a11y", "node", ["scripts/a11y.mjs", ...stories]],
  ["controls", "node", ["scripts/controls.mjs", ...stories]],
  ["states", "node", ["scripts/states.mjs", ...stories]],
  ["bars", "node", ["scripts/bars.mjs", ...stories]],
  ["spacing", "node", ["scripts/spacing.mjs", ...stories]],
  // On all components: a change in a shared module reaches every component, and the run is short.
  ["ssr", "node", ["scripts/ssr.mjs"]],
].filter(([name]) => !only || only.includes(name));

// One check run at a time on the machine (scripts/lock.mjs); the checks below inherit the lock.
await lockChecks(`make verify ${argv.join(" ")}`.trim());

/** The state that the run checks: the arguments, the commit, the uncommitted change and the new files. */
function fingerprint() {
  const git = (...args) => execFileSync("git", args, { maxBuffer: 1 << 30 });
  const hash = createHash("sha256").update(JSON.stringify(argv)).update(git("rev-parse", "HEAD")).update(git("diff", "HEAD", "--binary"));
  for (const file of git("ls-files", "--others", "--exclude-standard", "-z").toString().split("\0").filter(Boolean)) {
    hash.update(file).update(existsSync(file) ? readFileSync(file) : "");
  }
  return hash.digest("hex");
}

const RESULT = ".run/verify/result.json";
const state = fingerprint();
mkdirSync(".run/verify", { recursive: true });
const last = existsSync(RESULT) ? JSON.parse(readFileSync(RESULT, "utf8")) : null;
if (last?.state === state) {
  console.log(`= the run of ${last.finished} checked the same state (commit, change, arguments):\n`);
  console.log(last.output);
  process.exit(last.code);
}

const LIMIT = 15 * 60000;
const output = [];
const print = (line) => {
  console.log(line);
  output.push(line);
};
// The browser checks need the Storybook of the working tree. Its build (about a minute) runs while the
// typecheck, the tests and the package build run; the first browser check waits for it.
const BROWSER = ["a11y", "controls", "states", "bars", "spacing"];
let storybook = null;
if (CHECKS.some(([name]) => BROWSER.includes(name))) {
  const out = createWriteStream(".run/verify/storybook.log");
  const child = spawn("node", ["scripts/storybook.mjs", "--build"], { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_NO_WARNINGS: "1" } });
  child.stdout.pipe(out);
  child.stderr.pipe(out);
  // A failed build is no failed check: the first browser check builds again and reports the error.
  storybook = new Promise((done) => child.on("close", () => out.end(done)));
}

let failed = 0;
for (const [i, [name, cmd, args]] of CHECKS.entries()) {
  if (i > 0) await yieldChecks();
  if (BROWSER.includes(name)) await storybook;
  const log = `.run/verify/${name}.log`;
  const start = Date.now();
  const code = await new Promise((done) => {
    const out = createWriteStream(log);
    const child = spawn(cmd, args, { stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NODE_NO_WARNINGS: "1" } });
    child.stdout.pipe(out);
    child.stderr.pipe(out);
    // A check that hangs must not hold up the commit for ever.
    const timer = setTimeout(() => { out.write(`\n✗ stopped after ${LIMIT / 60000} min\n`); child.kill("SIGKILL"); }, LIMIT);
    child.on("close", (c) => { clearTimeout(timer); out.end(() => done(c ?? 1)); });
  });
  const lines = readFileSync(log, "utf8").trim().split("\n").filter(Boolean);
  const line = lines.findLast((l) => /^[✓✗~]|violation|problem|controls|screenshots|passed|failed|error/i.test(l)) ?? lines.at(-1) ?? "";
  const secs = ((Date.now() - start) / 1000).toFixed(0).padStart(4);
  print(`${code ? "✗" : "✓"} ${name.padEnd(9)} ${secs}s  ${line.trim().slice(0, 140)}`);
  if (code) failed++;
}
print(failed ? `\n✗ ${failed} check(s) failed: read .run/verify/<check>.log` : "\n✓ all checks passed");
// Only a state that stayed the same for the whole run has a result that another run can use.
if (fingerprint() === state) {
  writeFileSync(RESULT, JSON.stringify({ state, code: failed ? 1 : 0, finished: new Date().toISOString(), output: output.join("\n") }));
}
process.exit(failed ? 1 : 0);
