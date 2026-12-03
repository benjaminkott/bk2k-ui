// The component tests (Vitest in headless Chromium), all or only the ones a change touches.
//
//   node scripts/test.mjs                  all test files
//   node scripts/test.mjs --changed[=<ref>]  the test files the change since HEAD (or <ref>) touches
//                                          (scripts/affected.mjs); none touched: no run
//
// Other arguments go to Vitest. The run takes the check lock (scripts/lock.mjs).
import { spawn } from "node:child_process";
import { affectedTestFiles, changedFiles } from "./affected.mjs";
import { lockChecks } from "./lock.mjs";

const argv = process.argv.slice(2);
const changed = argv.find((a) => a === "--changed" || a.startsWith("--changed="));
const rest = argv.filter((a) => a !== changed);
let files = [];
if (changed) {
  const ref = changed.includes("=") ? changed.slice(10) : "HEAD";
  const touched = affectedTestFiles(changedFiles(ref), ref);
  if (touched === null) console.log("--changed: a shared file changed, all test files");
  else if (touched.length === 0) {
    console.log("✓ no test file touched");
    process.exit(0);
  } else {
    console.log(`--changed: ${touched.length} touched test files`);
    files = touched;
  }
}
// A run of some test files is quick: it comes before a long run in the queue.
await lockChecks(`tests ${argv.join(" ")}`.trim(), { quick: files.length > 0 || rest.some((a) => !a.startsWith("-")) });
const child = spawn("npm", ["test", "--silent", "--", ...files, ...rest], { stdio: "inherit" });
child.on("close", (code) => process.exit(code ?? 1));
