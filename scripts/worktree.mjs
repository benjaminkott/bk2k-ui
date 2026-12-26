// Temporary worktrees for parallel work (AGENTS.md, "Parallel work").
//
//   node scripts/worktree.mjs new <name>            a worktree on the local branch wt/<name>, from main
//   node scripts/worktree.mjs merge <name> "<msg>"  one commit on main with the whole task, then remove
//   node scripts/worktree.mjs remove <name>         remove the worktree and its branch without a merge
//   node scripts/worktree.mjs list                  the worktrees of the repository
//
// A worktree lies beside the repository (../bk2k-ui-wt/<name>) and uses its node_modules through a link. Its branch
// stays local: the script never pushes, and nobody opens a pull request. `merge` puts the task on main as one commit
// (a squash) after `make check` passed on it, so the owner can judge each task by itself, and removes the worktree
// and the branch.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, symlinkSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const base = resolve(root, "..", "bk2k-ui-wt");
const git = (args, cwd = root) => execFileSync("git", args, { cwd, encoding: "utf8" }).trim();
const fail = (message) => { console.error(`✗ ${message}`); process.exit(1); };
const [command, name, message] = process.argv.slice(2);
const valid = (n) => /^[a-z0-9][a-z0-9-]*$/.test(n ?? "") || fail(`give a name in kebab-case: node scripts/worktree.mjs ${command} <name>`);
const dir = (n) => join(base, n);
const branch = (n) => `wt/${n}`;

if (command === "new") {
  valid(name);
  if (existsSync(dir(name))) fail(`${dir(name)} exists`);
  mkdirSync(base, { recursive: true });
  git(["worktree", "add", "-b", branch(name), dir(name), "main"]);
  symlinkSync(join(root, "node_modules"), join(dir(name), "node_modules"), "dir");
  // The link is not part of the work: git of the worktree ignores it.
  const exclude = join(git(["rev-parse", "--git-common-dir"]), "info", "exclude");
  execFileSync("sh", ["-c", `grep -qx node_modules "${exclude}" 2>/dev/null || echo node_modules >> "${exclude}"`]);
  console.log(`✓ ${dir(name)} on ${branch(name)} (from main ${git(["rev-parse", "--short", "main"])})`);
} else if (command === "merge") {
  valid(name);
  if (!message) fail(`give the commit message: node scripts/worktree.mjs merge ${name} "<message>"`);
  if (git(["rev-parse", "--abbrev-ref", "HEAD"]) !== "main") fail("merge from the main checkout, on main");
  if (git(["status", "--porcelain"], dir(name))) fail(`${dir(name)} has uncommitted changes: commit them on ${branch(name)} first`);
  // The task on top of the current main, so the squash holds only its own change.
  try {
    git(["rebase", "main"], dir(name));
  } catch {
    fail(`the rebase of ${branch(name)} onto main has conflicts: resolve them in ${dir(name)} (git rebase --continue), then merge again`);
  }
  if (git(["rev-list", "--count", `main..${branch(name)}`]) === "0") fail(`${branch(name)} has no commits beyond main`);
  try {
    git(["merge", "--squash", branch(name)]);
  } catch {
    fail("the squash does not apply to the main checkout (uncommitted changes in the same files?): commit or stash them first");
  }
  // The squash is uncommitted now, so a failure of `make check` (types, generated parts) stops here. GitHub runs the tests after the push.
  try {
    execFileSync("make", ["check"], { cwd: root, stdio: "inherit" });
  } catch {
    fail(`make check fails on main with ${branch(name)}: the change stays uncommitted in the main checkout. Fix it, or undo it with git reset --hard and send the task back`);
  }
  git(["commit", "--quiet", "-m", message]);
  console.log(`✓ ${branch(name)} is on main: ${git(["log", "--oneline", "-1"])}`);
  git(["worktree", "remove", "--force", dir(name)]);
  git(["branch", "-D", branch(name)]);
  console.log(`✓ removed ${dir(name)} and ${branch(name)}`);
} else if (command === "remove") {
  valid(name);
  if (existsSync(dir(name))) git(["worktree", "remove", "--force", dir(name)]);
  try { git(["branch", "-D", branch(name)]); } catch { /* no branch */ }
  console.log(`✓ removed ${dir(name)} and ${branch(name)}`);
} else if (command === "list") {
  console.log(git(["worktree", "list"]));
} else {
  fail("usage: node scripts/worktree.mjs new|merge|remove|list <name> [\"<message>\"]");
}
