// Chụp ảnh trang để Linh duyệt khi không có link preview (Vercel hết lượt deploy, chưa đẩy code).
// Mỗi trang chụp ở 375px và 1280px, sáng và tối, cả trang (từ lg nội dung cuộn trong tấm nền: kéo cao
// khung nhìn bằng chiều cao nội dung để chụp đủ). Ảnh ở shots/ (không đưa vào git).
// Dùng: npm run build && npm run shots -- /du-an /en/writing/luat-hick
import { execSync, spawn } from "node:child_process"
import { mkdirSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

async function loadPlaywright() {
  try {
    return await import("playwright")
  } catch {
    const root = execSync("npm root -g").toString().trim()
    return createRequire(path.join(root, "noop.js"))("playwright")
  }
}
const { chromium } = await loadPlaywright()

const pages = process.argv.slice(2)
if (!pages.length || pages.some((p) => !p.startsWith("/"))) {
  console.error("Cần ít nhất một đường dẫn bắt đầu bằng /, ví dụ: npm run shots -- / /du-an")
  process.exit(1)
}
const PORT = 3993
const BASE = `http://localhost:${PORT}`
const OUT = process.env.SHOTS_OUT || "shots"
const WIDTHS = [375, 1280]
const SCHEMES = ["light", "dark"]
mkdirSync(OUT, { recursive: true })

const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { detached: true, stdio: "ignore" })
const stop = () => {
  try {
    process.kill(-server.pid)
  } catch {}
}

const files = []
let failed = false
try {
  for (let i = 0; ; i++) {
    try {
      await fetch(BASE + "/")
      break
    } catch {
      if (i > 60) throw new Error("next start không chạy được sau 60 giây (đã npm run build chưa?)")
      await new Promise((r) => setTimeout(r, 1000))
    }
  }
  const browser = await chromium.launch()
  for (const page of pages)
    for (const width of WIDTHS)
      for (const scheme of SCHEMES) {
        const ctx = await browser.newContext({ viewport: { width, height: 900 }, colorScheme: scheme, reducedMotion: "reduce" })
        const p = await ctx.newPage()
        const res = await p.goto(BASE + page, { waitUntil: "networkidle" })
        if (!res || res.status() >= 400) {
          console.error(`${page}: trả ${res?.status()}`)
          failed = true
          await ctx.close()
          continue
        }
        // Từ lg nội dung cuộn trong tấm nền: kéo cao khung nhìn cho đủ nội dung.
        const panel = await p.evaluate(() => document.querySelector("[data-panel-scroll]")?.scrollHeight ?? 0)
        if (panel > 900) {
          await p.setViewportSize({ width, height: Math.min(panel + 120, 16000) })
          await p.waitForLoadState("networkidle")
        }
        // Ảnh lười tải (loading="lazy") nằm dưới màn hình: cuộn qua một lượt cho tải hết.
        await p.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += 600) {
            window.scrollTo(0, y)
            await new Promise((r) => setTimeout(r, 50))
          }
          window.scrollTo(0, 0)
        })
        await p.waitForLoadState("networkidle")
        const name = `${page === "/" ? "home" : page.slice(1).replaceAll("/", "_")}-${width}-${scheme}.png`
        await p.screenshot({ path: path.join(OUT, name), fullPage: true })
        files.push(path.join(OUT, name))
        await ctx.close()
      }
  await browser.close()
} catch (e) {
  console.error(e.message)
  failed = true
} finally {
  stop()
}
console.log(files.join("\n"))
console.log(`Đã chụp ${files.length} ảnh vào ${OUT}/.`)
if (failed) process.exit(1)
