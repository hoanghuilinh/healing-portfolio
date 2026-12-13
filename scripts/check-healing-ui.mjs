// So số liệu code trong case study Healing UI với repo healing-ui (repo riêng tư, nên chạy ở máy, không chạy trên CI).
//   npm run check:healing-ui                 (repo healing-ui nằm cạnh repo này: ../healing-ui)
//   HEALING_UI_DIR=/duong/dan npm run check:healing-ui
// Đếm: component Stable có trang docs (như trang chủ healing-ui), số file collection và số biến trong tokens/*.json.
// Lệch thì báo dòng cần sửa trong content/projects/healing-ui/body-{vi,en}.mdx và thoát mã 1.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

const dir = path.resolve(process.env.HEALING_UI_DIR ?? "../healing-ui")
if (!existsSync(path.join(dir, "docs/figma-map.md"))) {
  console.error(`Không thấy repo healing-ui ở ${dir}. Clone repo rồi đặt HEALING_UI_DIR.`)
  process.exit(1)
}

// Cùng cách đếm với trang chủ healing-ui: component Stable trong figma-map có trang docs trong DOCS_NAV (src/lib/site.ts).
const map = readFileSync(path.join(dir, "docs/figma-map.md"), "utf8")
const docs = new Set([...readFileSync(path.join(dir, "src/lib/site.ts"), "utf8").matchAll(/label: "([^"]+)"/g)].map((m) => m[1]))
const stable = map
  .split("\n")
  .filter((l) => /\|\s*Stable\s*\|\s*[^|]*\|\s*$/.test(l))
  .map((l) => l.split("|")[2].trim())
  .filter((name) => docs.has(name)).length

const tokenFiles = readdirSync(path.join(dir, "tokens")).filter((f) => f.endsWith(".json"))
let variables = 0
const walk = (o) => {
  if (!o || typeof o !== "object") return
  if ("$value" in o) return void variables++
  for (const [k, v] of Object.entries(o)) if (!k.startsWith("$")) walk(v)
}
for (const f of tokenFiles) walk(JSON.parse(readFileSync(path.join(dir, "tokens", f), "utf8")))

const actual = { stable, collections: tokenFiles.length, variables }
const num = (s) => Number(s.replace(/[.,]/g, ""))
const checks = [
  ["vi", /(\d+) collection, ([\d.]+) biến/, ["collections", "variables"]],
  ["vi", /(\d+) component đã Stable/, ["stable"]],
  ["en", /(\d+) collections, ([\d,]+) variables/, ["collections", "variables"]],
  ["en", /(\d+) components are Stable/, ["stable"]],
]

let bad = 0
console.log(`healing-ui (${dir}): ${stable} component Stable, ${tokenFiles.length} collection, ${variables} biến`)
for (const [lang, re, keys] of checks) {
  const file = `content/projects/healing-ui/body-${lang}.mdx`
  const m = readFileSync(file, "utf8").match(re)
  if (!m) {
    console.error(`${file}: không thấy câu khớp ${re}`)
    bad++
    continue
  }
  keys.forEach((k, i) => {
    if (num(m[i + 1]) !== actual[k]) {
      console.error(`${file}: "${m[0]}" lệch, repo đang có ${k} = ${actual[k]}`)
      bad++
    }
  })
}
if (bad) process.exit(1)
console.log("OK: số liệu case study Healing UI khớp repo healing-ui.")
