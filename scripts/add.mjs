// Adds shadcn components and refreshes the barrel:   pnpm ui:add dialog select
//
// shadcn 4.23 rewrites the `cn` import to a package literally named "cn" and installs
// it. This runs the CLI, then undoes both and regenerates src/index.ts.
import { execFileSync } from "node:child_process"
import { readdirSync, readFileSync, writeFileSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dirname, "..")
const run = (command, args) =>
  execFileSync(command, args, { cwd: root, stdio: "inherit", shell: process.platform === "win32" })

run("pnpm", ["exec", "shadcn", "add", ...process.argv.slice(2)])

const uiDir = join(root, "src/components/ui")
for (const name of readdirSync(uiDir)) {
  const file = join(uiDir, name)
  const text = readFileSync(file, "utf8")
  const fixed = text.replace(/from ["']cn["']/g, 'from "@/lib/utils"')
  if (fixed !== text) writeFileSync(file, fixed)
}

const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8"))
if (manifest.dependencies?.cn) run("pnpm", ["remove", "cn", "--config.ignore-scripts=true"])

run(process.execPath, [join(root, "scripts/gen-index.mjs")])
