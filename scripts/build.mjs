// Builds dist/: compiled ESM + .d.ts (tsc), "@/..." imports rewritten to relative
// paths (tsc-alias), and the stylesheets copied next to the compiled components so the
// relative @source in globals.css keeps pointing at them.
import { execFileSync } from "node:child_process"
import { cpSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs"
import { join } from "node:path"

const root = join(import.meta.dirname, "..")
const run = (command, args) =>
  execFileSync(command, args, { cwd: root, stdio: "inherit", shell: process.platform === "win32" })

rmSync(join(root, "dist"), { recursive: true, force: true })
run("tsc", ["-p", "tsconfig.build.json"])
run("tsc-alias", ["-p", "tsconfig.build.json"])
cpSync(join(root, "src/styles"), join(root, "dist/styles"), { recursive: true })

// Guard against the two things that silently break consumers.
const problems = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name)
    if (statSync(file).isDirectory()) walk(file)
    else if (file.endsWith(".js") || file.endsWith(".d.ts")) {
      const text = readFileSync(file, "utf8")
      if (/from\s+["']@\//.test(text)) problems.push(`${file}: unresolved "@/" import`)
    }
  }
}
walk(join(root, "dist"))
const srcClient = readdirSync(join(root, "src/components/ui")).filter((f) =>
  readFileSync(join(root, "src/components/ui", f), "utf8").startsWith('"use client"')
)
for (const f of srcClient) {
  const out = join(root, "dist/components/ui", f.replace(/\.tsx?$/, ".js"))
  if (!readFileSync(out, "utf8").startsWith('"use client"')) problems.push(`${out}: lost "use client"`)
}
if (problems.length) {
  console.error(problems.join("\n"))
  process.exit(1)
}
console.log(`built dist/ (${srcClient.length} client components)`)
