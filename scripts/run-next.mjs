// Runs the Next.js CLI. On Windows, Smart App Control blocks Next's native compiler on this laptop,
// so we point Next at its WebAssembly compiler instead. Everywhere else (e.g. Cloudflare's build servers) Next runs as normal.
import { spawn } from "node:child_process";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
if (process.platform === "win32" && !process.env.NEXT_TEST_WASM_DIR) {
  process.env.NEXT_TEST_WASM_DIR = path.dirname(require.resolve("@next/swc-wasm-nodejs/package.json"));
}
const bin = require.resolve("next/dist/bin/next");
spawn(process.execPath, [bin, ...process.argv.slice(2)], { stdio: "inherit", env: process.env }).on("exit", (code) => process.exit(code ?? 0));
