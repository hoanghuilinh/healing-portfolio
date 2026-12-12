// Kiểm tra luồng tìm kiếm ⌘K bằng trình duyệt thật (chạy sau npm run build, CI chạy sau check:layout).
// axe không bắt được lỗi luồng: lỗi focus rơi về <body> sau khi đóng hộp đã tồn tại lâu mà không ai thấy.
// Mỗi ngôn ngữ, ở 375px (mở bằng bấm nút) và 1280px (mở bằng Ctrl+K):
//   - trang chưa tải cmdk trước khi mở (hộp tải khi cần);
//   - hộp có tên, focus nằm trong ô gõ; axe 0 lỗi khi hộp đang mở;
//   - gõ không dấu, gõ nhầm vẫn ra đúng dự án; gõ chuỗi vô nghĩa thì hiện dòng "không có kết quả";
//   - Esc đóng hộp và trả focus về nút tìm kiếm;
//   - Enter mở đúng trang.
// Dùng: npm run build && npm run check:search   (cần playwright và axe-core; CI cài riêng)
import { execSync, spawn } from "node:child_process"
import { existsSync, readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"

const require = createRequire(import.meta.url)
async function loadPlaywright() {
  try {
    return await import("playwright")
  } catch {
    const root = execSync("npm root -g").toString().trim()
    return createRequire(path.join(root, "noop.js"))("playwright")
  }
}
function axeSource() {
  const file =
    process.env.AXE_PATH ||
    (() => {
      try {
        return require.resolve("axe-core/axe.min.js")
      } catch {
        return ""
      }
    })()
  if (!file || !existsSync(file)) {
    console.error("Không thấy axe-core. Cài: npm install --no-save axe-core@4.14.1 (hoặc đặt AXE_PATH).")
    process.exit(1)
  }
  return readFileSync(file, "utf8")
}
const AXE = axeSource()
const { chromium } = await loadPlaywright()

const PORT = 3995
const BASE = `http://localhost:${PORT}`
const CASES = [
  // Gõ "fanplus" khớp nguyên văn; "fanplos" gõ nhầm 1 chữ vẫn phải ra; "san khau" không dấu khớp "sân khấu" (VI).
  { home: "/", target: "/du-an/fanplus-live", queries: ["fanplus", "fanplos", "san khau"] },
  { home: "/en", target: "/en/projects/fanplus-live", queries: ["fanplus", "fanplos", "one stage"] },
]
const WIDTHS = [375, 1280]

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
  for (const { home, target, queries } of CASES)
    for (const width of WIDTHS) {
      const at = `${home} @${width}px`
      const fail = (m) => errors.push(`${at}: ${m}`)
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })
      const p = await ctx.newPage()
      // Ghi lại script đã tải có chứa cmdk.
      const cmdkLoads = []
      p.on("response", async (r) => {
        if (!r.url().endsWith(".js")) return
        const body = await r.text().catch(() => "")
        if (body.includes("cmdk")) cmdkLoads.push(r.url())
      })
      await p.goto(BASE + home, { waitUntil: "networkidle" })
      if (cmdkLoads.length) fail("cmdk đã tải trước khi mở tìm kiếm (hộp tìm kiếm phải tải khi cần)")

      const button = p.locator("header button[aria-keyshortcuts]")
      const dialog = p.getByRole("dialog")
      const input = dialog.getByRole("combobox")
      const open = async (how) => {
        if (how === "click") await button.click()
        else await p.keyboard.press("Control+k")
        await dialog.waitFor({ timeout: 5000 })
        await input.waitFor({ timeout: 5000 })
      }
      const isButtonFocused = () => p.evaluate(() => document.activeElement?.hasAttribute("aria-keyshortcuts") ?? false)

      // Mở lần đầu: bấm ở điện thoại, Ctrl+K ở máy tính.
      await open(width < 1024 ? "click" : "key")
      if (!(await dialog.getAttribute("aria-labelledby"))) fail("hộp tìm kiếm không có tên (aria-labelledby)")
      if (!(await input.evaluate((el) => el === document.activeElement))) fail("mở hộp mà focus không nằm trong ô gõ")
      // Chờ danh sách tải xong (hết dòng "Đang tải").
      await p
        .waitForFunction(() => document.querySelectorAll("[cmdk-item]").length > 0, null, { timeout: 5000 })
        .catch(() => {
          fail("danh sách tìm kiếm không tải được (/search-index)")
        })

      for (const q of queries) {
        await input.fill(q)
        await p.waitForTimeout(150)
        const first = await p
          .locator("[cmdk-item]")
          .first()
          .textContent()
          .catch(() => "")
        if (!/fanplus/i.test(first || "")) fail(`gõ "${q}": kết quả đầu là "${(first || "trống").slice(0, 40)}", cần FanPlus Live`)
      }
      await input.fill("zzqxqzz")
      await p.waitForTimeout(150)
      if ((await p.locator("[cmdk-item]").count()) || !(await p.locator("[cmdk-empty]").count()))
        fail('gõ chuỗi vô nghĩa mà không hiện dòng "không có kết quả"')
      // Dòng "không có kết quả" phải nằm trong vùng role="status" để trình đọc màn hình đọc lên.
      if (!(await p.locator("[role=status] [cmdk-empty]").count())) fail('dòng "không có kết quả" không nằm trong vùng role="status"')
      // Nhãn danh sách theo ngôn ngữ trang (cmdk mặc định "Suggestions" bằng tiếng Anh).
      const listLabel = await p.locator("[cmdk-list]").getAttribute("aria-label")
      if (!listLabel || (home === "/" && listLabel === "Suggestions"))
        fail(`danh sách kết quả có nhãn "${listLabel}", cần nhãn theo ngôn ngữ trang`)

      await p.evaluate(AXE)
      const violations = await p.evaluate(() =>
        axe.run().then((r) => r.violations.map((v) => `${v.id} (${v.nodes.length})`)),
      )
      if (violations.length) fail(`axe khi hộp đang mở: ${violations.join(", ")}`)

      await p.keyboard.press("Escape")
      await dialog.waitFor({ state: "detached", timeout: 5000 }).catch(() => fail("Esc không đóng hộp"))
      await p.waitForTimeout(100)
      if (!(await isButtonFocused())) fail("đóng hộp (Esc) mà focus không về nút tìm kiếm")

      // Mở lần hai bằng cách còn lại, chọn kết quả bằng Enter.
      await open(width < 1024 ? "key" : "click")
      await input.fill(queries[0])
      await p.waitForTimeout(150)
      await p.keyboard.press("Enter")
      await p
        .waitForURL((u) => u.pathname === target, { timeout: 10000 })
        .catch(() => fail(`Enter mở ${new URL(p.url()).pathname}, cần ${target}`))
      checked++
      await ctx.close()
    }
  await browser.close()
  console.log(`Đã kiểm ${checked} luồng tìm kiếm (${CASES.map((c) => c.home).join(", ")} × ${WIDTHS.join(", ")} px).`)
} catch (e) {
  errors.push(e.message)
} finally {
  stop()
}

if (errors.length) {
  console.error(`Tìm kiếm lỗi (${errors.length}):\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log("OK: tìm kiếm ⌘K tải khi cần, mở, gõ, Esc trả focus, Enter mở đúng trang, axe 0 lỗi.")
