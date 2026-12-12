// Kiểm tra mã HTTP trên bản build (chạy sau npm run build, CI chạy sau bước build):
//   - Mọi URL trong sitemap.xml trả 200 (sitemap chỉ chứa trang thật).
//   - Slug lạ ở mọi trang chi tiết, VI và EN, trả 404 thật (không phải 200 với chữ "Không tìm thấy").
// Next 16 mặc định trả 200 cho slug chưa có sẵn; luật rewrite ở src/lib/known-slugs.ts sửa việc này.
// Lần nâng cấp Next sau có thể làm hỏng âm thầm, nên kiểm tra tự động.
//   - RSS Bài viết (VI, EN) trả 200, đúng ngôn ngữ, mỗi bài có tiêu đề và mô tả, và đúng bằng danh sách bài
//     trong sitemap (bài đã đăng, không mẫu, có bản ngôn ngữ đó).
//   - Route cố định nằm cùng cấp với [slug] trong src/app (như rss.xml) không bị luật rewrite 404 chặn:
//     tự quét thư mục, nên route mới thêm sau này cũng được kiểm mà không cần sửa script.
// Dùng: npm run build && npm run check:404
import { spawn } from "node:child_process"
import { readdirSync } from "node:fs"
import path from "node:path"

// Route cố định cùng cấp với một thư mục [slug]: bỏ route group "(vi)", thư mục động "[...]" và "_riêng".
const siblingRoutes = (dir = "src/app", url = "") => {
  const entries = readdirSync(dir, { withFileTypes: true }).filter((e) => e.isDirectory())
  const out = []
  if (entries.some((e) => e.name.startsWith("[")))
    for (const e of entries) if (!/^[[(_@]/.test(e.name)) out.push(`${url}/${e.name}`)
  for (const e of entries) {
    if (e.name.startsWith("[") || e.name.startsWith("_") || e.name.startsWith("@")) continue
    out.push(...siblingRoutes(path.join(dir, e.name), e.name.startsWith("(") ? url : `${url}/${e.name}`))
  }
  return out
}

const PORT = 3999
const BASE = `http://localhost:${PORT}`
const DETAIL = ["/du-an", "/en/projects", "/khoanh-khac", "/en/moments", "/hieu-ung", "/en/interactions", "/bai-viet", "/en/writing"]

const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { detached: true, stdio: "ignore" })
const stop = () => {
  try {
    process.kill(-server.pid)
  } catch {}
}

const status = async (path) => (await fetch(BASE + path, { redirect: "manual" })).status
const errors = []
const rssCount = {}
try {
  for (let i = 0; ; i++) {
    try {
      await fetch(BASE + "/")
      break
    } catch {
      if (i > 60) throw new Error("next start không chạy được sau 60 giây")
      await new Promise((r) => setTimeout(r, 1000))
    }
  }

  const xml = await (await fetch(BASE + "/sitemap.xml")).text()
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
  if (!urls.length) errors.push("sitemap.xml không có URL nào")
  for (const path of urls) {
    const code = await status(path)
    if (code !== 200) errors.push(`${path}: ${code}, sitemap cần 200`)
  }

  for (const base of DETAIL) {
    const path = `${base}/khong-co-trang-nay-${Date.now()}`
    const code = await status(path)
    if (code !== 404) errors.push(`${path}: ${code}, slug lạ cần 404`)
  }
  for (const [locale, base] of [["vi", "/bai-viet"], ["en", "/en/writing"]]) {
    const res = await fetch(`${BASE}${base}/rss.xml`)
    const rss = await res.text()
    const at = `${base}/rss.xml`
    if (res.status !== 200) {
      errors.push(`${at}: ${res.status}, cần 200`)
      continue
    }
    if (!res.headers.get("content-type")?.includes("rss")) errors.push(`${at}: content-type ${res.headers.get("content-type")}`)
    if (!rss.includes(`<language>${locale}</language>`)) errors.push(`${at}: thiếu <language>${locale}</language>`)
    const items = [...rss.matchAll(/<item>([\s\S]*?)<\/item>/g)].map((m) => m[1])
    const tag = (item, name) => item.match(new RegExp(`<${name}>([^<]*)</${name}>`))?.[1]?.trim() ?? ""
    for (const item of items)
      for (const name of ["title", "description", "pubDate"]) if (!tag(item, name)) errors.push(`${at}: bài ${tag(item, "link")} thiếu ${name}`)
    const inRss = items.map((it) => new URL(tag(it, "link")).pathname).sort()
    const inMap = urls.filter((u) => u.startsWith(base + "/")).sort()
    if (inRss.join() !== inMap.join()) errors.push(`${at}: bài trong RSS (${inRss.join(", ") || "trống"}) khác sitemap (${inMap.join(", ") || "trống"})`)
    rssCount[locale] = items.length
  }
  const routes = siblingRoutes()
  for (const r of routes) {
    const code = await status(r)
    if (code !== 200) errors.push(`${r}: ${code}, route cố định cùng cấp với [slug] cần 200 (thêm vào ROUTES ở src/lib/known-slugs.ts)`)
  }

  console.log(`Đã kiểm ${urls.length} URL trong sitemap, ${DETAIL.length} slug lạ, ${routes.length} route cố định (${routes.join(", ")}), RSS VI ${rssCount.vi} bài, EN ${rssCount.en} bài.`)
} catch (e) {
  errors.push(e.message)
} finally {
  stop()
}

if (errors.length) {
  console.error(`Mã HTTP sai (${errors.length}):\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log("OK: trang thật 200, slug lạ 404, RSS khớp sitemap.")
