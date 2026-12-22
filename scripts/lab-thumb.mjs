// Chụp lại ảnh thẻ Healing UI ở Lab từ trang chủ healing-ui đang chạy thật, khi check:healing-ui báo ảnh lỗi thời.
//   npm run lab:thumb                 (đổi địa chỉ bằng HEALING_UI_URL)
// Đọc số component Stable ngay trên trang, lưu ảnh tên mới thumb-<số>.webp (tránh bản cache của ảnh cũ),
// sửa đường dẫn và số trong alt ở content/lab/healing-ui/index.yaml, rồi xoá ảnh cũ. Cần Playwright.
import { execSync } from "node:child_process"
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import sharp from "sharp"

async function loadPlaywright() {
  try {
    return await import("playwright")
  } catch {
    const root = execSync("npm root -g").toString().trim()
    return createRequire(path.join(root, "noop.js"))("playwright")
  }
}

const URL_HOME = process.env.HEALING_UI_URL ?? "https://healing-ui.vercel.app/"
const YAML = "content/lab/healing-ui/index.yaml"
const DIR = "/images/lab/healing-ui"
const fail = (msg) => {
  console.error(msg)
  process.exit(1)
}

const { chromium } = await loadPlaywright()
const browser = await chromium.launch()
let png, stable
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 750 }, deviceScaleFactor: 2, colorScheme: "light" })
  const res = await page.goto(URL_HOME, { waitUntil: "load" })
  if (!res?.ok()) throw new Error(`${URL_HOME} trả ${res?.status()}`)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1000)
  stable = (await page.locator("body").innerText()).match(/component Stable\s+(\d+)/)?.[1] // <dl>: nhãn đứng trước số
  png = await page.screenshot()
} finally {
  await browser.close()
}
if (!stable) fail("Không thấy số component Stable trên trang chủ healing-ui: trang đã đổi cách viết, xem lại script.")

const old = readFileSync(YAML, "utf8")
const oldSrc = old.match(/^thumbnail: (\S+)$/m)?.[1]
const src = `${DIR}/thumb-${stable}.webp`
const next = old
  .replace(/^thumbnail: \S+$/m, `thumbnail: ${src}`)
  .replace(/\d+ component Stable/, `${stable} component Stable`)
  .replace(/\d+ Stable components/, `${stable} Stable components`)
if (!oldSrc || !next.includes(`${stable} component Stable`) || !next.includes(`${stable} Stable components`)) {
  fail(`${YAML}: không thấy thumbnail hoặc số Stable trong alt để sửa.`)
}
await sharp(png).resize(1200, 750).webp({ quality: 90 }).toFile(`public${src}`)
writeFileSync(YAML, next)
if (oldSrc !== src && oldSrc.startsWith(`${DIR}/`) && existsSync(`public${oldSrc}`)) rmSync(`public${oldSrc}`)
console.log(`Đã chụp public${src} (${stable} component Stable). Xem ảnh trước khi commit.`)
