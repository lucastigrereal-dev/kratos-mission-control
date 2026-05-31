import { execSync, spawnSync } from "node:child_process";

const LINTABLE_EXT = /\.(?:[cm]?js|jsx|ts|tsx)$/i;

function safeExec(command) {
  try {
    return execSync(command, { encoding: "utf8" }).trim();
  } catch {
    return "";
  }
}

function toLines(text) {
  if (!text) return [];
  return text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

const trackedChanged = toLines(safeExec("git diff --name-only --diff-filter=ACMR HEAD"));
const untracked = toLines(safeExec("git ls-files --others --exclude-standard"));

const uniqueCandidates = [...new Set([...trackedChanged, ...untracked])];
const lintTargets = uniqueCandidates.filter((filePath) => LINTABLE_EXT.test(filePath));

if (lintTargets.length === 0) {
  console.log("No changed JS/TS files to lint.");
  process.exit(0);
}

console.log(`Linting ${lintTargets.length} changed file(s)...`);

const args = [
  "eslint",
  ...lintTargets,
  "--cache",
  "--cache-strategy",
  "content",
  "--cache-location",
  ".eslintcache/",
];

const result = spawnSync("bunx", args, { stdio: "inherit", shell: true });
process.exit(result.status ?? 1);
