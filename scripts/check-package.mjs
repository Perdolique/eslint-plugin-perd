import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const npmCache = join(tmpdir(), "eslint-plugin-perd-npm-cache");
const environment = {
  ...process.env,
  npm_config_cache: npmCache,
};
const pnpm = process.platform === "win32" ? "pnpm.cmd" : "pnpm";

execFileSync(pnpm, ["exec", "publint"], {
  env: environment,
  stdio: "inherit",
});
execFileSync(pnpm, ["exec", "attw", "--pack", ".", "--profile", "esm-only"], {
  env: environment,
  stdio: "inherit",
});

const output = execFileSync("npm", ["pack", "--dry-run", "--json"], {
  encoding: "utf8",
  env: environment,
});
const [packResult] = JSON.parse(output);
const files = packResult.files.map(({ path }) => path).sort();

assert.deepEqual(files, [
  "LICENSE",
  "README.md",
  "dist/index.d.ts",
  "dist/index.d.ts.map",
  "dist/index.js",
  "dist/index.js.map",
  "dist/rules/no-complex-v-if.d.ts",
  "dist/rules/no-complex-v-if.d.ts.map",
  "dist/rules/no-complex-v-if.js",
  "dist/rules/no-complex-v-if.js.map",
  "docs/rules/no-complex-v-if.md",
  "package.json",
]);
