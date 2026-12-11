// Tạo file PDF CV từ trang /cv và /en/cv. Cần server đang chạy:
//   npm run build && npm start   (rồi ở terminal khác)   npm run cv:pdf
// Đổi địa chỉ bằng biến BASE_URL (mặc định http://localhost:3000).
import { execSync } from "node:child_process"
import { mkdirSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

// Dùng playwright của dự án nếu có, không thì bản cài toàn cục.
async function loadPlaywright() {
  try {
    return await import("playwright")
  } catch {
    const root = execSync("npm root -g").toString().trim()
    return createRequire(path.join(root, "noop.js"))("playwright")
  }
}
const { chromium } = await loadPlaywright()

const base = process.env.BASE_URL ?? "http://localhost:3000"
mkdirSync("public/cv", { recursive: true })
const browser = await chromium.launch()
const page = await browser.newPage({ colorScheme: "light" })
for (const [path, out] of [
  ["/cv", "public/cv/hoang-huy-linh-cv-vi.pdf"],
  ["/en/cv", "public/cv/hoang-huy-linh-cv-en.pdf"],
]) {
  await page.goto(base + path, { waitUntil: "networkidle" })
  await page.emulateMedia({ media: "print" })
  await page.pdf({ path: out, format: "A4", printBackground: true, margin: { top: "14mm", bottom: "14mm", left: "14mm", right: "14mm" } })
  console.log("Đã tạo", out)
}
await browser.close()
