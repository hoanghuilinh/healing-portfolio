// Kiểm tra nội dung trước khi build (chạy trong CI, kể cả khi Keystatic commit thẳng vào main):
//   1. Mọi đường dẫn /images/... và /videos/... trong content/ trỏ tới file có thật trong public/
//      (ảnh sai đường dẫn không làm build lỗi: Figure chỉ lấy kích thước mặc định).
//   2. Mọi file MDX biên dịch được (lỗi cú pháp sau khi Keystatic viết lại file).
//   3. Phụ đề video (cues): số, bắt đầu nhỏ hơn kết thúc, theo thứ tự, không chồng nhau.
//   4. Ảnh có chữ thay thế: alt của Figure, Compare, từng ảnh Gallery và label của Video không trống.
//   5. Metrics (trong MDX và `metrics` ở index.yaml) tối đa 3 số liệu.
// Dùng: npm run check:content
import { compile } from "@mdx-js/mdx"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { parse } from "yaml"

const ROOT = "content"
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
const evalJs = (src) => Function(`"use strict"; return (${src})`)()

// Thuộc tính bắt buộc có chữ, theo từng block MDX.
const REQUIRED_TEXT = { Figure: ["alt"], Compare: ["alt"], Video: ["label"] }

// Plugin remark: duyệt cây MDX, kiểm block theo thuộc tính.
const checkBlocks = (file) => () => (tree) => {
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
  for (const name of REQUIRED_TEXT[node.name] ?? []) {
    const v = attr(name)
    if (v !== null && (typeof v !== "string" || !v.trim()))
      errors.push(`${where}: thiếu ${name} (chữ mô tả cho người dùng trình đọc màn hình)`)
  }
  if (node.name === "Gallery") {
    const items = attr("items")
    if (Array.isArray(items)) items.forEach((it, i) => !it?.alt?.trim() && errors.push(`${where}: items[${i}] thiếu alt`))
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
    const metrics = parse(text)?.metrics
    if (Array.isArray(metrics) && metrics.length > MAX_METRICS)
      errors.push(`${file}:${lineOf(text, text.indexOf("metrics:"))}: ${metrics.length} số liệu, tối đa ${MAX_METRICS}`)
    continue
  }

  // 2. Biên dịch MDX
  try {
    await compile(text, { remarkPlugins: [checkBlocks(file)] })
  } catch (e) {
    errors.push(`${file}:${e.line ?? "?"}: MDX lỗi: ${e.reason ?? e.message}`)
    continue
  }

  // 3. Phụ đề video: lấy mảng cues={[...]} (Keystatic ghi JSON, viết tay là object JS).
  for (const m of text.matchAll(/cues=\{(\[[\s\S]*?\])\}/g)) {
    let cues
    try {
      cues = evalJs(m[1])
    } catch {
      errors.push(`${file}:${lineOf(text, m.index)}: không đọc được cues`)
      continue
    }
    cues.forEach((c, i) => {
      const where = `${file}:${lineOf(text, m.index)}: cues[${i}]`
      if (typeof c.start !== "number" || typeof c.end !== "number") errors.push(`${where}: start, end phải là số`)
      else if (c.start >= c.end) errors.push(`${where}: start phải nhỏ hơn end`)
      else if (i > 0 && c.start < cues[i - 1].end) errors.push(`${where}: chồng lên câu trước`)
      if (!c.text?.trim()) errors.push(`${where}: thiếu câu`)
    })
  }
}

if (errors.length) {
  console.error(`Nội dung có ${errors.length} lỗi:\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log(`OK: ${files.length} file nội dung hợp lệ.`)
