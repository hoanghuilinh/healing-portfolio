// Gọi thử mọi link ngoài trong content/ (nguồn tham khảo của bài viết, link dự án).
//   npm run check:links
//   Hỏng (thoát mã 1): 404, 410, tên miền không còn, hoặc link sâu bị chuyển về trang chủ.
//   Chưa rõ (chỉ liệt kê): trang chặn máy tự động (401, 403, 429, 999...), lỗi 5xx, quá giờ. Mở tay để xem.
//   Sau proxy, tên miền đã mất cũng có thể rơi vào mục này.
// Không chạy trên CI: trang ngoài sập thì không nên chặn việc merge. Lịch hằng tuần chạy và báo.
// Dùng curl để đi qua proxy của phiên đám mây như mọi lệnh khác.
import { execFile } from "node:child_process"
import { readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { promisify } from "node:util"

const run = promisify(execFile)
const WORKERS = 8
const files = readdirSync("content", { recursive: true })
  .filter((f) => /\.(mdx|yaml)$/.test(f))
  .map((f) => path.join("content", f))

const links = new Map() // url -> các file dùng nó
for (const file of files)
  for (const [raw] of readFileSync(file, "utf8").matchAll(/https?:\/\/[^\s"'<>)\]}]+/g)) {
    const url = raw.replace(/[.,;:]+$/, "")
    // Link mạng xã hội mẫu: check:launch đã nhắc thay.
    if (/\/example$/.test(url)) continue
    links.set(url, [...(links.get(url) ?? []), file])
  }

async function probe(url) {
  // doi.org: có DOI thì chuyển hướng, không có thì 404. Chỉ hỏi chặng đầu, vì trang nhà xuất bản hay chặn máy.
  const doi = /^https?:\/\/(www\.)?doi\.org\//.test(url)
  const args = ["-sS", "-o", "/dev/null", "--max-time", "20", "--retry", "1", "-A", "Mozilla/5.0 (compatible; link-check)"]
  if (!doi) args.push("-L")
  args.push("-w", "%{http_code} %{url_effective}", url)
  try {
    const [code, final] = (await run("curl", args)).stdout.trim().split(" ")
    const n = Number(code)
    if (n === 404 || n === 410) return { state: "hỏng", why: code }
    if (n >= 200 && n < 400) {
      const home = new URL(final).pathname === "/" && new URL(url).pathname !== "/"
      return !doi && home ? { state: "hỏng", why: `bị chuyển về trang chủ ${final}` } : { state: "ok" }
    }
    return { state: "chưa rõ", why: code }
  } catch (e) {
    // 6: không phân giải được tên miền. Lỗi mạng khác có thể chỉ là tạm thời.
    return e.code === 6 ? { state: "hỏng", why: "tên miền không còn" } : { state: "chưa rõ", why: `curl lỗi ${e.code}` }
  }
}

const queue = [...links.keys()].sort()
const results = []
let next = 0
await Promise.all(
  Array.from({ length: WORKERS }, async () => {
    while (next < queue.length) {
      const url = queue[next++]
      results.push({ url, ...(await probe(url)) })
    }
  }),
)
results.sort((a, b) => a.url.localeCompare(b.url))
const of = (state) => results.filter((r) => r.state === state)
const line = (r) => `  ${r.url} (${r.why})\n    ${[...new Set(links.get(r.url))].join("\n    ")}`

console.log(`Đã gọi ${results.length} link ngoài: ${of("ok").length} mở được, ${of("chưa rõ").length} chưa rõ, ${of("hỏng").length} hỏng.`)
if (of("chưa rõ").length) console.log(`Chưa rõ, mở tay để xem:\n${of("chưa rõ").map(line).join("\n")}`)
if (of("hỏng").length) {
  console.error(`Hỏng:\n${of("hỏng").map(line).join("\n")}`)
  process.exit(1)
}
