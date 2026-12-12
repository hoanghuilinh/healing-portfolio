// Kiểm tra các luồng tương tác bằng trình duyệt thật (chạy sau npm run build, CI chạy sau check:layout).
// axe chỉ nhìn một trạng thái; lỗi luồng (focus rơi về <body> sau khi đóng hộp, gửi form xong) lọt qua nó.
// VI và EN, ở 375px và 1280px:
// 1. Tìm kiếm ⌘K: cmdk chưa tải trước khi mở; hộp có tên, focus vào ô gõ; gõ đúng, gõ nhầm, gõ không dấu,
//    gõ ngôn ngữ còn lại đều ra đúng; "không có kết quả" trong role="status"; axe 0 lỗi; Esc trả focus; Enter mở đúng trang.
// 2. Form Cộng tác: gửi trống thì báo lỗi (role="alert"), focus vào ô lỗi đầu, ô có aria-invalid và mô tả lỗi;
//    gửi đúng thì focus vào lời báo thành công; "Gửi thêm" đưa focus về ô Tên; axe 0 lỗi khi đang báo lỗi và khi thành công.
//    Server chạy không có RESEND_API_KEY nên không gửi mail thật.
// 3. Xem ảnh Khoảnh khắc: bấm thẻ mở hộp đúng ảnh; ←/→ chuyển ảnh; bộ lọc giới hạn ảnh chuyển qua; Esc trả focus về thẻ
//    của ảnh đang xem; Ctrl+bấm không mở hộp (mở trang riêng như link thường); axe 0 lỗi khi hộp mở.
// Dùng: npm run build && npm run check:flows   (cần playwright và axe-core; CI cài riêng)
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
  // cross: gõ tên mục bằng ngôn ngữ còn lại vẫn ra trang mục đó.
  { home: "/", target: "/du-an/fanplus-live", queries: ["fanplus", "fanplos", "san khau"], cross: ["projects", "/du-an"] },
  { home: "/en", target: "/en/projects/fanplus-live", queries: ["fanplus", "fanplos", "one stage"], cross: ["du an", "/en/projects"] },
]
const CONTACT = ["/cong-tac", "/en/work-with-me"]
const MOMENTS = ["/khoanh-khac", "/en/moments"]
const WIDTHS = [375, 1280]

// Bỏ khoá Resend khỏi môi trường của server thử: form không bao giờ gửi mail thật.
const env = { ...process.env }
delete env.RESEND_API_KEY
delete env.CONTACT_TO
const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { detached: true, stdio: "ignore", env })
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
  const runAxe = async (p) => {
    await p.evaluate(AXE)
    return p.evaluate(() => axe.run().then((r) => r.violations.map((v) => `${v.id} (${v.nodes.length})`)))
  }
  const focusedInfo = (p) =>
    p.evaluate(() => {
      const a = document.activeElement
      return { tag: a?.tagName, name: a?.getAttribute("name"), shot: a?.getAttribute("data-shot"), role: a?.getAttribute("role") }
    })

  // 1. Tìm kiếm
  for (const { home, target, queries, cross } of CASES)
    for (const width of WIDTHS) {
      const at = `${home} @${width}px`
      const fail = (m) => errors.push(`${at}: ${m}`)
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })
      ctx.setDefaultTimeout(5000)
      const p = await ctx.newPage()
      try {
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

        const violations = await runAxe(p)
        if (violations.length) fail(`axe khi hộp đang mở: ${violations.join(", ")}`)

        // Gõ tên mục bằng ngôn ngữ còn lại.
        await input.fill(cross[0])
        await p.waitForTimeout(150)
        const crossHit = await p.evaluate(
          (h) => [...document.querySelectorAll("[cmdk-item]")].some((x) => x.getAttribute("data-value")?.toLowerCase() === h),
          cross[1],
        )
        if (!crossHit) fail(`gõ "${cross[0]}" (ngôn ngữ còn lại) không ra trang ${cross[1]}`)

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
      } catch (e) {
        fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
      } finally {
        checked++
        await ctx.close()
      }
    }
  const searchCount = checked

  // 2. Form Cộng tác
  for (const page of CONTACT)
    for (const width of WIDTHS) {
      const fail = (m) => errors.push(`${page} @${width}px (form): ${m}`)
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })
      ctx.setDefaultTimeout(5000)
      const p = await ctx.newPage()
      try {
        await p.goto(BASE + page, { waitUntil: "networkidle" })
        const form = p.locator("main form")
        const submit = form.locator("button[type=submit]")

        // Gửi trống: báo lỗi, focus vào ô Tên.
        await submit.click()
        await p.waitForTimeout(200)
        if (!(await form.locator("[role=alert]").count())) fail('gửi trống mà không có thông báo lỗi role="alert"')
        if ((await focusedInfo(p)).name !== "name") fail("gửi trống mà focus không vào ô Tên (ô lỗi đầu tiên)")
        for (const f of ["name", "email", "message"]) {
          const el = form.locator(`[name="${f}"]`)
          if ((await el.getAttribute("aria-invalid")) !== "true") fail(`ô ${f} lỗi mà thiếu aria-invalid`)
          const id = await el.getAttribute("aria-describedby")
          if (!id || !(await p.locator(`[id="${id}"]`).isVisible())) fail(`ô ${f} lỗi mà không có lời mô tả lỗi (aria-describedby)`)
        }
        let v = await runAxe(p)
        if (v.length) fail(`axe khi đang báo lỗi: ${v.join(", ")}`)

        // Sửa tên, email sai: focus nhảy tới ô Email.
        await form.locator('[name="name"]').fill("Khách thử")
        await form.locator('[name="email"]').fill("khong-phai-email")
        await submit.click()
        await p.waitForTimeout(200)
        if ((await focusedInfo(p)).name !== "email") fail("email sai mà focus không vào ô Email")
        if ((await form.locator('[name="name"]').getAttribute("aria-invalid")) === "true") fail("ô Tên đã sửa đúng mà vẫn báo lỗi")

        // Gửi đúng: focus vào lời báo thành công.
        await form.locator('[name="email"]').fill("khach@example.com")
        await form.locator('[name="message"]').fill("Tôi cần thiết kế lại ứng dụng đặt lịch cho phòng khám.")
        await submit.click()
        const success = p.locator("main [role=status]").filter({ has: p.locator("button") })
        await success.waitFor({ timeout: 10000 }).catch(() => fail("gửi đúng mà không thấy lời báo thành công"))
        await p.waitForTimeout(200)
        if (!(await success.evaluate((el) => el === document.activeElement).catch(() => false)))
          fail("gửi xong mà focus không chuyển tới lời báo thành công (nút Gửi đã biến mất)")
        v = await runAxe(p)
        if (v.length) fail(`axe khi báo thành công: ${v.join(", ")}`)

        // Gửi thêm: form hiện lại, focus vào ô Tên.
        await success.locator("button").click()
        await p.waitForTimeout(200)
        if ((await focusedInfo(p)).name !== "name") fail('bấm "Gửi thêm" mà focus không về ô Tên')
      } catch (e) {
        fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
      } finally {
        checked++
        await ctx.close()
      }
    }
  const formCount = checked - searchCount

  // 3. Xem ảnh Khoảnh khắc
  for (const page of MOMENTS)
    for (const width of WIDTHS) {
      const fail = (m) => errors.push(`${page} @${width}px (xem ảnh): ${m}`)
      const ctx = await browser.newContext({ viewport: { width, height: 900 }, reducedMotion: "reduce" })
      ctx.setDefaultTimeout(5000)
      const p = await ctx.newPage()
      try {
        await p.goto(BASE + page, { waitUntil: "networkidle" })
        const cards = p.locator("main [data-shot]")
        const total = await cards.count()
        if (total < 2) {
          fail(`chỉ có ${total} thẻ, cần ít nhất 2 để thử ←/→`)
          continue
        }
        const dialog = p.getByRole("dialog")
        const title = dialog.locator("h2")

        // Bấm thẻ đầu: hộp mở đúng ảnh.
        const firstName = (await cards.nth(0).textContent())?.trim()
        await cards.nth(0).click()
        await dialog.waitFor({ timeout: 5000 })
        if ((await title.textContent())?.trim() !== firstName) fail(`bấm thẻ "${firstName}" mà hộp hiện "${await title.textContent()}"`)
        const v = await runAxe(p)
        if (v.length) fail(`axe khi hộp mở: ${v.join(", ")}`)

        // → sang ảnh thứ hai, Esc trả focus về thẻ thứ hai.
        await p.keyboard.press("ArrowRight")
        await p.waitForTimeout(150)
        const secondName = (await cards.nth(1).textContent())?.trim()
        if ((await title.textContent())?.trim() !== secondName) fail(`→ mà không sang ảnh "${secondName}"`)
        await p.keyboard.press("ArrowLeft")
        await p.waitForTimeout(150)
        if ((await title.textContent())?.trim() !== firstName) fail("← mà không quay lại ảnh đầu")
        await p.keyboard.press("ArrowRight")
        await p.keyboard.press("Escape")
        await dialog.waitFor({ state: "detached", timeout: 5000 }).catch(() => fail("Esc không đóng hộp"))
        await p.waitForTimeout(100)
        const secondShot = await cards.nth(1).getAttribute("data-shot")
        if ((await focusedInfo(p)).shot !== secondShot) fail("đóng hộp sau khi chuyển ảnh mà focus không về thẻ của ảnh đang xem")

        // Bộ lọc: chỉ chuyển giữa các ảnh đang hiện.
        const filters = p.locator("main [role=radiogroup] [role=radio]")
        if ((await filters.count()) < 2) fail("không thấy bộ lọc (radiogroup) để thử")
        else {
          await filters.nth(1).click()
          await p.waitForTimeout(200)
          if ((await filters.nth(1).getAttribute("aria-checked")) !== "true") fail("bấm bộ lọc mà aria-checked không đổi")
          const shown = await p.evaluate(
            () => [...document.querySelectorAll("main [data-shot]")].filter((a) => !a.closest("[hidden]")).length,
          )
          const visible = p.locator("main [data-shot]:visible")
          await visible.first().click()
          await dialog.waitFor({ timeout: 5000 })
          const desc = (await dialog.locator("p").first().textContent()) || ""
          if (shown > 1 && !desc.includes(` ${shown}`)) fail(`lọc còn ${shown} ảnh mà hộp ghi "${desc.trim()}"`)
          await p.keyboard.press("Escape")
          await dialog.waitFor({ state: "detached", timeout: 5000 }).catch(() => {})
        }

        // Ctrl+bấm: không mở hộp (để trình duyệt mở trang riêng như link thường).
        const popup = ctx.waitForEvent("page", { timeout: 5000 }).catch(() => null)
        await p
          .locator("main [data-shot]:visible")
          .first()
          .click({ modifiers: ["Control"] })
        const newPage = await popup
        await p.waitForTimeout(200)
        if (await dialog.count()) fail("Ctrl+bấm thẻ mà vẫn mở hộp (cần mở trang riêng)")
        if (!newPage) fail("Ctrl+bấm thẻ mà không mở tab mới")
      } catch (e) {
        fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
      } finally {
        checked++
        await ctx.close()
      }
    }
  const lightboxCount = checked - searchCount - formCount

  await browser.close()
  console.log(
    `Đã kiểm ${searchCount} luồng tìm kiếm, ${formCount} luồng form Cộng tác, ${lightboxCount} luồng xem ảnh (VI, EN × ${WIDTHS.join(", ")} px).`,
  )
} catch (e) {
  errors.push(e.message)
} finally {
  stop()
}

if (errors.length) {
  console.error(`Luồng tương tác lỗi (${errors.length}):\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log("OK: tìm kiếm, form Cộng tác, xem ảnh: focus đúng, bàn phím đủ, axe 0 lỗi.")
