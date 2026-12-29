// node scripts/release.ts first|release|back
//   first    sends one page with only the name of the app, so that the sign-in can be switched on before anything else is there
//   release  runs every check, asks whether the address demands the sign-in, and sends the app
//   back     puts the version before in its place
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

function stop(why: string, code = 1): never {
  console.log(why);
  process.exit(code);
}

function fromEnvironment(name: string): string {
  return process.env[name] || stop(`${name} is missing`);
}

const word = process.argv[2] ?? "";
if (!["first", "release", "back"].includes(word)) stop("use: first, release or back");
const address = fromEnvironment("APP_ADDRESS");
const key = fromEnvironment("CLOUDFLARE_API_TOKEN");
// Another address could demand a sign-in while this app stands open.
if (!URL.canParse(address) || !/^my-training\.[\w-]+\.workers\.dev$/.test(new URL(address).hostname)) {
  stop("APP_ADDRESS is not the address of my-training.");
}

/** Runs wrangler and shows what it says, without the key. */
function wrangler(...args: string[]): string {
  const run = spawnSync("npx", ["--no-install", "wrangler", ...args], { encoding: "utf8" });
  const said = `${run.stdout ?? ""}${run.stderr ?? ""}`.replaceAll(key, "***");
  console.log(said.trimEnd());
  if (run.status !== 0) stop(run.error ? "wrangler did not start" : "wrangler failed", run.status ?? 1);
  return said;
}

function send(...args: string[]): void {
  const version = /Current Version ID: (\S+)/.exec(wrangler("deploy", ...args))?.[1];
  if (!version) stop("wrangler did not name the version it sent");
  console.log(`version ${version}`);
}

/** What a visitor without a sign-in gets at the address of the app. */
async function door(): Promise<"open" | "sign-in" | "other"> {
  try {
    const answer = await fetch(address, { redirect: "manual" });
    if (answer.status === 200) return "open";
    const next = answer.headers.get("location");
    const host = answer.status === 302 && next ? new URL(next, address).hostname : "";
    return host.endsWith(".cloudflareaccess.com") ? "sign-in" : "other";
  } catch {
    return "other";
  }
}

async function first(): Promise<void> {
  if ((await door()) === "sign-in") stop("The sign-in is there already. Nothing was sent.");
  const folder = mkdtempSync(join(tmpdir(), "first-"));
  // Also when stop() ends the program in the middle.
  process.on("exit", () => rmSync(folder, { recursive: true, force: true }));
  writeFileSync(join(folder, "index.html"), '<!doctype html><html lang="en"><title>my-training</title><h1>my-training</h1></html>\n');
  send("--assets", folder);
}

async function release(): Promise<void> {
  const checks = spawnSync("node", ["scripts/check-all.ts"], { encoding: "utf8" });
  console.log(`${checks.stdout ?? ""}${checks.stderr ?? ""}`.trimEnd());
  if (checks.status !== 0) process.exit(1);
  const found = await door();
  if (found === "open") stop("The address is open to everyone. Set up the sign-in first.");
  if (found === "other") stop("The address does not answer with the sign-in.");
  send();
}

if (word === "first") await first();
else if (word === "release") await release();
else wrangler("rollback", "--yes");
