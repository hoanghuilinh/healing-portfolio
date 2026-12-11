// Kiểm tra mã HTTP trên bản build (chạy sau npm run build, CI chạy sau bước build):
//   - Mọi URL trong sitemap.xml trả 200 (sitemap chỉ chứa trang thật).
//   - Slug lạ ở mọi trang chi tiết, VI và EN, trả 404 thật (không phải 200 với chữ "Không tìm thấy").
// Next 16 mặc định trả 200 cho slug chưa có sẵn; luật rewrite ở src/lib/known-slugs.ts sửa việc này.
// Lần nâng cấp Next sau có thể làm hỏng âm thầm, nên kiểm tra tự động.
// Dùng: npm run build && npm run check:404
import { spawn } from "node:child_process"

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
  console.log(`Đã kiểm ${urls.length} URL trong sitemap và ${DETAIL.length} slug lạ.`)
} catch (e) {
  errors.push(e.message)
} finally {
  stop()
}

if (errors.length) {
  console.error(`Mã HTTP sai (${errors.length}):\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log("OK: trang thật 200, slug lạ 404.")
