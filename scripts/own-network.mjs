// Runs a command in a network of its own, without a connection to other machines, and ends with the exit code of the command.
//
//   node scripts/own-network.mjs <command> [<args>…]
//
// Chromium stops all its requests, also those to localhost, when a network interface of the machine comes or goes
// (ERR_NETWORK_CHANGED). Docker adds and removes an interface for each container. So a test run failed with "Failed to
// import test file" when another project started a container. In a network of its own, the browser does not see this.
// The network needs `unshare` (Linux) and the permission to use it. Without them, the command runs in the normal network.
import { spawn, spawnSync } from "node:child_process";

const argv = process.argv.slice(2);
// `-r` gives the permission to set up the interfaces. The files of the command still belong to the user.
// With the loopback interface only, `navigator.onLine` is false. So the network also has an interface that leads nowhere.
const setup = "ip link set lo up && ip link add net0 type dummy && ip addr add 192.0.2.1/24 dev net0 && ip link set net0 up";
const own = ["-rn", "sh", "-c", `${setup} && exec "$@"`, "sh"];
const possible = process.platform === "linux" && spawnSync("unshare", [...own, "true"], { stdio: "ignore" }).status === 0;
const child = possible ? spawn("unshare", [...own, ...argv], { stdio: "inherit" }) : spawn(argv[0], argv.slice(1), { stdio: "inherit" });
child.on("error", (e) => { console.error(`✗ ${argv[0]}: ${e.message}`); process.exit(1); });
child.on("close", (code) => process.exit(code ?? 1));
