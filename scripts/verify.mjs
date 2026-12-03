// All checks before a commit, one after the other, with one short result line each.
//
//   node scripts/verify.mjs            typecheck, the touched tests, build, then the browser checks
//                                      on the stories the uncommitted change touches (--changed)
//   node scripts/verify.mjs --all      all tests, the browser checks on all stories
//   node scripts/verify.mjs --changed=<ref>     the change since a commit (visual compares with it)
//   node scripts/verify.mjs --only=a11y,states   some checks only
//
// The checks run one after the other: each one uses several browser pages already, and two at
// once only fight for the memory. For the same reason a second run (another session) waits. The full output of each check is in .run/verify/<check>.log.
import { spawn } from "node:child_process";
import { createWriteStream, mkdirSync, readFileSync } from "node:fs";
import { lockChecks } from "./lock.mjs";

const argv = process.argv.slice(2);
const since = argv.find((a) => a.startsWith("--changed="));
const scope = argv.includes("--all") ? [] : [since ?? "--changed"];
const only = argv.find((a) => a.startsWith("--only="))?.slice(7).split(",");
const CHECKS = [
  ["typecheck", "npm", ["run", "--silent", "typecheck"]],
  ["test", "node", ["scripts/test.mjs", ...scope]],
  ["build", "npm", ["run", "--silent", "build"]],
  ["a11y", "node", ["scripts/a11y.mjs", ...scope]],
  ["controls", "node", ["scripts/controls.mjs", ...scope]],
  ["states", "node", ["scripts/states.mjs", ...scope]],
  ["bars", "node", ["scripts/bars.mjs", ...scope]],
  ["spacing", "node", ["scripts/spacing.mjs", ...scope]],
  // On all components: a change in a shared module reaches every component, and the run is short.
  ["ssr", "node", ["scripts/ssr.mjs"]],
  ["visual", "node", ["scripts/visual.mjs", ...scope, ...(since ? [`--base=${since.slice(10)}`] : [])]],
].filter(([name]) => !only || only.includes(name));

// One check run at a time on the machine (scripts/lock.mjs); the checks below inherit the lock.
await lockChecks(`make verify ${argv.join(" ")}`.trim());

const LIMIT = 15 * 60000;
mkdirSync(".run/verify", { recursive: true });
let failed = 0;
for (const [name, cmd, args] of CHECKS) {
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
  const last = lines.findLast((l) => /^[✓✗~]|violation|problem|controls|screenshots|passed|failed|error/i.test(l)) ?? lines.at(-1) ?? "";
  const secs = ((Date.now() - start) / 1000).toFixed(0).padStart(4);
  console.log(`${code ? "✗" : "✓"} ${name.padEnd(9)} ${secs}s  ${last.trim().slice(0, 140)}`);
  if (code) failed++;
}
console.log(failed ? `\n✗ ${failed} check(s) failed: read .run/verify/<check>.log` : "\n✓ all checks passed");
console.log("visual: look at every changed screenshot in .run/visual/index.html");
process.exit(failed ? 1 : 0);
