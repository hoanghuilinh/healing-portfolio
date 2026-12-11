// Kiểm tra nội dung trước khi build (chạy trong CI, kể cả khi Keystatic commit thẳng vào main):
//   1. Mọi đường dẫn /images/... và /videos/... trong content/ trỏ tới file có thật trong public/
//      (ảnh sai đường dẫn không làm build lỗi: Figure chỉ lấy kích thước mặc định).
//   2. Mọi file MDX biên dịch được (lỗi cú pháp sau khi Keystatic viết lại file).
//   3. Phụ đề video (cues): số, bắt đầu nhỏ hơn kết thúc, theo thứ tự, không chồng nhau.
//   4. Ảnh có chữ thay thế: alt của Figure, Compare, từng ảnh Gallery và label của Video không trống.
//   5. Metrics (trong MDX và `metrics` ở index.yaml) tối đa 3 số liệu.
//   6. Bản VI và EN của một bài có cùng ảnh, video theo cùng thứ tự (bắt bản dịch sót ảnh).
//      Ảnh riêng theo ngôn ngữ: đặt tên đuôi -vi / -en (screen-vi.webp, screen-en.webp) thì coi là một ảnh.
//   7. Bản EN (file *-en.mdx và field `en` trong YAML) không còn chữ tiếng Việt có dấu (quên dịch).
//      Tên riêng tiếng Việt được phép nằm trong VI_NAMES.
// Dùng: npm run check:content [thư mục, mặc định content]
//       npm run check:content:test (chạy với file lỗi mẫu trong scripts/fixtures/content-bad)
import { compile } from "@mdx-js/mdx"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { parse } from "yaml"

const ROOT = process.argv[2] ?? "content"
const errors = []
const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(mdx|ya?ml)$/.test(name)) files.push(p)
  }
}
walk(ROOT)

const lineOf = (text, index) => text.slice(0, index).split("\n").length
const MAX_METRICS = 3
// Chữ chỉ tiếng Việt mới có (không tính é, à... vì tiếng Pháp, tên riêng cũng dùng).
const VI_CHARS = /[ăâđêôơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i
const VI_NAMES = ["Hoàng Huy Linh", "Hà Nội", "Hồ Chí Minh", "Đà Nẵng", "Việt Nam"]
const hasVietnamese = (text) => VI_CHARS.test(VI_NAMES.reduce((t, n) => t.replaceAll(n, ""), text))
const isEnMdx = (file) => /-en\.mdx$/.test(file)
// Ảnh riêng theo ngôn ngữ: x-vi.webp và x-en.webp coi là một ảnh khi so VI với EN.
const sameMedia = (src) => String(src).replace(/-(vi|en)(\.\w+)$/, "-{lang}$2")
const evalJs = (src) => Function(`"use strict"; return (${src})`)()

// Thuộc tính bắt buộc có chữ, theo từng block MDX.
const REQUIRED_TEXT = { Figure: ["alt"], Compare: ["alt"], Video: ["label"] }

// Plugin remark: duyệt cây MDX, kiểm block theo thuộc tính.
// media[file] = danh sách "Block src" theo thứ tự xuất hiện, để so VI với EN.
const media = {}
const checkBlocks = (file) => () => (tree) => {
  media[file] = []
  const walk = (node) => {
    if (node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement") checkBlock(file, node)
    node.children?.forEach(walk)
  }
  walk(tree)
}

function checkBlock(file, node) {
  const where = `${file}:${node.position?.start.line ?? "?"}: <${node.name}>`
  const attr = (name) => {
    const a = node.attributes.find((x) => x.type === "mdxJsxAttribute" && x.name === name)
    if (!a) return undefined
    if (a.value == null || typeof a.value === "string") return a.value ?? ""
    try {
      return evalJs(a.value.value)
    } catch {
      errors.push(`${where}: không đọc được ${name}`)
      return null
    }
  }
  const src = { Figure: "src", Video: "src", Compare: "before" }[node.name]
  if (src) media[file].push(`${node.name} ${sameMedia(attr(src))}`)
  if (node.name === "Gallery") media[file].push(`Gallery ${(attr("items") ?? []).map?.((it) => sameMedia(it.src)).join(", ")}`)

  for (const name of REQUIRED_TEXT[node.name] ?? []) {
    const v = attr(name)
    if (v !== null && (typeof v !== "string" || !v.trim()))
      errors.push(`${where}: thiếu ${name} (chữ mô tả cho người dùng trình đọc màn hình)`)
  }
  if (node.name === "Gallery") {
    const items = attr("items")
    if (Array.isArray(items)) items.forEach((it, i) => !it?.alt?.trim() && errors.push(`${where}: items[${i}] thiếu alt`))
  }
  if (node.name === "Video" && node.attributes.some((x) => x.name === "cues")) {
    const cues = attr("cues")
    if (cues !== null && !Array.isArray(cues)) errors.push(`${where}: cues phải là mảng`)
    else
      cues?.forEach((c, i) => {
        const at = `${where} cues[${i}]`
        if (typeof c.start !== "number" || typeof c.end !== "number") errors.push(`${at}: start, end phải là số`)
        else if (c.start >= c.end) errors.push(`${at}: start phải nhỏ hơn end`)
        else if (i > 0 && c.start < cues[i - 1].end) errors.push(`${at}: chồng lên câu trước`)
        if (!c.text?.trim()) errors.push(`${at}: thiếu câu`)
      })
  }
  if (node.name === "Metrics") {
    const items = attr("items")
    if (Array.isArray(items) && items.length > MAX_METRICS) errors.push(`${where}: ${items.length} số liệu, tối đa ${MAX_METRICS}`)
  }
}

for (const file of files) {
  const text = readFileSync(file, "utf8")

  // 1. Đường dẫn file trong public/
  for (const m of text.matchAll(/\/(?:images|videos)\/[^\s"'`)\]},]+/g)) {
    const rel = m[0].replace(/[.:]+$/, "")
    if (!existsSync(path.join("public", rel))) errors.push(`${file}:${lineOf(text, m.index)}: thiếu file public${rel}`)
  }

  if (!file.endsWith(".mdx")) {
    // 5. metrics trong index.yaml
    const data = parse(text)
    // 7. field en trong YAML
    const walkEn = (o, at) => {
      if (!o || typeof o !== "object") return
      for (const [k, v] of Object.entries(o)) {
        if (k === "en" && typeof v === "string" && hasVietnamese(v))
          errors.push(`${file}: ${at}${k} còn chữ tiếng Việt: "${v.slice(0, 60)}"`)
        walkEn(v, `${at}${k}.`)
      }
    }
    walkEn(data, "")
    const metrics = data?.metrics
    if (Array.isArray(metrics) && metrics.length > MAX_METRICS)
      errors.push(`${file}:${lineOf(text, text.indexOf("metrics:"))}: ${metrics.length} số liệu, tối đa ${MAX_METRICS}`)
    continue
  }

  // 7. Bản EN còn chữ tiếng Việt
  if (isEnMdx(file))
    text
      .split("\n")
      .forEach(
        (line, i) => hasVietnamese(line) && errors.push(`${file}:${i + 1}: bản EN còn chữ tiếng Việt: "${line.trim().slice(0, 60)}"`),
      )

  // 2. Biên dịch MDX
  try {
    await compile(text, { remarkPlugins: [checkBlocks(file)] })
  } catch (e) {
    errors.push(`${file}:${e.line ?? "?"}: MDX lỗi: ${e.reason ?? e.message}`)
    continue
  }
}

// 6. So ảnh, video giữa body-vi.mdx và body-en.mdx cùng thư mục.
for (const vi of Object.keys(media).filter((f) => f.endsWith("-vi.mdx"))) {
  const en = vi.replace(/-vi\.mdx$/, "-en.mdx")
  if (!media[en]) continue
  const [a, b] = [media[vi], media[en]]
  const i = a.findIndex((x, k) => x !== b[k])
  if (i !== -1 || a.length !== b.length) {
    const k = i === -1 ? Math.min(a.length, b.length) : i
    errors.push(
      `${vi.replace(/-vi\.mdx$/, "-{vi,en}.mdx")}: ảnh, video thứ ${k + 1} khác nhau giữa VI (${a[k] ?? "không có"}) và EN (${b[k] ?? "không có"})`,
    )
  }
}

if (errors.length) {
  console.error(`Nội dung có ${errors.length} lỗi:\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log(`OK: ${files.length} file nội dung hợp lệ.`)
