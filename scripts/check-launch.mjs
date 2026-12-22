// Danh sách việc trước khi bật cho Google index (đặt ALLOW_INDEX=1 trên Vercel).
// Đọc nội dung trong repo, in từng mục: [x] đã xong, [ ] còn phải làm. Không làm CI đỏ.
// Dùng: npm run check:launch
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { parse } from "yaml"

const read = (f) => parse(readFileSync(f, "utf8")) ?? {}
const title = (d) => d.title?.vi ?? d.name?.vi ?? d.name ?? d.handle ?? ""
const lines = []
let todo = 0
const item = (done, text, detail = []) => {
  if (!done) todo++
  lines.push(`${done ? "[x]" : "[ ]"} ${text}`)
  for (const d of detail) lines.push(`      ${d}`)
}

// 1. Nội dung mẫu trong các mục
const sample = []
for (const col of readdirSync("content")) {
  const dir = path.join("content", col)
  if (col === "singletons" || !existsSync(dir) || col.includes(".")) continue
  for (const slug of readdirSync(dir)) {
    const f = path.join(dir, slug, "index.yaml")
    if (!existsSync(f)) continue
    const d = read(f)
    if (d.sample === true) sample.push(`${col}/${slug}${d.status === "draft" ? " (Nháp)" : ""}: ${title(d)}`)
  }
}
item(sample.length === 0, `Thay hoặc xoá nội dung mẫu (${sample.length} mục còn tick "Nội dung mẫu")`, sample)

// 2. Hồ sơ: mạng xã hội, email, số liệu trang chủ
const profile = read("content/singletons/profile.yaml")
const fakeSocials = (profile.socials ?? []).filter((s) => /example/.test(s.url)).map((s) => `${s.platform}: ${s.url}`)
// Link mẫu đã ẩn (22/12/2026): chưa có link nào ngoài GitHub thì vẫn là việc còn thiếu, không tính là xong
const hasRealSocial = (profile.socials ?? []).some((s) => s.platform !== "github" && !/example/.test(s.url))
item(fakeSocials.length === 0 && hasRealSocial, "Link mạng xã hội thật", hasRealSocial ? fakeSocials : [...fakeSocials, "chưa có LinkedIn, Behance hay Dribbble (chân trang chỉ hiện GitHub)"])
item(profile.sample !== true, 'Xác nhận email liên hệ và số liệu trang chủ, rồi bỏ tick "Nội dung mẫu" ở Hồ sơ', [
  `email: ${profile.email}`,
  ...(profile.stats ?? []).map((s) => `${s.value} ${s.label?.vi}`),
])

// 3. Các trang hồ sơ khác
for (const f of ["experience", "education", "cv"]) {
  const p = `content/singletons/${f}.yaml`
  if (existsSync(p)) item(read(p).sample !== true, `Xác nhận ${f}.yaml rồi bỏ tick "Nội dung mẫu"`)
}

// 4. Việc ngoài repo (không đọc được từ đây)
const manual = [
  "Đo PageSpeed bản thật: https://pagespeed.web.dev (mobile và desktop đạt 95)",
  "Nên chờ tên miền riêng: đặt NEXT_PUBLIC_SITE_URL để canonical và sitemap dùng tên miền đó ngay từ đầu",
  "Đặt ALLOW_INDEX=1: https://vercel.com/hoanghuilinhs-projects/healing-portfolio/settings/environment-variables, rồi Redeploy",
  "Khai báo sitemap trên Google Search Console: https://search.google.com/search-console",
]

console.log(`Trước khi bật index: ${todo} việc trong repo còn phải làm.\n`)
console.log(lines.join("\n"))
console.log("\nViệc làm trên dịch vụ ngoài (tự kiểm):")
console.log(manual.map((m) => `[ ] ${m}`).join("\n"))
