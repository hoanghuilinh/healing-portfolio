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
//   8. Tên thư mục (slug) chỉ chữ thường ASCII, số và gạch nối; ngày (date, updatedAt) dạng YYYY-MM-DD có thật;
//      `project` của Khoảnh khắc và `projects` của Bài viết trỏ tới dự án có thật.
//   9. Link nội bộ trong MDX ([chữ](/du-an/x)) trỏ tới trang có thật: đường dẫn mục lấy từ src/lib/routes.ts,
//      slug phải có thư mục trong content/, link EN cần mục đó có bản EN, bài đã đăng không link tới mục Nháp
//      (khách sẽ gặp 404). File trong public/ (ảnh, PDF) cũng tính là có thật.
//   Cảnh báo (không làm CI đỏ): bản VI sửa sau bản EN (theo commit cuối trong git, hoặc VI đang sửa chưa commit),
//   nhắc dịch lại; link sang trang khác ngôn ngữ (bản EN link tới trang VI và ngược lại);
//   lead hoặc note dưới 50 ký tự, hoặc câu đầu dài hơn 160 ký tự
//   (meta description lấy trọn câu tới 160 ký tự, câu đầu dài hơn thì bị cắt giữa câu).
//   Trong GitHub Actions, lỗi và cảnh báo in kèm dạng annotation để hiện đúng dòng trên trang commit.
// Dùng: npm run check:content [thư mục, mặc định content]
//       npm run check:content:test (chạy với file lỗi mẫu trong scripts/fixtures/content-bad)
import { compile } from "@mdx-js/mdx"
import { execFileSync } from "node:child_process"
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"
import { parse } from "yaml"

const ROOT = process.argv[2] ?? "content"
const errors = []
const warnings = []
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/
const META_MAX = 160
const LEAD_MIN = 50
const files = []
const walk = (dir) => {
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name)
    if (statSync(p).isDirectory()) walk(p)
    else if (/\.(mdx|ya?ml)$/.test(name)) files.push(p)
  }
}
walk(ROOT)

// 8. slug: thư mục mục nội dung content/<collection>/<slug>/
for (const col of readdirSync(ROOT)) {
  const dir = path.join(ROOT, col)
  if (!statSync(dir).isDirectory() || col === "singletons") continue
  for (const slug of readdirSync(dir))
    if (statSync(path.join(dir, slug)).isDirectory() && !SLUG.test(slug))
      errors.push(`${path.join(dir, slug)}: slug "${slug}" phải là chữ thường không dấu, số và gạch nối (ví dụ lich-hen-kham)`)
}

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
// links[file] = link nội bộ trong file, kiểm ở mục 9 sau khi đọc hết.
const links = {}
const checkBlocks = (file) => () => (tree) => {
  media[file] = []
  links[file] = []
  const walk = (node) => {
    if (node.type === "link" && node.url.startsWith("/")) links[file].push({ url: node.url, line: node.position?.start.line ?? 1 })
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
  for (const m of text.matchAll(/\/(?:images|videos)\/[^\s"'`)\]},#?]+/g)) {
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
    // 8. ngày tháng
    const walkDate = (o, at) => {
      if (!o || typeof o !== "object") return
      for (const [k, v] of Object.entries(o)) {
        if (["date", "updated", "updatedAt"].includes(k) && v != null && v !== "") {
          // Chứng chỉ chỉ ghi tháng (YYYY-MM), như schema.ts
          const month = at.startsWith("certifications.")
          const d = v instanceof Date ? v.toISOString().slice(0, month ? 7 : 10) : String(v)
          const full = month ? `${d}-01` : d
          const ok =
            (month ? /^\d{4}-\d{2}$/ : /^\d{4}-\d{2}-\d{2}$/).test(d) &&
            !isNaN(Date.parse(full)) &&
            new Date(`${full}T00:00:00Z`).toISOString().startsWith(full)
          if (!ok)
            errors.push(
              `${file}:${lineOf(text, text.indexOf(`${k}:`))}: ${at}${k} "${d}" không phải ${month ? "tháng dạng YYYY-MM" : "ngày dạng YYYY-MM-DD"}`,
            )
        }
        walkDate(v, `${at}${k}.`)
      }
    }
    try {
      walkDate(data, "")
    } catch {
      errors.push(`${file}: ngày không hợp lệ`)
    }
    // project của Khoảnh khắc
    if (typeof data?.project === "string" && data.project && !existsSync(path.join(ROOT, "projects", data.project)))
      errors.push(`${file}:${lineOf(text, text.indexOf("project:"))}: project "${data.project}" không có trong ${ROOT}/projects`)
    // projects của Bài viết (Dự án liên quan)
    if (Array.isArray(data?.projects))
      for (const slug of data.projects)
        if (!existsSync(path.join(ROOT, "projects", String(slug))))
          errors.push(`${file}:${lineOf(text, text.indexOf("projects:"))}: dự án liên quan "${slug}" không có trong ${ROOT}/projects`)
    // Cảnh báo độ dài lead, note
    for (const key of ["lead", "note"]) {
      for (const [lang, v] of Object.entries(data?.[key] ?? {})) {
        if (typeof v !== "string" || !v.trim()) continue
        const where = `${file}:${lineOf(text, text.indexOf(`${key}:`))}: ${key}.${lang}`
        const first = v.trim().split(/(?<=[.!?])\s+/)[0]
        if (v.trim().length < LEAD_MIN)
          warnings.push(`${where} chỉ ${v.trim().length} ký tự, nên từ ${LEAD_MIN} trở lên cho meta description`)
        else if (first.length > META_MAX)
          warnings.push(`${where} câu đầu dài ${first.length} ký tự, Google sẽ cắt giữa câu (nên dưới ${META_MAX})`)
      }
    }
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
    errors.push(`${file}:${e.line ?? e.place?.line ?? e.place?.start?.line ?? 1}: MDX lỗi: ${e.reason ?? e.message}`)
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
    const has = (lang, x) => (x ? `${lang} có ${x}` : `${lang} không có`)
    errors.push(`${vi}: ảnh, video thứ ${k + 1} khác bản EN: ${has("VI", a[k])}, ${has("EN", b[k])}`)
  }
}

// 9. Link nội bộ
const SECTIONS = [...readFileSync("src/lib/routes.ts", "utf8").matchAll(/(\w+): \{ vi: "([^"]+)", en: "([^"]+)" \}/g)].map(
  ([, key, vi, en]) => ({ key, vi, en }),
)
const DETAIL = ["projects", "shots", "interactions", "posts"]
const readYaml = (dir) => {
  try {
    return parse(readFileSync(path.join(dir, "index.yaml"), "utf8")) ?? {}
  } catch {
    return null
  }
}
// Mục có bản EN: giống src/lib/known-slugs.ts.
const hasEn = (col, dir, data) =>
  col === "projects"
    ? existsSync(path.join(dir, "body-en.mdx"))
    : col === "posts"
      ? existsSync(path.join(dir, "body-en.mdx")) && !!data?.title?.en
      : !!data?.title?.en
for (const [file, list] of Object.entries(links)) {
  const fromDraft = readYaml(path.dirname(file))?.status === "draft"
  const fromEn = isEnMdx(file)
  for (const { url, line } of list) {
    const at = `${file}:${line}: link ${url}`
    const clean = url.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/"
    if (existsSync(path.join("public", clean)) && clean !== "/") continue
    let hit = null
    for (const s of SECTIONS)
      for (const locale of ["vi", "en"]) {
        const base = s[locale]
        if (clean === base) hit ??= { s, locale }
        else if (base !== "/" && clean.startsWith(base + "/") && (!hit || base.length > hit.s[hit.locale].length))
          hit = { s, locale, slug: clean.slice(base.length + 1) }
      }
    if (!hit) {
      errors.push(`${at}: không có trang này`)
      continue
    }
    if (hit.locale === "en" !== fromEn) warnings.push(`${at}: trỏ sang trang ${hit.locale.toUpperCase()} từ bản ${fromEn ? "EN" : "VI"}`)
    if (hit.slug === undefined) continue
    if (!DETAIL.includes(hit.s.key) || hit.slug.includes("/")) {
      errors.push(`${at}: không có trang này`)
      continue
    }
    const dir = path.join(ROOT, hit.s.key, hit.slug)
    const data = existsSync(dir) ? readYaml(dir) : null
    if (!data) errors.push(`${at}: không có ${ROOT}/${hit.s.key}/${hit.slug}`)
    else if (data.status === "draft" && !fromDraft) errors.push(`${at}: trỏ tới mục Nháp, khách sẽ gặp 404`)
    else if (hit.locale === "en" && !hasEn(hit.s.key, dir, data)) errors.push(`${at}: mục chưa có bản EN, trang EN là 404`)
  }
}

// 10. Bản VI sửa sau bản EN: chỉ cảnh báo, vì sửa chính tả bản VI không cần dịch lại.
// CI cần checkout đủ lịch sử (fetch-depth: 0), clone nông thì mọi file cùng một commit và không cảnh báo gì.
const git = (...args) => {
  try {
    return execFileSync("git", args, { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trimEnd()
  } catch {
    return ""
  }
}
const dirty = new Set(
  git("status", "--porcelain", "--", ROOT)
    .split("\n")
    .filter(Boolean)
    .map((l) => l.slice(3)),
)
const lastCommit = (f) => Number(git("log", "-1", "--format=%ct", "--", f)) || 0
const day = (t) => new Date(t * 1000).toISOString().slice(0, 10)
for (const vi of files.filter((f) => f.endsWith("body-vi.mdx"))) {
  const en = vi.replace(/-vi\.mdx$/, "-en.mdx")
  if (!existsSync(en)) continue
  if (dirty.has(vi) && !dirty.has(en)) warnings.push(`${vi}: bản VI đang sửa mà bản EN chưa đổi, nhớ dịch lại phần đã sửa`)
  else if (!dirty.has(vi)) {
    const [a, b] = [lastCommit(vi), lastCommit(en)]
    if (a && b && a > b) warnings.push(`${vi}: bản VI sửa ngày ${day(a)}, sau bản EN (${day(b)}), kiểm tra bản EN còn khớp không`)
  }
}

// Annotation cho GitHub Actions: "file:dòng: lời" thành ::error file=...,line=...::lời
const annotate = (kind, msg) => {
  const m = msg.match(/^([^:\s]+?)(?::(\d+))?: (.*)$/)
  if (!m) return console.log(`::${kind}::${msg}`)
  console.log(`::${kind} file=${m[1]}${m[2] ? `,line=${m[2]}` : ""},title=check:content::${m[3]}`)
}
if (process.env.GITHUB_ACTIONS) {
  warnings.forEach((w) => annotate("warning", w))
  errors.forEach((e) => annotate("error", e))
}

if (warnings.length) console.log(`Cảnh báo (${warnings.length}):\n` + warnings.map((w) => `  cảnh báo: ${w}`).join("\n"))
if (errors.length) {
  console.error(`Nội dung có ${errors.length} lỗi:\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log(`OK: ${files.length} file nội dung hợp lệ.`)
