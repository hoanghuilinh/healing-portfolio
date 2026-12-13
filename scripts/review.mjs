// Chụp ảnh các trang bị ảnh hưởng bởi thay đổi trên nhánh hiện tại, để Linh duyệt ngay trong app
// (không cần chờ Vercel deploy). Mỗi trang 375px và 1280px, sáng và tối, vào shots/review/ (không vào git).
//   npm run review                      đoán trang từ các file đã đổi so với origin/main
//   npm run review -- /du-an /cv        chụp đúng các trang này
//   npm run review -- --no-build        bỏ bước build (đã build rồi)
// Cách đoán: content/<loại>/<slug> ra trang chi tiết VI và EN; src/app/(vi|en)/... ra đúng route đó;
// singletons ra trang giới thiệu hoặc CV; đổi dùng chung (components, lib, globals.css, layout)
// ra bộ trang mẫu SHARED. Không file nào vào bản build thì báo và thoát.
import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, readdirSync, rmSync } from "node:fs"

const args = process.argv.slice(2)
const noBuild = args.includes("--no-build")
const explicit = args.filter((a) => a.startsWith("/"))

const SECTION = {
  projects: ["/du-an", "/en/projects"],
  posts: ["/bai-viet", "/en/writing"],
  interactions: ["/hieu-ung", "/en/interactions"],
  shots: ["/khoanh-khac", "/en/moments"],
  lab: ["/lab", "/en/lab"],
}
// Trang mẫu khi đổi phần dùng chung: trang chủ, một danh sách, một dự án dài, một bài viết, bản EN.
const SHARED = ["/", "/du-an", "/du-an/healing-ui", "/bai-viet/luat-hick", "/en"]
// Slug mẫu cho trang chi tiết khi chỉ đổi file page.tsx của [slug].
const firstSlug = (dir) => readdirSync(`content/${dir}`).sort()[0]

const git = (...a) => execFileSync("git", a, { encoding: "utf8" }).split("\n").filter(Boolean)

function changedFiles() {
  let base = "origin/main"
  try {
    base = git("merge-base", "origin/main", "HEAD")[0]
  } catch {}
  return [...new Set([...git("diff", "--name-only", base), ...git("ls-files", "--others", "--exclude-standard")])]
}

function routesFor(file) {
  let m = file.match(/^content\/(projects|posts|interactions|shots)\/([^/]+)\//)
  if (m) return SECTION[m[1]].map((b) => `${b}/${m[2]}`)
  if (file.startsWith("content/lab/")) return SECTION.lab
  if (file.startsWith("content/singletons/about-vi")) return ["/gioi-thieu"]
  if (file.startsWith("content/singletons/about-en")) return ["/en/about"]
  if (file.startsWith("content/singletons/")) return ["/cv", "/en/cv"]
  m = file.match(/^src\/app\/\((vi|en)\)\/(.*?)\/?page\.tsx$/)
  if (m) {
    let route = "/" + m[2]
    const slug = route.match(/^\/(?:en\/)?([^/]+)\/\[slug\]$/)
    if (slug) {
      const key = Object.keys(SECTION).find((k) => SECTION[k].some((b) => route.startsWith(b + "/")))
      route = route.replace("[slug]", key ? firstSlug(key) : "")
    }
    return [route.replace(/\/$/, "") || "/"]
  }
  if (/^(src|public)\//.test(file)) return SHARED
  return []
}

let routes = explicit
if (!routes.length) {
  const files = changedFiles()
  routes = [...new Set(files.flatMap(routesFor))]
  if (!routes.length) {
    console.log("Không có thay đổi nào vào bản build so với origin/main: không có gì để chụp.")
    process.exit(0)
  }
  console.log(`Trang bị ảnh hưởng (${routes.length}): ${routes.join(" ")}`)
}

if (!noBuild || !existsSync(".next/BUILD_ID")) {
  const b = spawnSync("npm", ["run", "build"], { stdio: "inherit" })
  if (b.status) process.exit(b.status)
}

const OUT = "shots/review"
rmSync(OUT, { recursive: true, force: true })
const r = spawnSync("node", ["scripts/shots.mjs", ...routes], { stdio: "inherit", env: { ...process.env, SHOTS_OUT: OUT } })
process.exit(r.status ?? 1)
