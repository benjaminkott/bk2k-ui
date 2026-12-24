// One check run at a time on the machine. The tests and the browser checks each use all the
// memory and cores they get: two runs at once (from two sessions, or from two worktrees) make
// both slow and flaky. So a run takes a lock first, and a second run waits for it.
//
// The waiting runs form a queue: each run puts a ticket in the queue directory, and the lock goes
// to the first ticket. A quick run (the touched tests of `make check`, a check with --filter) comes
// before a long one. A long run (`make verify`) gives the lock to waiting quick runs between its
// checks (yieldChecks), so `make check` waits for one check at most, not for a whole verify.
//
// The lock is a directory in the temp directory with the owner in it. A lock or a ticket whose
// process is gone is stale and is removed. A child process of the holder (verify → a11y) inherits
// the lock through BK_CHECKS_LOCK and does not wait.
//
// A check runs with a low priority, and its child processes (the browser, the build) inherit it. So the other
// programs of the machine come first, and the machine stays usable during a run.
//
//   node scripts/lock.mjs <command> [<args>…]   runs the command with the lock
//   await lockChecks("a11y")                    takes the lock until the process ends
//   await lockChecks("tests", { quick: true })  a quick run: it comes before the long runs
//   await yieldChecks()                         the holder lets the waiting quick runs go first
import { spawn } from "node:child_process";
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { constants, getPriority, setPriority, tmpdir } from "node:os";
import { join } from "node:path";

const LOCK = join(tmpdir(), "bk2k-ui-checks.lock");
const OWNER = join(LOCK, "owner.json");
const QUEUE = join(tmpdir(), "bk2k-ui-checks.queue");

// Only ever lower: a user cannot raise the priority of a process again.
if (getPriority() < constants.priority.PRIORITY_BELOW_NORMAL) setPriority(constants.priority.PRIORITY_BELOW_NORMAL);

const alive = (pid) => {
  try {
    process.kill(pid, 0);
    return true;
  } catch (e) {
    return e.code === "EPERM";
  }
};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

let ticket = null;
let holding = false;

/** The live tickets in queue order. Removes the tickets of processes that are gone. */
function queue() {
  let names = [];
  try {
    names = readdirSync(QUEUE);
  } catch {}
  return names
    .filter((name) => {
      const pid = Number(name.split("-")[2]);
      if (alive(pid)) return true;
      rmSync(join(QUEUE, name), { force: true });
      return false;
    })
    .sort();
}

function owner() {
  try {
    return JSON.parse(readFileSync(OWNER, "utf8"));
  } catch {
    return null;
  }
}

function release() {
  if (!holding) return;
  holding = false;
  if (owner()?.pid === process.pid) rmSync(LOCK, { recursive: true, force: true });
}

/** Waits until this run has the first ticket and the lock is free, then takes the lock. */
async function acquire(what) {
  const since = Date.now();
  let told = "";
  let unowned = 0;
  for (;;) {
    const tickets = queue();
    const position = tickets.indexOf(ticket);
    if (position === 0) {
      try {
        mkdirSync(LOCK);
        writeFileSync(OWNER, JSON.stringify({ pid: process.pid, what, cwd: process.cwd(), since: new Date().toISOString() }));
        holding = true;
        break;
      } catch (e) {
        if (e.code !== "EEXIST") throw e;
      }
    }
    const holder = owner();
    if (holder && !alive(holder.pid)) {
      rmSync(LOCK, { recursive: true, force: true });
      continue;
    }
    // The owner is still writing the file, or it crashed before: a lock without an owner after 10 s is stale.
    if (!holder && position === 0 && ++unowned > 5) {
      rmSync(LOCK, { recursive: true, force: true });
      unowned = 0;
    }
    const message = holder ? `waiting for another check run: ${holder.what} in ${holder.cwd} (pid ${holder.pid}, since ${holder.since}); ${position} run(s) before this one` : "";
    if (message && message !== told) {
      console.error(message);
      told = message;
    }
    await sleep(2000);
  }
  if (told) console.error(`got the lock after ${Math.round((Date.now() - since) / 1000)} s`);
}

/** Waits for the lock and holds it until the process ends. A quick run comes before the long runs in the queue. */
export async function lockChecks(what, { quick = false } = {}) {
  if (process.env.BK_CHECKS_LOCK && alive(Number(process.env.BK_CHECKS_LOCK))) return;
  mkdirSync(QUEUE, { recursive: true });
  ticket = `${quick ? 0 : 1}-${String(Date.now()).padStart(15, "0")}-${process.pid}`;
  writeFileSync(join(QUEUE, ticket), what);
  const leave = () => {
    release();
    rmSync(join(QUEUE, ticket), { force: true });
  };
  process.on("exit", leave);
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) {
    process.on(signal, () => {
      leave();
      process.exit(128 + 2);
    });
  }
  await acquire(what);
  process.env.BK_CHECKS_LOCK = String(process.pid);
}

/**
 * Between two checks: if a run waits that comes before this one in the queue (a quick run), the
 * holder gives it the lock and takes the lock back after it. The holder keeps its ticket.
 */
export async function yieldChecks() {
  if (!holding) return;
  if (queue()[0] === ticket) return;
  const what = owner()?.what ?? "check run";
  release();
  console.error("gave the lock to a quick check run");
  await acquire(what);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const [cmd, ...args] = process.argv.slice(2);
  await lockChecks([cmd, ...args].join(" "));
  const child = spawn(cmd, args, { stdio: "inherit" });
  child.on("close", (code) => process.exit(code ?? 1));
}
