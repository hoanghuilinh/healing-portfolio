// Kiểm tra các luồng tương tác bằng trình duyệt thật (chạy sau npm run build, CI chạy sau check:layout).
// axe chỉ nhìn một trạng thái; lỗi luồng (focus rơi về <body> sau khi đóng hộp, gửi form xong) lọt qua nó.
// VI và EN, ở 375px và 1280px:
// 1. Tìm kiếm ⌘K: cmdk chưa tải trước khi mở; hộp có tên, focus vào ô gõ; gõ đúng, gõ nhầm, gõ không dấu,
//    gõ ngôn ngữ còn lại đều ra đúng; "không có kết quả" trong role="status"; axe 0 lỗi; Esc trả focus; Enter mở đúng trang.
// 2. Form Cộng tác: gửi trống thì báo lỗi (role="alert"), focus vào ô lỗi đầu, ô có aria-invalid và mô tả lỗi;
//    gửi đúng thì focus vào lời báo thành công; "Gửi thêm" đưa focus về ô Tên; axe 0 lỗi khi đang báo lỗi và khi thành công.
//    Server chạy không có RESEND_API_KEY nên không gửi mail thật.
// 3. Xem ảnh Khoảnh khắc: Radix Dialog chưa tải trước khi bấm; bấm thẻ mở hộp đúng ảnh; ←/→ chuyển ảnh; bộ lọc giới hạn ảnh chuyển qua; Esc trả focus về thẻ
//    của ảnh đang xem; Ctrl+bấm không mở hộp (mở trang riêng như link thường); axe 0 lỗi khi hộp mở.
// 4. Menu điện thoại (375px): Radix Sheet chưa tải trước khi bấm; mở thì có tên, focus nằm trong menu, aria-expanded đúng,
//    axe 0 lỗi; Esc trả focus về nút menu; bấm link trong menu thì đóng menu và mở đúng trang.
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
const MENU = [
  { home: "/", link: "/du-an" },
  { home: "/en", link: "/en/projects" },
]
const WIDTHS = [375, 1280]
// Case study có thanh tiến độ đọc (ReadingProgress): 375px cuộn cả trang, 1280px cuộn trong tấm nền.
const PROGRESS = ["/du-an/healing-ui", "/en/projects/healing-ui"]
// Thu gọn thanh bên (từ 1024px): nút cạnh breadcrumb, Ctrl+B, nhớ sau khi tải lại.
const SIDEBAR = ["/", "/en/projects"]
// 7. Giảm chuyển động: mở menu (Sheet), tìm kiếm (Dialog), tooltip; không phần tử nào còn trượt, phóng to.
const MOTION = [
  { name: "menu điện thoại", path: "/", width: 375, open: "header button[aria-haspopup=dialog]" },
  { name: "tìm kiếm", path: "/en", width: 1280, open: 'button[aria-keyshortcuts~="Control+K"]:visible' },
  { name: "tooltip thanh bên", path: "/", width: 1280, collapse: true, hover: '[data-slot="sidebar"] nav a >> nth=1' },
]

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

        // Nút tìm kiếm: ở header (điện thoại) hoặc đầu thanh bên (máy tính); lấy nút đang hiện.
        const button = p.locator('button[aria-keyshortcuts~="Control+K"]:visible')
        const dialog = p.getByRole("dialog")
        const input = dialog.getByRole("combobox")
        const open = async (how) => {
          if (how === "click") await button.click()
          else await p.keyboard.press("Control+k")
          await dialog.waitFor({ timeout: 5000 })
          await input.waitFor({ timeout: 5000 })
        }
        const isButtonFocused = () => p.evaluate(() => document.activeElement?.getAttribute("aria-keyshortcuts")?.includes("Control+K") ?? false)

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
        // "dialog-overlay" chỉ có trong ui/dialog.tsx: hộp xem ảnh phải tải khi bấm thẻ, không tải sẵn.
        // Chỉ tính script tải cùng trang (tới sự kiện load). Sau đó Next tải trước JS của trang chi tiết có link
        // trên màn hình (prefetch, lúc rảnh); trang chi tiết có ảnh phóng to dùng Dialog nên không tính.
        const dialogLoads = []
        let loaded = false
        p.on("response", async (r) => {
          if (loaded || !r.url().endsWith(".js")) return
          const body = await r.text().catch(() => "")
          if (body.includes("dialog-overlay")) dialogLoads.push(r.url())
        })
        await p.goto(BASE + page, { waitUntil: "load" })
        await p.evaluate(() => new Promise((r) => requestAnimationFrame(() => r())))
        loaded = true
        await p.waitForLoadState("networkidle")
        if (dialogLoads.length) fail("hộp xem ảnh (Radix Dialog) đã tải trước khi bấm thẻ")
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
        // Bộ lọc là ToggleGroup chọn một (Radix): role="radiogroup" và role="radio".
        const filters = p.locator("main").getByRole("radiogroup").first().getByRole("radio")
        if ((await filters.count()) < 2) fail("không thấy bộ lọc (radiogroup) để thử")
        else {
          // Bấm vào nhãn nhìn thấy được (radio có sẵn ẩn bằng sr-only), như người dùng bấm.
          const chip = filters.nth(1)
          if ((await chip.evaluate((el) => el.tagName)) === "INPUT") await chip.locator("xpath=ancestor::label[1]").click()
          else await chip.click()
          await p.waitForTimeout(200)
          if (!(await filters.nth(1).isChecked())) fail("bấm bộ lọc mà bộ lọc không được chọn")
          // Phím mũi tên chuyển bộ lọc (hành vi chuẩn của nhóm radio), rồi quay lại bộ lọc thứ hai.
          // Radix ToggleGroup chuyển focus sau một setTimeout, nên chờ trạng thái đổi (tối đa 1 giây) thay vì đọc ngay.
          const checkedSoon = (loc) => loc.evaluate((el) => new Promise((r) => {
            const t0 = Date.now()
            const tick = () => (el.getAttribute("aria-checked") === "true" || el.checked ? r(true) : Date.now() - t0 > 1000 ? r(false) : setTimeout(tick, 20))
            tick()
          }))
          await p.keyboard.press("ArrowRight")
          if ((await filters.count()) > 2 && !(await checkedSoon(filters.nth(2)))) fail("phím → không chuyển sang bộ lọc kế tiếp")
          await p.keyboard.press("ArrowLeft")
          if (!(await checkedSoon(filters.nth(1)))) fail("phím ← không quay lại bộ lọc trước")
          await p.waitForTimeout(100)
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
        if (await dialog.count()) await dialog.waitFor({ state: "detached" }).catch(() => fail("Esc mà hộp xem ảnh chưa đóng"))
        const card = p.locator("main [data-shot]:visible").first()
        // Ghi lại cú bấm (CI 12/12/2026 một lần báo không mở tab mới, chạy lại thì qua): bấm trúng phần tử nào,
        // có Ctrl không, có bị chặn mặc định không, trang có tự chuyển không.
        await p.evaluate(() => {
          window.__lastClick = null
          addEventListener(
            "click",
            (e) => {
              const t = e.target
              setTimeout(() => {
                window.__lastClick = {
                  target: `${t.tagName}${t.closest("[data-shot]") ? " trong thẻ" : " ngoài thẻ"}`,
                  ctrl: e.ctrlKey,
                  prevented: e.defaultPrevented,
                }
              })
            },
            { capture: true, once: true },
          )
        })
        const before = p.url()
        const popup = ctx.waitForEvent("page", { timeout: 10000 }).catch(() => null)
        await card.click({ modifiers: ["Control"] })
        const newPage = await popup
        await p.waitForTimeout(200)
        if (await dialog.count()) fail("Ctrl+bấm thẻ mà vẫn mở hộp (cần mở trang riêng)")
        if (!newPage) {
          // Mở tab mới là việc của trình duyệt: CI 12/12/2026 hai lần ghi được cú bấm đúng (trúng link, có Ctrl, không bị chặn,
          // trang không đổi) mà Chromium headless vẫn không mở tab. Phần code kiểm soát được là không chặn mặc định và không tự chuyển trang.
          const last = await p.evaluate(() => window.__lastClick).catch(() => null)
          const ok = last && last.target === "A trong thẻ" && last.ctrl && !last.prevented && p.url() === before
          if (!ok)
            fail(`Ctrl+bấm thẻ mà không mở tab mới (click: ${JSON.stringify(last)}; trang: ${p.url() === before ? "không đổi" : p.url()})`)
        }
      } catch (e) {
        fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
      } finally {
        checked++
        await ctx.close()
      }
    }
  const lightboxCount = checked - searchCount - formCount

  // 4. Menu điện thoại
  for (const { home, link } of MENU) {
    const at = `menu ${home} @375px`
    const fail = (m) => errors.push(`${at}: ${m}`)
    const ctx = await browser.newContext({ viewport: { width: 375, height: 800 }, reducedMotion: "reduce" })
    ctx.setDefaultTimeout(5000)
    const p = await ctx.newPage()
    try {
      // "sheet-overlay" chỉ có trong ui/sheet.tsx: thấy nó trong script trước khi bấm là menu chưa tải khi cần.
      const sheetLoads = []
      p.on("response", async (r) => {
        if (!r.url().endsWith(".js")) return
        const body = await r.text().catch(() => "")
        if (body.includes("sheet-overlay")) sheetLoads.push(r.url())
      })
      await p.goto(BASE + home, { waitUntil: "networkidle" })
      if (sheetLoads.length) fail("menu (Radix Sheet) đã tải trước khi bấm nút menu")

      const button = p.locator("header button[aria-haspopup=dialog]")
      const dialog = p.getByRole("dialog")
      if ((await button.getAttribute("aria-expanded")) !== "false") fail("nút menu chưa mở mà aria-expanded khác false")
      await button.click()
      await dialog.waitFor()
      if (!(await dialog.getAttribute("aria-labelledby"))) fail("menu không có tên (aria-labelledby)")
      if ((await button.getAttribute("aria-expanded")) !== "true") fail("menu mở mà nút không có aria-expanded=true")
      if (!(await dialog.evaluate((d) => d.contains(document.activeElement)))) fail("mở menu mà focus không nằm trong menu")
      const v = await runAxe(p)
      if (v.length) fail(`axe khi menu mở: ${v.join(", ")}`)

      await p.keyboard.press("Escape")
      await dialog.waitFor({ state: "detached" })
      if (!(await button.evaluate((b) => b === document.activeElement))) {
        const f = await focusedInfo(p)
        fail(`Esc đóng menu mà focus không về nút menu (đang ở ${f.tag})`)
      }

      await button.click()
      await dialog.waitFor()
      await Promise.all([p.waitForURL(BASE + link), dialog.locator(`a[href="${link}"]`).first().click()])
      await dialog.waitFor({ state: "detached" }).catch(() => fail("bấm link trong menu mà menu không đóng"))
    } catch (e) {
      fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
    } finally {
      checked++
      await ctx.close()
    }
  }
  const menuCount = checked - searchCount - formCount - lightboxCount

  // 5. Thanh tiến độ đọc: 0% ở đầu trang, tăng khi cuộn giữa bài, 100% ở cuối bài
  for (const path of PROGRESS)
    for (const width of WIDTHS) {
      const at = `tiến độ đọc ${path} @${width}px`
      const fail = (m) => errors.push(`${at}: ${m}`)
      const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" })
      ctx.setDefaultTimeout(5000)
      const p = await ctx.newPage()
      try {
        await p.goto(BASE + path, { waitUntil: "networkidle" })
        const bar = p.locator('[data-slot="progress-indicator"]')
        const read = async () => {
          await p.waitForTimeout(150)
          const t = await bar.evaluate((e) => e.style.transform)
          return 100 - Number((t.match(/-?([\d.]+)%/) || [, "100"])[1])
        }
        // Cuộn đúng vùng đang cuộn: tấm nền nếu nó cuộn được, không thì cả trang.
        const scrollTo = (frac) =>
          p.evaluate((f) => {
            const s = document.querySelector("[data-panel-scroll]")
            const el = s && s.scrollHeight > s.clientHeight ? s : document.scrollingElement
            el.scrollTop = (el.scrollHeight - el.clientHeight) * f
            el.dispatchEvent(new Event("scroll"))
          }, frac)
        const start = await read()
        if (start !== 0) fail(`đầu trang mà thanh đã ở ${start}%`)
        await scrollTo(0.5)
        const mid = await read()
        if (!(mid > 0 && mid < 100)) fail(`cuộn giữa bài mà thanh ở ${mid}%`)
        await scrollTo(1)
        const end = await read()
        if (end !== 100) fail(`cuối trang mà thanh chỉ ở ${end}%`)
        if (!(await p.locator('[data-slot="progress"]').evaluate((e) => e.closest("[aria-hidden=true]") !== null)))
          fail("thanh tiến độ không ẩn khỏi trình đọc màn hình (mục lục đã báo vị trí)")
      } catch (e) {
        fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
      } finally {
        checked++
        await ctx.close()
      }
    }
  const progressCount = checked - searchCount - formCount - lightboxCount - menuCount

  // 6. Thu gọn / mở rộng thanh bên
  for (const path of SIDEBAR) {
    const at = `thanh bên ${path} @1280px`
    const fail = (m) => errors.push(`${at}: ${m}`)
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: "reduce" })
    ctx.setDefaultTimeout(5000)
    const p = await ctx.newPage()
    try {
      await p.goto(BASE + path, { waitUntil: "networkidle" })
      const bar = p.locator('[data-slot="sidebar"][data-state]')
      const trigger = p.locator('header [data-sidebar="trigger"]')
      const state = () => bar.getAttribute("data-state")
      const panelLeft = () => p.locator("#main").evaluate((m) => Math.round(m.closest("[data-panel-scroll]")?.parentElement?.getBoundingClientRect().left ?? -1))
      if ((await state()) !== "expanded") fail("mới vào mà thanh bên không mở")
      if ((await trigger.getAttribute("aria-expanded")) !== "true") fail("thanh bên mở mà nút không có aria-expanded=true")
      const wide = await panelLeft()

      await trigger.click()
      if ((await state()) !== "collapsed") fail("bấm nút mà thanh bên không thu gọn")
      if ((await trigger.getAttribute("aria-expanded")) !== "false") fail("thu gọn mà nút không có aria-expanded=false")
      const narrow = await panelLeft()
      if (!(narrow < wide - 100)) fail(`thu gọn mà tấm nền không rộng ra (mép trái ${wide} → ${narrow})`)
      const v = await runAxe(p)
      if (v.length) fail(`axe khi thu gọn: ${v.join(", ")}`)
      const link = bar.locator("nav a").nth(1)
      await link.hover()
      const tip = p.getByRole("tooltip")
      await tip.waitFor().catch(() => fail("thu gọn mà rê chuột lên icon không hiện tên mục"))
      if ((await tip.textContent())?.trim() !== (await link.textContent())?.trim()) fail("tooltip khác tên mục")

      // Tải lại: trạng thái thu gọn có ngay trong HTML trước khi React chạy (không nháy, không xê dịch).
      await p.reload({ waitUntil: "domcontentloaded" })
      if ((await state()) !== "collapsed") fail("tải lại mà thanh bên không giữ trạng thái thu gọn")

      await p.waitForLoadState("load")
      await p.waitForTimeout(500)
      await p.mouse.click(700, 400)
      await p.keyboard.press("Control+b")
      if ((await state()) !== "expanded") fail("Ctrl+B không mở lại thanh bên")
    } catch (e) {
      fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
    } finally {
      checked++
      await ctx.close()
    }
  }
  const sidebarCount = checked - searchCount - formCount - lightboxCount - menuCount - progressCount

  // 7. Giảm chuyển động: ghi transform, translate, scale, rotate của mọi phần tử đang có animation
  // hay transition trong 1 giây sau khi mở; giá trị đổi theo khung hình là còn chuyển động.
  // Lượt đối chứng không bật giảm chuyển động phải thấy chuyển động, để phép kiểm không rỗng.
  const sampleMotion = (p) =>
    p.evaluate(
      () =>
        new Promise((done) => {
          const seen = new Map()
          const t0 = performance.now()
          const tick = () => {
            for (const a of document.getAnimations()) {
              const el = a.effect?.target
              if (!(el instanceof Element)) continue
              const cs = getComputedStyle(el)
              const v = [cs.transform, cs.translate, cs.scale, cs.rotate].join(" | ")
              const key = el.getAttribute("data-slot") || el.getAttribute("role") || el.tagName.toLowerCase()
              const k = seen.get(el) ?? { key, values: new Set() }
              k.values.add(v)
              seen.set(el, k)
            }
            if (performance.now() - t0 < 1000) requestAnimationFrame(tick)
            else done([...seen.values()].filter((k) => k.values.size > 1).map((k) => k.key))
          }
          requestAnimationFrame(tick)
        }),
    )
  for (const c of MOTION)
    for (const reduce of [true, false]) {
      const at = `giảm chuyển động ${c.name} ${c.path} @${c.width}px${reduce ? "" : " (đối chứng)"}`
      const fail = (m) => errors.push(`${at}: ${m}`)
      const ctx = await browser.newContext({ viewport: { width: c.width, height: 800 }, reducedMotion: reduce ? "reduce" : "no-preference" })
      ctx.setDefaultTimeout(5000)
      const p = await ctx.newPage()
      try {
        await p.goto(BASE + c.path, { waitUntil: "networkidle" })
        if (c.collapse) {
          await p.locator('header [data-sidebar="trigger"]').click()
          await p.waitForTimeout(500)
        }
        const sampling = sampleMotion(p)
        if (c.open) await p.locator(c.open).click()
        else await p.locator(c.hover).hover()
        const moving = await sampling
        if (reduce && moving.length) fail(`vẫn còn trượt, phóng to: ${[...new Set(moving)].join(", ")}`)
        if (!reduce && !moving.length) fail("không thấy chuyển động nào khi không giảm chuyển động (phép kiểm không còn tác dụng)")
      } catch (e) {
        fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
      } finally {
        checked++
        await ctx.close()
      }
    }
  const motionCount = checked - searchCount - formCount - lightboxCount - menuCount - progressCount - sidebarCount

  // 8. Khi không giảm chuyển động: đổi bộ lọc, thu gọn thanh bên chạy View Transition cục bộ và phải dọn
  // tên view-transition sau khi xong (sót tên thì lần đổi trang sau tách thẻ ra lạ); hover thẻ nhấc 2px,
  // hiện bóng; giảm chuyển động thì không nhấc.
  for (const reduce of [false, true]) {
    const at = `chuyển động thẻ, bộ lọc, thanh bên @1280px${reduce ? " (giảm chuyển động)" : ""}`
    const fail = (m) => errors.push(`${at}: ${m}`)
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: reduce ? "reduce" : "no-preference" })
    ctx.setDefaultTimeout(5000)
    const p = await ctx.newPage()
    try {
      await p.goto(BASE + "/khoanh-khac", { waitUntil: "networkidle" })
      const radios = p.locator("main").getByRole("radio")
      const shown = () => p.locator("main ul > li:not([hidden])").count()
      const all = await shown()
      await radios.nth(1).click()
      await p.waitForTimeout(800)
      if ((await shown()) >= all) fail("đổi bộ lọc mà số thẻ không đổi")
      const left = await p.evaluate(() => [...document.querySelectorAll("main ul > li")].filter((li) => li.style.viewTransitionName).length)
      if (left) fail(`đổi bộ lọc xong còn ${left} thẻ giữ view-transition-name`)

      const bar = p.locator('[data-slot="sidebar"][data-state]')
      await p.locator('header [data-sidebar="trigger"]').click()
      await p.waitForTimeout(800)
      if ((await bar.getAttribute("data-state")) !== "collapsed") fail("bấm nút mà thanh bên không thu gọn")
      if (await p.evaluate(() => document.documentElement.hasAttribute("data-vt-sidebar"))) fail("thu gọn xong còn data-vt-sidebar trên html")
      await p.locator('header [data-sidebar="trigger"]').click()
      await p.waitForTimeout(800)

      await p.goto(BASE + "/du-an", { waitUntil: "networkidle" })
      const card = p.locator(".card-lift").first()
      await card.hover()
      await p.waitForTimeout(600)
      const st = await card.evaluate((e) => ({ y: getComputedStyle(e).translate, shadow: getComputedStyle(e, "::after").opacity }))
      if (st.shadow !== "1") fail(`rê chuột lên thẻ mà bóng không hiện (opacity ${st.shadow})`)
      if (!reduce && st.y !== "0px -2px") fail(`rê chuột lên thẻ mà thẻ không nhấc 2px (translate ${st.y})`)
      if (reduce && st.y !== "none") fail(`giảm chuyển động mà thẻ vẫn nhấc (translate ${st.y})`)
    } catch (e) {
      fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
    } finally {
      checked++
      await ctx.close()
    }
  }
  const cardCount = checked - searchCount - formCount - lightboxCount - menuCount - progressCount - sidebarCount - motionCount

  // 9. Vị trí cuộn khi chuyển trang: đang ở cuối một trang dài, bấm sang mục khác thì trang mới hiện ở
  // đầu ngay (không hiện ở độ cuộn cũ rồi nhảy, không có khối nào trượt theo độ cuộn trong View Transition);
  // Back thì về lại chỗ đang đọc. Chạy khi không giảm chuyển động để có View Transition thật.
  for (const width of WIDTHS) {
    const at = `vị trí cuộn khi chuyển trang @${width}px`
    const fail = (m) => errors.push(`${at}: ${m}`)
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "no-preference" })
    ctx.setDefaultTimeout(5000)
    const p = await ctx.newPage()
    const y = () =>
      p.evaluate(() => {
        const el = document.querySelector("[data-panel-scroll]")
        return Math.round(getComputedStyle(el).overflowY === "auto" ? el.scrollTop : window.scrollY)
      })
    try {
      await p.goto(BASE + "/du-an/healing-ui", { waitUntil: "networkidle" })
      await p.evaluate(() => {
        document.querySelector("[data-panel-scroll]").scrollTop = 1e6
        window.scrollTo(0, 1e6)
      })
      await p.waitForTimeout(400)
      const bottom = await y()
      if (bottom < 1000) fail(`không cuộn được tới cuối trang dài (y ${bottom})`)
      // Ghi các nhóm View Transition có trượt (vị trí đầu khác vị trí cuối), trừ ảnh bìa nối trang.
      await p.evaluate(() => {
        window.__moving = new Set()
        const t0 = performance.now()
        const tick = () => {
          for (const a of document.getAnimations()) {
            const pe = a.effect?.pseudoElement ?? ""
            if (!pe.startsWith("::view-transition-group(") || pe.includes("(root)") || pe.includes("cover-")) continue
            const k = a.effect.getKeyframes()
            if (k.length > 1 && k[0].transform !== k[k.length - 1].transform) window.__moving.add(pe)
          }
          if (performance.now() - t0 < 1500) requestAnimationFrame(tick)
        }
        requestAnimationFrame(tick)
      })
      if (width >= 1024) await p.locator('[data-slot="sidebar"] a[href="/bai-viet"]').click()
      else {
        await p.locator("header button[aria-haspopup=dialog]").click()
        await p.getByRole("dialog").locator('a[href="/bai-viet"]').click()
      }
      await p.waitForURL(BASE + "/bai-viet")
      const first = await y()
      if (first !== 0) fail(`trang mới hiện ở độ cuộn ${first}px thay vì đầu trang`)
      await p.waitForTimeout(1000)
      const moving = await p.evaluate(() => [...window.__moving])
      if (moving.length) fail(`khối trượt theo độ cuộn khi đổi trang: ${moving.join(", ")}`)
      if ((await y()) !== 0) fail("trang mới không ở đầu sau khi chuyển xong")

      await p.goBack()
      await p.waitForURL(BASE + "/du-an/healing-ui")
      await p.waitForTimeout(800)
      const back = await y()
      if (Math.abs(back - bottom) > 40) fail(`Back mà không về chỗ đang đọc (${bottom}px, giờ ${back}px)`)
    } catch (e) {
      fail(`dừng giữa chừng: ${e.message.split("\n")[0]}`)
    } finally {
      checked++
      await ctx.close()
    }
  }
  const scrollCount = checked - searchCount - formCount - lightboxCount - menuCount - progressCount - sidebarCount - motionCount - cardCount

  await browser.close()
  console.log(
    `Đã kiểm ${searchCount} luồng tìm kiếm, ${formCount} luồng form Cộng tác, ${lightboxCount} luồng xem ảnh (VI, EN × ${WIDTHS.join(", ")} px), ${menuCount} luồng menu điện thoại, ${progressCount} luồng thanh tiến độ đọc, ${sidebarCount} luồng thu gọn thanh bên, ${motionCount} luồng giảm chuyển động, ${cardCount} luồng hover thẻ, bộ lọc, thanh bên có chuyển động, ${scrollCount} luồng vị trí cuộn khi chuyển trang.`,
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
console.log("OK: tìm kiếm, form Cộng tác, xem ảnh, menu điện thoại, tiến độ đọc, thanh bên, giảm chuyển động, hover thẻ, vị trí cuộn: focus đúng, bàn phím đủ, axe 0 lỗi.")
