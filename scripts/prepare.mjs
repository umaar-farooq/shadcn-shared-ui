// Runs on `pnpm install`. Builds dist/ when the dev toolchain is present (a checkout of
// this repo, or an install from a git URL) and does nothing in a plain registry install.
import { existsSync } from "node:fs"
import { join } from "node:path"
import { execFileSync } from "node:child_process"

const root = join(import.meta.dirname, "..")
if (existsSync(join(root, "node_modules/.bin/tsc"))) {
  execFileSync(process.execPath, [join(root, "scripts/build.mjs")], { stdio: "inherit" })
}
