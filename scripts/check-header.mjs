// Kiểm tra thanh đầu trang ở màn hẹp (chạy sau npm run build, CI chạy sau check:404):
//   ở mỗi bề rộng điện thoại và mỗi ngôn ngữ, các link và nút trên thanh đầu trang không chồng lên nhau,
//   không tràn khỏi màn hình, và trang không cuộn ngang.
// axe không bắt được lỗi chữ chồng chữ: lỗi "Healing" dính icon tìm kiếm ở bản EN 375px đã lọt qua như vậy.
// Đổi chữ trên nút (i18n) hay thêm nút vào thanh đầu trang thì lệnh này báo ngay.
// Dùng: npm run build && npm run check:header
import { execSync, spawn } from "node:child_process"
import { createRequire } from "node:module"
import path from "node:path"

// Dùng playwright của dự án nếu có, không thì bản cài toàn cục (giống scripts/cv-pdf.mjs).
async function loadPlaywright() {
  try {
    return await import("playwright")
  } catch {
    const root = execSync("npm root -g").toString().trim()
    return createRequire(path.join(root, "noop.js"))("playwright")
  }
}
const { chromium } = await loadPlaywright()

const PORT = 3998
const BASE = `http://localhost:${PORT}`
const WIDTHS = [320, 360, 375, 390, 400, 414, 480, 640, 768]
// Trang chủ và một trang chi tiết (thanh đầu trang đổi tên trang khi cuộn) cho mỗi ngôn ngữ.
const PAGES = ["/", "/en", "/du-an/fanplus-live", "/en/projects/fanplus-live"]

const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { detached: true, stdio: "ignore" })
const stop = () => {
  try {
    process.kill(-server.pid)
  } catch {}
}

const errors = []
let checked = 0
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
  const browser = await chromium.launch()
  for (const width of WIDTHS)
    for (const page of PAGES) {
      const ctx = await browser.newContext({ viewport: { width, height: 800 } })
      const p = await ctx.newPage()
      await p.goto(BASE + page, { waitUntil: "load" })
      await p.waitForTimeout(300)
      const found = await p.evaluate(() => {
        const header = document.querySelector("header")
        const vw = document.documentElement.clientWidth
        const items = [...header.querySelectorAll("a, button")]
          .filter((el) => {
            const r = el.getBoundingClientRect()
            return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== "hidden"
          })
          .map((el) => {
            // Khung tính cả phần tử con: link bị flex co lại thì chữ bên trong vẫn tràn ra và đè lên nút bên cạnh.
            const boxes = [el, ...el.querySelectorAll("*")].map((x) => x.getBoundingClientRect()).filter((b) => b.width > 0 && b.height > 0)
            const r = {
              left: Math.min(...boxes.map((b) => b.left)),
              right: Math.max(...boxes.map((b) => b.right)),
              top: Math.min(...boxes.map((b) => b.top)),
              bottom: Math.max(...boxes.map((b) => b.bottom)),
            }
            return { name: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 24) || el.tagName, r }
          })
        const out = []
        for (const { name, r } of items) if (r.left < -1 || r.right > vw + 1) out.push(`"${name}" tràn khỏi màn hình (${Math.round(r.left)} đến ${Math.round(r.right)}, rộng ${vw})`)
        for (let i = 0; i < items.length; i++)
          for (let j = i + 1; j < items.length; j++) {
            const [a, b] = [items[i].r, items[j].r]
            const x = Math.min(a.right, b.right) - Math.max(a.left, b.left)
            const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
            if (x > 1 && y > 1) out.push(`"${items[i].name}" chồng lên "${items[j].name}" ${Math.round(x)}px`)
          }
        // Khoảng hở tối thiểu giữa hai phần tử liền nhau trên cùng hàng: dính sát nhìn như chồng.
        const row = items.filter((it) => it.r.top < 56).sort((a, b) => a.r.left - b.r.left)
        for (let i = 1; i < row.length; i++) {
          const gap = row[i].r.left - row[i - 1].r.right
          if (gap >= -1 && gap < 2) out.push(`"${row[i - 1].name}" và "${row[i].name}" sát nhau (${gap.toFixed(1)}px)`)
        }
        if (document.documentElement.scrollWidth > vw + 1) out.push(`trang cuộn ngang (${document.documentElement.scrollWidth}px)`)
        return out
      })
      found.forEach((e) => errors.push(`${page} @${width}px: ${e}`))
      checked++
      await ctx.close()
    }
  await browser.close()
  console.log(`Đã kiểm ${checked} trường hợp (${WIDTHS.join(", ")} px × ${PAGES.length} trang).`)
} catch (e) {
  errors.push(e.message)
} finally {
  stop()
}

if (errors.length) {
  console.error(`Thanh đầu trang lỗi (${errors.length}):\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log("OK: thanh đầu trang không chồng, không tràn ở màn hẹp.")
