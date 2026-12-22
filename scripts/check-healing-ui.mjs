// So số liệu code trong case study Healing UI với repo healing-ui (repo khác, nên chạy ở máy hoặc theo lịch, không chạy trên CI).
//   npm run check:healing-ui                 (repo healing-ui nằm cạnh repo này: ../healing-ui)
//   HEALING_UI_DIR=/duong/dan npm run check:healing-ui
// Đếm: component Stable có trang docs (như trang chủ healing-ui), component Figma đã xếp đợt sang code
// (docs/figma-map.md, cột Đợt khác "Không"), số file collection và số biến trong tokens/*.json.
// Lệch thì báo dòng cần sửa trong content/projects/healing-ui/body-{vi,en}.mdx và thoát mã 1.
// Ảnh thẻ Lab: alt ghi số Stable thấy trong ảnh; lệch từ 10% so với repo thì báo chụp lại (npm run lab:thumb).
// Không đòi khớp từng số, để khỏi phải thay ảnh mỗi tuần.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"

const dir = path.resolve(process.env.HEALING_UI_DIR ?? "../healing-ui")
if (!existsSync(path.join(dir, "docs/figma-map.md"))) {
  console.error(`Không thấy repo healing-ui ở ${dir}. Clone repo rồi đặt HEALING_UI_DIR.`)
  process.exit(1)
}

// Cùng cách đếm với trang chủ healing-ui (src/app/page.tsx): component nhóm "components" có trang docs
// (src/lib/generated/components.ts, hasPage) và cột Trạng thái trong docs/figma-map.md là Stable.
// Bản cũ đọc label trong src/lib/site.ts; từ 12/2026 healing-ui sinh danh sách component từ bảng mapping.
const map = readFileSync(path.join(dir, "docs/figma-map.md"), "utf8")
const status = new Map()
let planned = 0
for (const line of map.split("\n")) {
  if (!line.startsWith("| ")) continue
  const cells = line.split("|").map((c) => c.trim())
  const [, wave, name, , , , , , state] = cells
  if (!name || !/^(Planned|Aligned|Stable)$/.test(state ?? "")) continue
  status.set(name.replace(/^\./, ""), state)
  if (wave !== "Không") planned++
}
const generated = readFileSync(path.join(dir, "src/lib/generated/components.ts"), "utf8")
const list = JSON.parse(generated.slice(generated.indexOf("= [", generated.indexOf("COMPONENTS")) + 2, generated.lastIndexOf("]") + 1))
const stable = list.filter((c) => c.group === "components" && c.hasPage && status.get(c.name) === "Stable").length

const tokenFiles = readdirSync(path.join(dir, "tokens")).filter((f) => f.endsWith(".json"))
let variables = 0
const walk = (o) => {
  if (!o || typeof o !== "object") return
  if ("$value" in o) return void variables++
  for (const [k, v] of Object.entries(o)) if (!k.startsWith("$")) walk(v)
}
for (const f of tokenFiles) walk(JSON.parse(readFileSync(path.join(dir, "tokens", f), "utf8")))

const actual = { stable, planned, collections: tokenFiles.length, variables }
const num = (s) => Number(s.replace(/[.,]/g, ""))
const checks = [
  ["vi", /(\d+) collection, ([\d.]+) biến/, ["collections", "variables"]],
  ["vi", /(\d+) component Figma đã lên kế hoạch/, ["planned"]],
  ["vi", /(\d+) component đã Stable/, ["stable"]],
  ["en", /(\d+) collections, ([\d,]+) variables/, ["collections", "variables"]],
  ["en", /(\d+) Figma components are planned/, ["planned"]],
  ["en", /(\d+) components are Stable/, ["stable"]],
]

let bad = 0
console.log(`healing-ui (${dir}): ${stable} component Stable, ${planned} component Figma đã lên kế hoạch, ${tokenFiles.length} collection, ${variables} biến`)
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

const LAB = "content/lab/healing-ui/index.yaml"
const lab = readFileSync(LAB, "utf8")
for (const re of [/(\d+) component Stable/, /(\d+) Stable components/]) {
  const m = lab.match(re)
  if (!m) {
    console.error(`${LAB}: alt ảnh thẻ không có câu khớp ${re}`)
    bad++
  } else if (Math.abs(stable - num(m[1])) >= num(m[1]) * 0.1) {
    console.error(`${LAB}: ảnh thẻ còn "${m[0]}", repo đang có ${stable}. Chụp lại: npm run lab:thumb`)
    bad++
  }
}
if (bad) process.exit(1)
console.log("OK: số liệu case study Healing UI và ảnh thẻ Lab khớp repo healing-ui.")
