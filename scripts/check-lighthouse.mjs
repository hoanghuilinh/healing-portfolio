// Lighthouse trên điện thoại cho trang chủ, trang Dự án và case study FanPlus Live (chạy sau npm run build, CI chạy sau check:layout).
//   Accessibility, Best Practices, SEO: dưới 95 là lỗi.
//   Performance: lấy trung vị 3 lần đo; dưới 95 chỉ cảnh báo, dưới 80 mới là lỗi, vì máy CI chậm và dao động.
//   Bỏ audit is-crawlable: web cố ý chặn index (noindex) tới khi đặt ALLOW_INDEX=1.
// Cần lighthouse (CI cài riêng, không lưu vào package.json) và Chromium của Playwright.
// Dùng: npm run build && npm run check:lighthouse   (đổi trang bằng LH_PAGES="/,/en/projects")
import { execFileSync, execSync, spawn } from "node:child_process"
import { appendFileSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs"
import { createRequire } from "node:module"
import os from "node:os"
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

const LH = process.env.LIGHTHOUSE_BIN || "node_modules/.bin/lighthouse"
if (!existsSync(LH)) {
  console.error(`Không thấy lighthouse ở ${LH}. Cài: npm install --no-save lighthouse@12.8.2 (hoặc đặt LIGHTHOUSE_BIN).`)
  process.exit(1)
}

const PORT = 3996
const BASE = `http://localhost:${PORT}`
// Trang chủ hai ngôn ngữ, trang Dự án và một case study có video (trang khách mở nhiều nhất, nặng ảnh nhất).
const PAGES = (process.env.LH_PAGES || "/,/en,/du-an,/en/projects/fanplus-live").split(",")
const RUNS = 3
const MIN = 95
const PERF_FLOOR = 80
const CATS = ["performance", "accessibility", "best-practices", "seo"]

const server = spawn("node_modules/.bin/next", ["start", "-p", String(PORT)], {
  detached: true,
  stdio: process.env.LH_DEBUG ? "inherit" : "ignore",
})
const stop = () => {
  try {
    process.kill(-server.pid)
  } catch {}
}

const errors = []
const warnings = []
// Một dòng mỗi trang cho lịch sử điểm (CI ghi vào nhánh lighthouse-history khi chạy trên main).
const rows = []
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
  const dir = mkdtempSync(path.join(os.tmpdir(), "lh-"))
  for (const page of PAGES) {
    // Làm nóng để lần đo đầu không tính thời gian dựng trang lần đầu. Thử lại một lần: kết nối keep-alive
    // của lần fetch trước có thể đã bị server đóng sau vài giây chờ Lighthouse ("fetch failed").
    await fetch(BASE + page).catch(() => fetch(BASE + page))
    const runs = []
    for (let i = 0; i < RUNS; i++) {
      const out = path.join(dir, `run-${i}.json`)
      execFileSync(
        LH,
        [
          BASE + page,
          `--only-categories=${CATS.join(",")}`,
          "--skip-audits=is-crawlable",
          "--output=json",
          `--output-path=${out}`,
          "--quiet",
          "--chrome-flags=--headless=new --no-sandbox",
        ],
        { env: { ...process.env, CHROME_PATH: chromium.executablePath() }, stdio: ["ignore", "ignore", "inherit"] },
      )
      runs.push(JSON.parse(readFileSync(out, "utf8")))
    }
    const score = (r, c) => Math.round(r.categories[c].score * 100)
    const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]
    const result = Object.fromEntries(CATS.map((c) => [c, median(runs.map((r) => score(r, c)))]))
    console.log(
      `${page}: ${CATS.map((c) => `${c} ${result[c]}`).join(", ")} (performance: ${runs.map((r) => score(r, "performance")).join(", ")})`,
    )
    for (const c of CATS.slice(1))
      if (result[c] < MIN) {
        // Kèm các audit trượt để biết sửa gì.
        const last = runs.at(-1)
        const failed = last.categories[c].auditRefs
          .map((a) => last.audits[a.id])
          .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== "informative")
          .map((a) => a.id)
        errors.push(`${page}: ${c} ${result[c]} (cần ${MIN}); audit trượt: ${failed.join(", ") || "không rõ"}`)
      }
    const perf = result.performance
    const slow = runs.at(-1).audits
    // LCP, TBT lấy trung vị như điểm, đơn vị ms.
    const metric = (id) => Math.round(median(runs.map((r) => r.audits[id].numericValue)))
    rows.push({ page, ...result, lcp: metric("largest-contentful-paint"), tbt: metric("total-blocking-time") })
    const detail = ["largest-contentful-paint", "total-blocking-time", "cumulative-layout-shift"]
      .map((id) => `${id} ${slow[id].displayValue}`)
      .join(", ")
    if (perf < PERF_FLOOR) errors.push(`${page}: performance ${perf} (sàn ${PERF_FLOOR}); ${detail}`)
    else if (perf < MIN) warnings.push(`${page}: performance ${perf} (mục tiêu ${MIN}, máy CI dao động); ${detail}`)
  }
} catch (e) {
  errors.push(e.message)
} finally {
  stop()
}

// LH_ROWS=đường-dẫn: ghi các dòng CSV (ngày, commit, trang, 4 điểm, LCP, TBT) để nối vào lịch sử.
if (process.env.LH_ROWS && rows.length) {
  const sha = (process.env.GITHUB_SHA || execSync("git rev-parse HEAD").toString()).trim().slice(0, 7)
  const date = new Date().toISOString().slice(0, 16).replace("T", " ")
  writeFileSync(
    process.env.LH_ROWS,
    rows.map((r) => [date, sha, r.page, ...CATS.map((c) => r[c]), r.lcp, r.tbt].join(",")).join("\n") + "\n",
  )
}
// Bảng tóm tắt trên trang của lần chạy GitHub Actions.
if (process.env.GITHUB_STEP_SUMMARY && rows.length)
  appendFileSync(
    process.env.GITHUB_STEP_SUMMARY,
    [
      "### Lighthouse điện thoại (trung vị 3 lần)",
      "",
      "| Trang | Performance | Accessibility | Best Practices | SEO | LCP | TBT |",
      "|---|---|---|---|---|---|---|",
      ...rows.map((r) => `| ${r.page} | ${CATS.map((c) => r[c]).join(" | ")} | ${(r.lcp / 1000).toFixed(1)} s | ${r.tbt} ms |`),
      "",
    ].join("\n"),
  )

warnings.forEach((w) => console.warn(`Cảnh báo: ${w}`))
if (errors.length) {
  console.error(`Lighthouse lỗi (${errors.length}):\n` + errors.map((e) => `  ${e}`).join("\n"))
  process.exit(1)
}
console.log(`OK: Lighthouse điện thoại đạt ${MIN} ở Accessibility, Best Practices, SEO${warnings.length ? "" : " và Performance"}.`)
