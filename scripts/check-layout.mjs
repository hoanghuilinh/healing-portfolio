// Kiểm tra bố cục ở màn hẹp (chạy sau npm run build, CI chạy sau check:404):
//   ở mỗi bề rộng điện thoại và máy tính bảng, trên mọi trang danh sách và một trang chi tiết mỗi mục, VI và EN,
//   các link, nút, ô nhập không chồng lên nhau, không tràn khỏi màn hình, không dính sát nhau, và trang không cuộn ngang.
//   Bài viết thì kiểm mọi bài (EXTRA_WIDTHS), không chỉ một bài đại diện: mỗi bài có ảnh, bảng, trích dẫn riêng.
//   Thêm một lượt có cookie Xem trước để kiểm cả thanh Xem trước và bài nháp.
// axe không bắt được lỗi chữ chồng chữ: lỗi "Healing" dính icon tìm kiếm ở bản EN 375px đã lọt qua như vậy.
// Đổi chữ trên nút (i18n), thêm nút hay bộ lọc thì lệnh này báo ngay.
// Dùng: npm run build && npm run check:layout
import { execSync, spawn } from "node:child_process"
import { mkdirSync, readFileSync, rmSync } from "node:fs"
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
const SHOTS = "layout-failures" // ảnh chụp các trường hợp lỗi (đã gitignore)
rmSync(SHOTS, { recursive: true, force: true })
const BASE = `http://localhost:${PORT}`
// 1024: mốc chuyển sang sidebar và khung cố định; 1280: nút tìm kiếm hiện chữ.
const WIDTHS = [320, 360, 375, 400, 414, 768, 1024, 1280]
const PREVIEW_WIDTHS = [320, 375]
// Lượt nội dung dài: chữ nội dung trong <main> được nhân đôi và thêm một từ dài, giả lập tên dự án, tiêu đề bài dài
// mà Linh có thể nhập qua Keystatic. Chữ giao diện (dưới 12 ký tự, nút, kể cả link dạng nút) giữ nguyên.
const STRESS_WIDTHS = [320, 375, 1024]
// Các bài viết ngoài bài đại diện: chỉ các bề rộng dễ lỗi nhất, thường và nội dung dài.
const EXTRA_WIDTHS = [320, 375, 1024]
const WORKERS = 4

const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], { detached: true, stdio: "ignore" })
const stop = () => {
  try {
    process.kill(-server.pid)
  } catch {}
}

// Trang lấy từ sitemap: mọi trang không có slug, cộng trang chi tiết đầu tiên của mỗi mục.
function pickPages(urls) {
  const pages = []
  const seen = new Set()
  for (const u of urls) {
    const parts = u.split("/").filter(Boolean)
    const depth = parts[0] === "en" ? parts.length - 1 : parts.length
    if (depth <= 1) pages.push(u)
    else {
      const section = u.slice(0, u.lastIndexOf("/"))
      if (!seen.has(section)) {
        seen.add(section)
        pages.push(u)
      }
    }
  }
  return pages
}

// Chạy trong trình duyệt: làm dài chữ nội dung trong <main>.
function lengthen() {
  const main = document.querySelector("main")
  if (!main) return 0
  const walker = document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
  const nodes = []
  for (let t = walker.nextNode(); t; t = walker.nextNode()) {
    const text = t.textContent.trim()
    if (
      text.length < 12 ||
      t.parentElement.closest("button, [data-slot=button], pre, code, script, style, [role=tablist], [role=radiogroup], label")
    )
      continue
    nodes.push(t)
  }
  for (const t of nodes) t.textContent = `${t.textContent.trim()} ${t.textContent.trim()} Internationalization`
  return nodes.length
}

// Chạy trong trình duyệt, ở chế độ in: phần tử trong tờ CV không vượt mép tờ, chữ không bị cắt.
// Trả về lỗi và số trang ước tính (chiều cao tờ chia chiều cao trang A4 trừ lề).
function inspectPrint() {
  const sheet = document.querySelector(".cv-sheet")
  if (!sheet) return { out: ["không thấy .cv-sheet"], pages: 0 }
  const box = sheet.getBoundingClientRect()
  const out = []
  for (const el of sheet.querySelectorAll("*")) {
    const r = el.getBoundingClientRect()
    if (r.width === 0 || r.height === 0) continue
    if (r.right > box.right + 1 || r.left < box.left - 1) {
      el.setAttribute("data-layout-error", "")
      const name = (el.textContent || el.getAttribute("alt") || el.tagName).trim().replace(/\s+/g, " ").slice(0, 28)
      out.push(
        `"${name}" vượt mép tờ CV khi in (${Math.round(r.left)} đến ${Math.round(r.right)}, tờ ${Math.round(box.left)} đến ${Math.round(box.right)})`,
      )
    }
  }
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) out.push("bản in rộng hơn khổ giấy")
  return { out: out.slice(0, 5), height: box.height }
}

// Chạy trong trình duyệt: trả về danh sách lỗi của trang đang mở.
function inspect() {
  const vw = document.documentElement.clientWidth
  const visible = (el) => {
    const s = getComputedStyle(el)
    return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0
  }
  const clips = (s) => s.overflowX !== "visible" || s.overflowY !== "visible" || s.clipPath !== "none" || s.clip !== "auto"
  const meet = (a, b) => ({
    left: Math.max(a.left, b.left),
    right: Math.min(a.right, b.right),
    top: Math.max(a.top, b.top),
    bottom: Math.min(a.bottom, b.bottom),
  })
  const ALL = { left: -Infinity, right: Infinity, top: -Infinity, bottom: Infinity }
  // Khung cắt bởi các phần tử từ from lên tới stop (không tính stop): dải bộ lọc cuộn ngang, chữ sr-only...
  const clipBetween = (from, stop) => {
    let c = ALL
    for (let p = from; p && p !== stop; p = p.parentElement) if (clips(getComputedStyle(p))) c = meet(c, p.getBoundingClientRect())
    return c
  }
  const clipOf = (el) => clipBetween(el.parentElement, document.body)
  const fixedRoot = (el) => {
    for (let p = el; p; p = p.parentElement) {
      const pos = getComputedStyle(p).position
      if (pos === "fixed" || pos === "sticky") return p
    }
    return null
  }
  const items = [...document.querySelectorAll("a, button, input, select, textarea, [role=button]")]
    .filter((el) => !el.closest("[aria-hidden=true], [inert], dialog:not([open])") && visible(el) && el.type !== "hidden")
    .map((el) => {
      // Khung tính cả phần tử con và chữ: link bị flex co lại thì chữ bên trong vẫn tràn ra và đè lên nút bên cạnh.
      const boxes = [el.getBoundingClientRect()]
      for (const x of el.querySelectorAll("*"))
        if (visible(x)) boxes.push(meet(x.getBoundingClientRect(), clipBetween(x.parentElement, el.parentElement)))
      const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT)
      for (let t = walker.nextNode(); t; t = walker.nextNode()) {
        if (!t.textContent.trim() || !visible(t.parentElement)) continue
        const range = document.createRange()
        range.selectNodeContents(t)
        const c = clipBetween(t.parentElement, el.parentElement)
        for (const b of range.getClientRects()) boxes.push(meet(b, c))
      }
      boxes.splice(0, boxes.length, ...boxes.filter((b) => b.right - b.left > 1 && b.bottom - b.top > 1))
      if (!boxes.length) return null
      let r = {
        left: Math.min(...boxes.map((b) => b.left)),
        right: Math.max(...boxes.map((b) => b.right)),
        top: Math.min(...boxes.map((b) => b.top)),
        bottom: Math.max(...boxes.map((b) => b.bottom)),
      }
      const raw = r
      const c = clipOf(el)
      r = {
        left: Math.max(r.left, c.left),
        right: Math.min(r.right, c.right),
        top: Math.max(r.top, c.top),
        bottom: Math.min(r.bottom, c.bottom),
      }
      if (r.right - r.left <= 2 || r.bottom - r.top <= 2) return null // sr-only, hoặc nằm ngoài vùng cuộn
      const name =
        (el.getAttribute("aria-label") || el.textContent || el.getAttribute("placeholder") || el.name || "")
          .trim()
          .replace(/\s+/g, " ")
          .slice(0, 28) || el.tagName
      return { el, name, r, raw, fixed: fixedRoot(el) }
    })
    .filter(Boolean)
  const out = []
  // Đánh dấu phần tử lỗi để ảnh chụp khi lỗi (CI) khoanh đúng chỗ.
  const mark = (...els) => els.forEach((e) => e.setAttribute("data-layout-error", ""))
  for (const { name, raw } of items)
    if (raw.left < -1 || raw.right > vw + 1) {
      // Chỉ báo khi phần tràn không nằm trong một vùng cuộn ngang có chủ đích.
      const c = items.find((x) => x.raw === raw)
      const clipped = clipOf(c.el)
      if (clipped.left <= -1 || clipped.right >= vw + 1) mark(c.el)
      if (clipped.left <= -1 || clipped.right >= vw + 1)
        out.push(`"${name}" tràn khỏi màn hình (${Math.round(raw.left)} đến ${Math.round(raw.right)}, rộng ${vw})`)
    }
  for (let i = 0; i < items.length; i++)
    for (let j = i + 1; j < items.length; j++) {
      const A = items[i]
      const B = items[j]
      if (A.el.contains(B.el) || B.el.contains(A.el)) continue
      // Thanh cố định đè nội dung đang cuộn là bình thường; chỉ so các phần tử cùng lớp.
      if (A.fixed !== B.fixed) continue
      const [a, b] = [A.r, B.r]
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left)
      const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top)
      // Nhóm dính liền của shadcn (ToggleGroup spacing={0}): các mục cố ý sát nhau, chỉ còn bắt lỗi chồng lên nhau.
      const joined = A.el.closest('[data-slot="toggle-group"][data-spacing="0"]')
      if (joined && joined === B.el.closest('[data-slot="toggle-group"][data-spacing="0"]') && !(x > 1 && y > 1)) continue
      if ((x > 1 && y > 1) || (y > 4 && x > -2 && x <= 1)) mark(A.el, B.el)
      if (x > 1 && y > 1) out.push(`"${A.name}" chồng lên "${B.name}" ${Math.round(x)}×${Math.round(y)}px`)
      // Cùng hàng mà khoảng hở dưới 2px: dính sát nhìn như chồng.
      else if (y > 4 && x > -2 && x <= 1) out.push(`"${A.name}" và "${B.name}" sát nhau (${(-x).toFixed(1)}px)`)
    }
  // Chữ trong <main> bị phần tử cha cắt ngang mà không có dấu "…" (line-clamp, truncate) hay vùng cuộn ngang.
  const main = document.querySelector("main")
  const tw = main && document.createTreeWalker(main, NodeFilter.SHOW_TEXT)
  const clippedText = new Set()
  for (let t = tw?.nextNode(); t; t = tw.nextNode()) {
    const el = t.parentElement
    if (!t.textContent.trim() || !visible(el) || el.closest("[aria-hidden=true], pre")) continue
    let marked = false
    let box = null
    for (let q = el; q && q !== document.body; q = q.parentElement) {
      const st = getComputedStyle(q)
      if (st.textOverflow === "ellipsis" || st.webkitLineClamp !== "none" || st.overflowX === "auto" || st.overflowX === "scroll") {
        marked = true
        break
      }
      if (clips(st)) {
        box = q.getBoundingClientRect()
        // sr-only: khung 1px, cố ý ẩn.
        if (box.width <= 2 || box.height <= 2) marked = true
        break
      }
    }
    if (marked || !box) continue
    const range = document.createRange()
    range.selectNodeContents(t)
    for (const b of range.getClientRects())
      if (b.width > 0 && (b.right > box.right + 1 || b.left < box.left - 1)) {
        const name = t.textContent.trim().replace(/\s+/g, " ").slice(0, 28)
        mark(el)
        if (!clippedText.has(name))
          out.push(`chữ "${name}" bị cắt ngang (tràn ${Math.round(Math.max(b.right - box.right, box.left - b.left))}px)`)
        clippedText.add(name)
        break
      }
  }
  if (document.documentElement.scrollWidth > vw + 1) {
    // Khoanh các phần tử sâu nhất vượt mép phải: thường là thủ phạm làm trang cuộn ngang.
    const wide = (e) => e.getBoundingClientRect().right > vw + 1 && visible(e)
    const culprits = [...document.body.querySelectorAll("*")].filter((e) => wide(e) && ![...e.children].some(wide)).slice(0, 10)
    mark(...culprits)
    const names = culprits.slice(0, 3).map((e) => `"${(e.textContent || e.tagName).trim().replace(/\s+/g, " ").slice(0, 28)}"`)
    out.push(`trang cuộn ngang (${document.documentElement.scrollWidth}px)${names.length ? `, do ${names.join(", ")}` : ""}`)
  }
  return out
}

const errors = []
const printPages = {}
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
  const xml = await (await fetch(BASE + "/sitemap.xml")).text()
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname)
  const pages = pickPages(urls)
  const extraPosts = [...new Set(urls)].filter((u) => /^(\/bai-viet|\/en\/writing)\/[^/]+$/.test(u) && !pages.includes(u))
  if (pages.length < 4) throw new Error(`sitemap chỉ có ${pages.length} trang`)

  // Lượt Xem trước: trang chủ và bài nháp đầu tiên (nếu có) mỗi ngôn ngữ, có thanh Xem trước.
  const { previewModeId } = JSON.parse(readFileSync(".next/prerender-manifest.json", "utf8")).preview
  const drafts = execSync("grep -l '^status: draft' content/posts/*/index.yaml || true").toString().trim().split("\n").filter(Boolean)
  const draft = drafts.map((f) => f.split("/")[2]).find((s) => !s.startsWith("_"))
  const previewPages = ["/", "/en", ...(draft ? [`/bai-viet/${draft}`, `/en/writing/${draft}`] : [])]

  const only = process.env.LAYOUT_ONLY // gỡ lỗi: chỉ chạy các trang chứa chuỗi này
  const runs = [
    ...WIDTHS.flatMap((width) => pages.map((page) => ({ width, page, preview: false }))),
    ...PREVIEW_WIDTHS.flatMap((width) => previewPages.map((page) => ({ width, page, preview: true }))),
    ...STRESS_WIDTHS.flatMap((width) => pages.map((page) => ({ width, page, stress: true }))),
    ...EXTRA_WIDTHS.flatMap((width) =>
      extraPosts.flatMap((page) => [false, true].map((stress) => ({ width, page, stress }))),
    ),
    // Bản in CV (A4, 794px ở 96dpi), cả nội dung thật và nội dung dài: CV in ra là thứ khách hay lưu lại.
    ...pages
      .filter((u) => /^(\/en)?\/cv$/.test(u))
      .flatMap((page) => [false, true].map((stress) => ({ width: 794, page, stress, print: true }))),
  ]
  const queue = runs.filter((r) => !only || r.page.includes(only))
  if (!queue.length) throw new Error(`LAYOUT_ONLY="${only}" không khớp trang nào`)
  const browser = await chromium.launch()
  const check = async ({ width, page, preview, stress, print }) => {
    const ctx = await browser.newContext({ viewport: { width, height: 800 }, reducedMotion: "reduce" })
    if (preview)
      await ctx.addCookies(
        [
          ["__prerender_bypass", previewModeId],
          ["hp-preview", "1"],
        ].map(([name, value]) => ({ name, value, domain: "localhost", path: "/" })),
      )
    const p = await ctx.newPage()
    await p.goto(BASE + page, { waitUntil: "load" })
    await p.waitForTimeout(300)
    if (preview && !(await p.locator("[role=status]", { hasText: /xem trước|previewing/i }).count()))
      errors.push(`${page} (xem trước): không thấy thanh Xem trước`)
    if (print) await p.emulateMedia({ media: "print" })
    if (stress) await p.evaluate(lengthen)
    let found
    if (print) {
      const res = await p.evaluate(inspectPrint)
      found = res.out
      if (!stress) printPages[page] = (await p.pdf({ format: "A4" })).toString("latin1").match(/\/Type\s*\/Page[^s]/g)?.length ?? 0
    } else found = await p.evaluate(inspect)
    const tag = [preview && "xem trước", print && "bản in", stress && "nội dung dài"].filter(Boolean).join(", ")
    found = found.map((e) => (tag ? `(${tag}) ${e}` : e))
    found.forEach((e) => errors.push(`${page} @${width}px: ${e}`))
    if (found.length) {
      // Ảnh chụp cả trang, khoanh phần tử lỗi; CI tải thư mục này lên mục Artifacts khi bước lỗi.
      mkdirSync(SHOTS, { recursive: true })
      await p.addStyleTag({ content: "[data-layout-error]{outline:3px solid red !important;outline-offset:1px}" })
      const file = `${page.replace(/\//g, "_") || "_"}-${width}${preview ? "-xem-truoc" : ""}${stress ? "-noi-dung-dai" : ""}${print ? "-ban-in" : ""}.png`
      await p.screenshot({ path: path.join(SHOTS, file), fullPage: true })
    }
    checked++
    await ctx.close()
  }
  let next = 0
  await Promise.all(
    Array.from({ length: WORKERS }, async () => {
      while (next < queue.length) await check(queue[next++])
    }),
  )
  errors.sort()
  await browser.close()
  for (const [page, n] of Object.entries(printPages)) console.log(`Bản in ${page}: ${n} trang A4.`)
  console.log(
    `Đã kiểm ${checked} trường hợp${only ? ` (chỉ trang chứa "${only}")` : ""}: ${pages.length} trang × ${WIDTHS.join(", ")} px, cộng ${extraPosts.length} bài viết còn lại × ${EXTRA_WIDTHS.join(", ")} px, cộng ${previewPages.length} trang xem trước × ${PREVIEW_WIDTHS.join(", ")} px, cộng nội dung dài × ${STRESS_WIDTHS.join(", ")} px, cộng bản in CV (A4), thường và nội dung dài.`,
  )
} catch (e) {
  errors.push(e.message)
} finally {
  stop()
}

if (errors.length) {
  console.error(`Bố cục lỗi (${errors.length}):\n` + errors.map((e) => `  ${e}`).join("\n"))
  console.error(`Ảnh chụp khoanh chỗ lỗi: ${SHOTS}/`)
  process.exit(1)
}
console.log("OK: link, nút, ô nhập không chồng, không tràn, trang không cuộn ngang ở màn hẹp.")
