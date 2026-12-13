// Quay video ngắn cho case study từ prototype hoặc trang web thật, xuất mp4 + poster vào public/.
//   npm run video:record -- fanplus <đường-dẫn-prototype.html>
//   npm run video:record -- healing-ui [URL, mặc định http://localhost:3300/docs/button]
// Cần ffmpeg. Prototype FanPlus là artifact Givr8GQxXsQpDt3fxignWd: tải index.html về máy rồi truyền đường dẫn.
// Healing UI: chạy `pnpm dev --port 3300` trong repo healing-ui trước.
// Cách làm: phóng trang bằng CSS zoom để chữ nét, chụp screencast qua CDP (giữ đúng nhịp thời gian),
// ffmpeg ghép khung theo thời lượng thật, cắt vùng cần, nén H.264. Phụ đề nằm trong file .vtt cạnh video.
import { execFileSync, execSync } from "node:child_process"
import { mkdirSync, mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
import path from "node:path"
import { pathToFileURL } from "node:url"

async function loadPlaywright() {
  try {
    return await import("playwright")
  } catch {
    const root = execSync("npm root -g").toString().trim()
    return createRequire(path.join(root, "noop.js"))("playwright")
  }
}

const SCENES = {
  fanplus: {
    out: "fanplus-live/invite-to-stage",
    // Khung làm poster (giây): lưới đã có khách GUEST.
    posterAt: 6.5,
    viewport: { width: 3200, height: 2000 },
    zoom: 2,
    url: (arg) => pathToFileURL(path.resolve(arg)).href,
    // Màn hình máy (không lấy khung viền), tính theo phần tử #phone.
    crop: async (p) => {
      const b = await p.locator("#phone").boundingBox()
      return { x: b.x + 20, y: b.y + 20, w: b.width - 40, h: b.height - 40 }
    },
    width: 540,
    async prepare(p) {
      await p.getByText("English", { exact: true }).click()
      await p.click('[data-case="c1"]')
    },
    async play(p) {
      await p.waitForTimeout(1500)
      await p.locator("#phone").getByRole("button", { name: "Invite" }).first().click()
      await p.waitForTimeout(1300)
      await p.keyboard.press("Escape")
      await p.waitForTimeout(4300)
      await p.click('[data-case="d4"]')
      await p.waitForTimeout(2300)
      await p.locator("#phone").getByRole("button", { name: "Join" }).click()
      await p.waitForTimeout(3500)
    },
  },
  "healing-ui": {
    out: "healing-ui/button-brand",
    // Khung làm poster (giây): brand Violet, sáng.
    posterAt: 6.8,
    viewport: { width: 1920, height: 1080 },
    zoom: 1.5,
    url: (arg) => arg ?? "http://localhost:3300/docs/button",
    // Mục Hierarchy: 8 cấp bậc nút, 4 nút đổi theo brand.
    crop: async (p) => {
      const box = await p.locator("section", { has: p.getByRole("heading", { name: "Hierarchy" }) }).first().boundingBox()
      return { x: box.x - 24, y: box.y - 24, w: box.width + 48, h: box.height + 48 }
    },
    width: 1280,
    async prepare(p) {
      await p.getByRole("heading", { name: "Hierarchy" }).evaluate((h) => {
        const s = h.closest("section")
        scrollTo(0, s.getBoundingClientRect().top + scrollY - 48)
      })
    },
    async play(p) {
      // Trang Button không có ô chọn brand: đặt thẳng thuộc tính data-brand, data-theme trên <html>, như cách dev đổi chủ đề.
      const set = (k, v) => p.evaluate(([k, v]) => document.documentElement.setAttribute(k, v), [k, v])
      await p.waitForTimeout(1000)
      for (const b of ["orange", "amber", "yellow", "lime", "green", "emerald", "cyan", "violet", "rose"]) {
        await set("data-brand", b)
        await p.waitForTimeout(800)
      }
      await set("data-theme", "dark")
      await p.evaluate(() => document.documentElement.classList.add("dark"))
      await p.waitForTimeout(900)
      for (const b of ["blue", "emerald", "violet"]) {
        await set("data-brand", b)
        await p.waitForTimeout(800)
      }
      await p.waitForTimeout(500)
    },
  },
}

const [name, arg] = process.argv.slice(2)
const scene = SCENES[name]
if (!scene || (name === "fanplus" && !arg)) {
  console.error("Dùng: npm run video:record -- fanplus <prototype.html> | healing-ui [URL]")
  process.exit(1)
}

const { chromium } = await loadPlaywright()
const tmp = mkdtempSync(path.join(os.tmpdir(), "rec-"))
const browser = await chromium.launch()
const page = await browser.newPage({ viewport: scene.viewport })
await page.goto(scene.url(arg), { waitUntil: "networkidle" })
await page.addStyleTag({ content: `html{zoom:${scene.zoom}} nextjs-portal{display:none!important}` })
await page.waitForTimeout(500)
await scene.prepare(page)
await page.waitForTimeout(800)
const crop = await scene.crop(page)

const cdp = await page.context().newCDPSession(page)
const frames = []
cdp.on("Page.screencastFrame", (f) => {
  frames.push({ t: f.metadata.timestamp, data: f.data })
  cdp.send("Page.screencastFrameAck", { sessionId: f.sessionId }).catch(() => {})
})
await cdp.send("Page.startScreencast", {
  format: "jpeg",
  quality: 92,
  maxWidth: scene.viewport.width,
  maxHeight: scene.viewport.height,
})
await scene.play(page)
await cdp.send("Page.stopScreencast")
await browser.close()

// Danh sách khung cho ffmpeg concat: mỗi khung kéo dài tới khung kế tiếp.
const list = []
frames.forEach((f, i) => {
  const file = path.join(tmp, `${String(i).padStart(4, "0")}.jpg`)
  writeFileSync(file, Buffer.from(f.data, "base64"))
  list.push(`file '${file}'`, `duration ${((frames[i + 1]?.t ?? f.t + 0.04) - f.t).toFixed(4)}`)
})
list.push(list.at(-2))
writeFileSync(path.join(tmp, "list.txt"), list.join("\n"))

const even = (n) => Math.round(n / 2) * 2
const video = path.join("public/videos/projects", `${scene.out}.mp4`)
const poster = path.join("public/images/projects", `${scene.out}-poster.webp`)
mkdirSync(path.dirname(video), { recursive: true })
const vf = `crop=${even(crop.w)}:${even(crop.h)}:${Math.round(crop.x)}:${Math.round(crop.y)},scale=${scene.width}:-2,fps=30,format=yuv420p`
execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", path.join(tmp, "list.txt"), "-vf", vf, "-c:v", "libx264", "-crf", "26", "-preset", "slow", "-movflags", "+faststart", "-an", video])
const png = path.join(tmp, "poster.png")
execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", String(scene.posterAt), "-i", video, "-frames:v", "1", png])
const sharp = (await import("sharp")).default
await sharp(png).webp({ quality: 80 }).toFile(poster)
rmSync(tmp, { recursive: true })
console.log(`${video} (${Math.round(statSync(video).size / 1024)} KB, ${frames.length} khung)\n${poster}`)
console.log("Mốc phụ đề trong file .vtt có thể lệch vài phần mười giây: kiểm tra lại sau khi quay.")
