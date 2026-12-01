// One check run at a time on the machine. The tests and the browser checks each use all the
// memory and cores they get: two runs at once (from two sessions, or from two worktrees) make
// both slow and flaky. So a run takes a lock first, and a second run waits for it.
//
// The lock is a directory in the temp directory with the owner in it. A lock whose process is
// gone is stale and is taken over. A child process of the holder (verify → a11y) inherits the
// lock through BK_CHECKS_LOCK and does not wait.
//
//   node scripts/lock.mjs <command> [<args>…]   runs the command with the lock
//   await lockChecks("a11y")                    takes the lock until the process ends
import { spawn } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const LOCK = join(tmpdir(), "bk2k-ui-checks.lock");
const OWNER = join(LOCK, "owner.json");

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
};

/** Waits for the lock and holds it until the process ends. */
export async function lockChecks(what) {
  if (process.env.BK_CHECKS_LOCK && alive(Number(process.env.BK_CHECKS_LOCK))) return;
  const since = Date.now();
  let told = false;
  for (;;) {
    try {
      mkdirSync(LOCK);
      writeFileSync(OWNER, JSON.stringify({ pid: process.pid, what, cwd: process.cwd(), since: new Date().toISOString() }));
      break;
    } catch (e) {
      if (e.code !== "EEXIST") throw e;
    }
    let owner = null;
    try {
      owner = JSON.parse(readFileSync(OWNER, "utf8"));
    } catch {
      // The owner is still writing the file, or it crashed before: a lock without an owner after 10 s is stale.
      if (Date.now() - since > 10000) rmSync(LOCK, { recursive: true, force: true });
    }
    if (owner && !alive(owner.pid)) {
      rmSync(LOCK, { recursive: true, force: true });
      continue;
    }
    if (owner && !told) {
      console.error(`waiting for another check run: ${owner.what} in ${owner.cwd} (pid ${owner.pid}, since ${owner.since})`);
      told = true;
    }
    await new Promise((r) => setTimeout(r, 2000));
  }
  if (told) console.error(`got the lock after ${Math.round((Date.now() - since) / 1000)} s`);
  process.env.BK_CHECKS_LOCK = String(process.pid);
  const release = () => {
    try {
      if (JSON.parse(readFileSync(OWNER, "utf8")).pid === process.pid) rmSync(LOCK, { recursive: true, force: true });
    } catch {}
  };
  process.on("exit", release);
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
    process.on(signal, () => {
      release();
      process.exit(128 + 2);
    });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, ...args] = process.argv.slice(2);
  await lockChecks([cmd, ...args].join(" "));
  const child = spawn(cmd, args, { stdio: "inherit" });
  child.on("close", (code) => process.exit(code ?? 1));
}
